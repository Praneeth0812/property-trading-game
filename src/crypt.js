/* Browsers only offer crypto.subtle on https and localhost. On a plain http address (a home or office network) these
   stand in for the few calls net.js makes. Results are identical, so both kinds of page can share a room. */
const softSubtle=(()=>{
 const K=[],H0=[];{const c=[];for(let n=2;K.length<64;n++)if(!c.some(p=>n%p===0)){c.push(n);const f=x=>((x-Math.floor(x))*4294967296)|0;if(H0.length<8)H0.push(f(Math.sqrt(n)));K.push(f(Math.cbrt(n)))}}
 const W=new Int32Array(64),u8=b=>b instanceof Uint8Array?b:new Uint8Array(b);
 // One SHA-256 step: mixes 16 words w into state s, writing the new state to o.
 const step=(s,w,o)=>{for(let i=0;i<16;i++)W[i]=w[i];
  for(let i=16;i<64;i++){const x=W[i-15],y=W[i-2];W[i]=W[i-16]+W[i-7]+((x>>>7|x<<25)^(x>>>18|x<<14)^x>>>3)+((y>>>17|y<<15)^(y>>>19|y<<13)^y>>>10)|0}
  let a=s[0],b=s[1],c=s[2],d=s[3],e=s[4],f=s[5],g=s[6],h=s[7];
  for(let i=0;i<64;i++){const t=h+((e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7))+(e&f^~e&g)+K[i]+W[i]|0,u=((a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10))+(a&b^a&c^b&c)|0;h=g;g=f;f=e;e=d+t|0;d=c;c=b;b=a;a=t+u|0}
  o[0]=s[0]+a|0;o[1]=s[1]+b|0;o[2]=s[2]+c|0;o[3]=s[3]+d|0;o[4]=s[4]+e|0;o[5]=s[5]+f|0;o[6]=s[6]+g|0;o[7]=s[7]+h|0};
 const words=b=>{const w=new Int32Array(b.length/4);for(let i=0;i<b.length;i++)w[i>>2]|=b[i]<<24-(i&3)*8;return w};
 const bytes=w=>{const b=new Uint8Array(w.length*4);for(let i=0;i<b.length;i++)b[i]=w[i>>2]>>>24-(i&3)*8;return b};
 // Hashes m; "before" counts bytes already mixed into the starting state.
 const sha=(m,start=H0,before=0)=>{const n=m.length,p=new Uint8Array((n+9+63>>6)<<6);p.set(m);p[n]=128;new DataView(p.buffer).setUint32(p.length-4,(n+before)*8);new DataView(p.buffer).setUint32(p.length-8,Math.floor((n+before)/536870912));
  const w=words(p),s=Int32Array.from(start);for(let i=0;i<w.length;i+=16)step(s,w.subarray(i,i+16),s);return s};
 const pbkdf2=async(pass,salt,rounds,len)=>{if(pass.length>64)pass=bytes(sha(pass));const pad=x=>{const b=new Uint8Array(64).fill(x);pass.forEach((v,i)=>b[i]^=v);const s=new Int32Array(8);step(H0,words(b),s);return s},I=pad(0x36),O=pad(0x5c),out=new Uint8Array(Math.ceil(len/32)*32),w=new Int32Array(16);w[8]=-2147483648;w[15]=768;
  for(let k=1;k<=out.length/32;k++){const m=new Uint8Array(salt.length+4);m.set(salt);m[m.length-1]=k;let u=new Int32Array(8);w.set(sha(m,I,64));step(O,w,u);const t=Int32Array.from(u);
   for(let r=1;r<rounds;r++){w.set(u);step(I,w,u);w.set(u);step(O,w,u);for(let j=0;j<8;j++)t[j]^=u[j];if(r%20000===0)await new Promise(f=>setTimeout(f))}
   out.set(bytes(t),(k-1)*32)}return out.slice(0,len)};
 const S=new Uint8Array(256),x2=a=>(a<<1^(a>>7)*27)&255;{let p=1,q=1;do{p=p^x2(p);q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;S[p]=q^(q<<1|q>>7)&255^(q<<2|q>>6)&255^(q<<3|q>>5)&255^(q<<4|q>>4)&255^99}while(p!==1);S[0]=99}
 const expand=k=>{const n=k.length,R=n/4+6,w=new Uint8Array(16*(R+1));w.set(k);let rc=1;for(let i=n;i<w.length;i+=4){let t=[...w.subarray(i-4,i)];if(i%n===0){t=[S[t[1]]^rc,S[t[2]],S[t[3]],S[t[0]]];rc=x2(rc)}else if(n===32&&i%n===16)t=t.map(v=>S[v]);for(let j=0;j<4;j++)w[i+j]=w[i-n+j]^t[j]}return{w,R}};
 const aes=({w,R},b)=>{let s=b.map((v,i)=>v^w[i]);for(let r=1;r<=R;r++){const t=new Uint8Array(16);for(let i=0;i<16;i++)t[i]=S[s[(i+(i&3)*4)&15]];
  if(r<R)for(let c=0;c<16;c+=4){const[a,b,d,e]=t.subarray(c,c+4),z=a^b^d^e;t[c]=a^z^x2(a^b);t[c+1]=b^z^x2(b^d);t[c+2]=d^z^x2(d^e);t[c+3]=e^z^x2(e^a)}
  for(let i=0;i<16;i++)t[i]^=w[r*16+i];s=t}return s};
 // AES-GCM with a 12-byte iv, no extra data, 16-byte tag.
 const ctr=(k,iv,m)=>{const c=new Uint8Array(16),o=new Uint8Array(m.length),v=new DataView(c.buffer);c.set(iv);for(let i=0;i<m.length;i+=16){v.setUint32(12,2+i/16);const s=aes(k,c);for(let j=0;j<16&&i+j<m.length;j++)o[i+j]=m[i+j]^s[j]}return o};
 const tag=(k,iv,c)=>{const h=words(aes(k,new Uint8Array(16))),p=new Uint8Array((c.length+15>>4<<4)+16);p.set(c);new DataView(p.buffer).setUint32(p.length-4,c.length*8);const w=words(p);let y=[0,0,0,0];
  for(let i=0;i<w.length;i+=4){for(let j=0;j<4;j++)y[j]^=w[i+j];let a=h[0],b=h[1],d=h[2],e=h[3],z=[0,0,0,0];for(let n=0;n<128;n++){if(y[n>>5]>>>31-(n&31)&1){z[0]^=a;z[1]^=b;z[2]^=d;z[3]^=e}const l=e&1;e=e>>>1|d<<31;d=d>>>1|b<<31;b=b>>>1|a<<31;a=a>>>1^(l?0xE1000000:0)}y=z}
  const j=new Uint8Array(16);j.set(iv);j[15]=1;const s=aes(k,j);return bytes(Int32Array.from(y)).map((v,i)=>v^s[i])};
 return{digest:async(a,m)=>bytes(sha(u8(m))).buffer,
  importKey:async(f,raw,alg)=>alg==="AES-GCM"?expand(u8(raw)):u8(raw),
  deriveBits:async(a,k,bits)=>(await pbkdf2(k,u8(a.salt),a.iterations,bits/8)).buffer,
  encrypt:async({iv},k,m)=>{const c=ctr(k,iv,u8(m)),o=new Uint8Array(c.length+16);o.set(c);o.set(tag(k,iv,c),c.length);return o.buffer},
  decrypt:async({iv},k,m)=>{m=u8(m);if(m.length<16)throw Error("short");const c=m.slice(0,-16),t=tag(k,iv,c);let d=0;t.forEach((v,i)=>d|=v^m[c.length+i]);if(d)throw Error("bad tag");return ctr(k,iv,c).buffer}}})();
const subtle=globalThis.crypto.subtle||softSubtle;
