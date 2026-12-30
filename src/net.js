/* Online rooms. Messages are encrypted with a key made from the room code, then passed through free public MQTT relays.
   Every relay that answers is used at once, so one going down does not stop a game. */
const RELAYS=["wss://broker.emqx.io:8084/mqtt","wss://broker.hivemq.com:8884/mqtt"];
const ABC="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",enc=new TextEncoder(),dec=new TextDecoder();
const rid=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>ABC[b%32]).join("");
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
const cleanCode=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,8);
const pidOf=async cid=>hex(await crypto.subtle.digest("SHA-256",enc.encode("p:"+cid))).slice(0,12);
class Net{
 constructor(code,role,onmsg,onlink){Object.assign(this,{code,role,onmsg,onlink,socks:[],seen:new Set(),dead:false})}
 async open(){const m=await crypto.subtle.importKey("raw",enc.encode(this.code),"PBKDF2",false,["deriveBits"]);
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:enc.encode("board-game-room-v1"),iterations:250000},m,384);
  this.key=await crypto.subtle.importKey("raw",bits.slice(0,32),"AES-GCM",false,["encrypt","decrypt"]);const base="bgr1/"+hex(bits.slice(32));
  this.sub=base+(this.role==="host"?"/h":"/a");this.pub=base+(this.role==="host"?"/a":"/h");if(!this.dead)RELAYS.forEach((u,k)=>this.dial(u,k,800))}
 get up(){return this.socks.filter(s=>s&&s.ready).length}
 dial(url,k,back){if(this.dead)return;let ws,buf=new Uint8Array(0),ping,done=false;const link=this.socks[k]={ready:false};
  const lost=()=>{if(done)return;done=true;clearInterval(ping);clearTimeout(slow);link.ready=false;this.onlink(this.up);if(!this.dead)setTimeout(()=>this.dial(url,k,Math.min(back*2,20000)),back)};
  const slow=setTimeout(()=>{if(!link.ready){try{ws.close()}catch(e){}lost()}},9000);
  try{ws=new WebSocket(url,"mqtt")}catch(e){return lost()}link.ws=ws;ws.binaryType="arraybuffer";
  const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
  ws.onopen=()=>ws.send(packet(0x10,[...str("MQTT"),4,2,0,60,...str("bg"+rid(14))]));ws.onclose=ws.onerror=lost;
  ws.onmessage=e=>{const n=new Uint8Array(buf.length+e.data.byteLength);n.set(buf);n.set(new Uint8Array(e.data),buf.length);buf=n;
   for(;;){let len=0,mul=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];len+=(b&127)*mul;mul*=128}while(b&128&&i<5);if(buf.length<i+len)return;
    const type=buf[0]>>4,qos=buf[0]>>1&3,body=buf.slice(i,i+len);buf=buf.slice(i+len);
    if(type===2){if(body[1])return ws.close();ws.send(packet(0x82,[0,1,...str(this.sub),0]))}
    else if(type===9){link.ready=true;back=800;clearTimeout(slow);ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([0xC0,0])),25000);this.onlink(this.up)}
    else if(type===3){const t=body[0]<<8|body[1];this.take(body.slice(2+t+(qos?2:0)))}}}}
 async take(b){try{const o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},this.key,b.slice(12))));if(this.dead||!o.i||this.seen.has(o.i))return;this.seen.add(o.i);if(this.seen.size>3000)this.seen=new Set([...this.seen].slice(-1500));this.onmsg(o)}catch(e){}}
 async send(o){if(this.dead||!this.key)return;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},this.key,enc.encode(JSON.stringify({i:rid(12),...o}))));
  const t=enc.encode(this.pub),p=new Uint8Array(2+t.length+12+c.length);p[0]=t.length>>8;p[1]=t.length&255;p.set(t,2);p.set(iv,2+t.length);p.set(c,14+t.length);const k=packet(0x30,p);
  this.socks.forEach(s=>{if(s&&s.ready&&s.ws.readyState===1)s.ws.send(k)})}
 close(){this.dead=true;this.socks.forEach(s=>{try{s.ws.close()}catch(e){}})}}
function packet(h,body){const L=[];let n=body.length;do{let b=n%128;n=n>>7;if(n)b|=128;L.push(b)}while(n);const o=new Uint8Array(1+L.length+body.length);o[0]=h;o.set(L,1);o.set(body,1+L.length);return o}
