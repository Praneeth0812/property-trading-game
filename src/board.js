const COL={H:"#2E8B50",T:"#8A4A2A",D:"#F3C31C",V:"#94BF3D",L:"#EE7B22",E:"#1296A0",C:"#74BCE6",W:"#23479B",P:"#7B4299",M:"#CE2331"},DARKTXT="DVLC";
const PC=["#CE2331","#2B62C4","#F3C31C","#2E8B50","#8E4BB0","#EE7B22","#1AA3AE","#E58BB5","#8A5A3A","#3A4147"];
const TOK=[["train","Train"],["bus","Bus"],["boat","Boat"],["plane","Plane"],["bat","Cricket bat"],["tabla","Tabla"],["kettle","Kettle"],["rick","Rickshaw"],["dome","Dome"],["bell","Bell"]];
const LIGHT=[2,5,6,7],$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),wait=ms=>new Promise(r=>later(r,ms));
/* timers in a worker, so the host's game does not slow down when its tab is in the background */
let later=(f,ms)=>setTimeout(f,ms);try{const w=new Worker(URL.createObjectURL(new Blob(["onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])"]))),m=new Map();let n=0;w.onmessage=e=>{const f=m.get(e.data);m.delete(e.data);f&&f()};w.onerror=()=>{later=(f,ms)=>setTimeout(f,ms);m.forEach(f=>f());m.clear()};later=(f,ms)=>{m.set(++n,f);w.postMessage([n,ms])}}catch(e){}
const B=40,CW=200,CD=320,BW=3320,BH=2520;let disp=[],prev=[],speed=1;
const face=(t,z)=>`<span class="tok" style="--pc:${PC[t]};--z:${z||36}px"><img src="${A["t_"+TOK[t][0]]}" alt=""></span>`,tok=(id,z)=>face(G.p[id].tok,z);
/* where each space sits: centre, turn, and size */
function box(i){if(i===0)return{x:BW-B-CD,y:BH-B-CD,w:CD,h:CD,c:1};if(i===14)return{x:B,y:BH-B-CD,w:CD,h:CD,c:1};if(i===24)return{x:B,y:B,w:CD,h:CD,c:1};if(i===38)return{x:BW-B-CD,y:B,w:CD,h:CD,c:1};
 if(i<14)return{x:B+CD+(13-i)*CW,y:BH-B-CD,w:CW,h:CD,r:0};if(i<24)return{x:B,y:B+CD+(23-i)*CW,w:CD,h:CW,r:90};if(i<38)return{x:B+CD+(i-25)*CW,y:B,w:CW,h:CD,r:180};return{x:BW-B-CD,y:B+CD+(i-39)*CW,w:CD,h:CW,r:270}}
const local=i=>{const b=box(i);return b.c?`translate(${b.x} ${b.y})`:`translate(${b.x+b.w/2} ${b.y+b.h/2}) rotate(${b.r}) translate(-100 -160)`};
function layTokens(){const at={};G.p.forEach(p=>{if(!p.out)(at[disp[p.id]]=at[disp[p.id]]||[]).push(p.id)});const out={};
 for(const i in at){const b=box(+i),L=at[i],n=L.length;let cols=n===1?1:n<=4?(b.w>b.h?2:n===2&&b.h>b.w?1:2):b.w>b.h||b.c?4:3;if(b.c&&n>4)cols=n>9?4:3;const rows=Math.ceil(n/cols),pad=b.c?16:14;
  const s=Math.min((b.w-pad*2)/cols,(b.h-pad*2)/rows,b.c?(n===1?170:120):n===1?140:104);L.forEach((p,k)=>{const c=k%cols,r=Math.floor(k/cols),inrow=r===rows-1?n-cols*(rows-1):cols;out[p]=[b.x+b.w/2+(c-(inrow-1)/2)*s,b.y+b.h/2+(r-(rows-1)/2)*s,s*.94]})}
 return out}
function drawOverlay(){let s="";
 for(let i=0;i<48;i++){const o=G.own[i];if(!o)continue;const T=local(i);s+=`<g transform="${T}"><rect x="14" y="324" width="172" height="30" fill="${PC[G.p[o.o].tok]}" stroke="#15191d" stroke-width="4"/>`;
  if(o.m)s+=`<rect x="2" y="2" width="196" height="316" fill="#f8f7f3" opacity=".62"/><rect x="8" y="164" width="184" height="42" fill="#15191d"/><text x="100" y="194" font-size="27" text-anchor="middle" fill="#fff">MORTGAGED</text>`;
  if(o.h===5)s+=`<g transform="translate(58 12)"><rect width="84" height="52" fill="#15191d" opacity=".35" x="5" y="6"/><rect width="84" height="52" fill="#a01722"/><path d="M0 0H84L72 26H12Z" fill="#e23b48"/><path d="M0 52H84L72 26H12Z" fill="#c02330"/><path d="M12 26H72M0 0L12 26L0 52M84 0L72 26L84 52M0 0H84V52H0Z" fill="none" stroke="#4d0a10" stroke-width="3"/></g>`;
  else for(let k=0;k<o.h;k++)s+=`<g transform="translate(${100-o.h*23.5+k*47+3} 18)"><rect width="40" height="40" x="4" y="5" fill="#15191d" opacity=".35"/><rect width="40" height="20" fill="#4cc07a"/><rect y="20" width="40" height="20" fill="#1d7a43"/><path d="M0 20H40M0 0H40V40H0Z" fill="none" stroke="#0c3a1f" stroke-width="3"/></g>`;
  s+="</g>"}
 $("#marks").innerHTML=s;placeTokens()}
function placeTokens(){const L=layTokens(),h=$("#toks");G.p.forEach(p=>{let g=h.querySelector(`[data-p="${p.id}"]`);if(p.out){g&&g.remove();return}
 if(!g){h.insertAdjacentHTML("beforeend",`<g class="tk" data-p="${p.id}"><circle r="50" cx="3" cy="5" fill="#15191d" opacity=".35" stroke="none"/><circle class="r" r="48" fill="${PC[p.tok]}"/><circle r="40" fill="#fff" opacity=".28" style="stroke:none"/><image href="${A["t_"+TOK[p.tok][0]]}" x="-37" y="-37" width="74" height="74"/></g>`);g=h.lastElementChild}
 const[x,y,s]=L[p.id];g.style.transform=`translate(${x}px,${y}px) scale(${s/104})`;g.classList.toggle("on",p.id===G.turn&&G.win==null)})}
const PIP={1:[5],2:[1,9],3:[1,5,9],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]},FACE={1:"",6:"rotateY(180deg)",2:"rotateY(90deg)",5:"rotateY(-90deg)",3:"rotateX(90deg)",4:"rotateX(-90deg)"},SHOW={1:[0,0],6:[0,180],2:[0,-90],5:[0,90],3:[-90,0],4:[90,0]};let spin=0;
function dieHTML(){return`<div class="dw"><div class="die">${[1,2,3,4,5,6].map(n=>`<i style="transform:${FACE[n]} translateZ(calc(var(--s)/2))">${PIP[n].map(k=>`<u style="grid-area:${Math.ceil(k/3)}/${(k-1)%3+1}"></u>`).join("")}</i>`).join("")}</div></div>`}
function showDice(roll){if(roll)spin++;document.querySelectorAll(".die").forEach((e,k)=>{const[x,y]=SHOW[G.dice[k]],t=spin*360*(k?1:2);e.style.transform=`rotateZ(${k?9:-7}deg) rotateX(${x+t}deg) rotateY(${y+t}deg)`})}
function deed(i){const q=S[i],o=G&&G.own[i],P=q.p,tb=r=>`<table>${r.map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</table>`;let head,body;
 if(q.t==="city"){head=`<header style="background:${COL[q.r]};color:${DARKTXT.includes(q.r)?"#15191d":"#fff"}"><small>TITLE DEED</small><b>${q.n}</b></header>`;
  body=tb([["Rent",f(P*.1)],["Rent, full group",f(P*.2)],["1 house",f(P*RATE[1])],["2 houses",f(P*RATE[2])],["3 houses",f(P*RATE[3])],["4 houses",f(Math.round(P*RATE[4]))],["Hotel",f(Math.round(P*RATE[5]))]])+`<div class="ft">${tb([["Each house or hotel",f(houseCost(i))],["Mortgage value",f(mortVal(i))]])}</div>`}
 else{const T=TR.includes(i);head=`<header><small>TITLE DEED</small><b>${q.n}</b></header><img class="pic" src="${A[{"Bus Service":"bus","River Ferry":"ferry",Railways:"train",Airline:"plane","Water Supply":"tap",Electricity:"bulb"}[q.n]]}" alt="">`;
  body=(T?tb(TRENT.map((r,k)=>[k?`Own ${k+1} transports`:"Rent",f(r)])):`<p style="padding:4px">Own one utility: rent is ₹40 × dice total.<br>Own both: ₹100 × dice total.</p>`)+`<div class="ft">${tb([["Mortgage value",f(mortVal(i))]])}</div>`}
 return`<div class="deed${o&&o.m?" mt":""}">${head}${body}</div>`}
const btn=(t,a,c="",d=false)=>`<button data-a="${esc(JSON.stringify(a))}" class="${c}" ${d?"disabled":""}>${t}</button>`;
