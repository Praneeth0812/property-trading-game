const COL={H:"#2E8B50",T:"#8A4A2A",D:"#F3C31C",V:"#94BF3D",L:"#EE7B22",E:"#1296A0",C:"#74BCE6",W:"#23479B",P:"#7B4299",M:"#CE2331"},DARKTXT="DVLC";
const PC=["#CE2331","#2B62C4","#F3C31C","#2E8B50","#8E4BB0","#EE7B22","#1AA3AE","#A3246B","#8A5A3A","#3A4147"];
const TOK=[["train","Train"],["bus","Bus"],["boat","Boat"],["plane","Plane"],["bat","Cricket bat"],["tabla","Tabla"],["kettle","Kettle"],["rick","Rickshaw"],["dome","Dome"],["bell","Bell"]];
/* one bold picture per piece, drawn on a 48 x 48 grid; "bg" is the piece's own colour showing through */
const bg='fill="var(--pc)"',rc=(x,y,w,h,r)=>`<rect ${bg} x="${x}" y="${y}" width="${w}" height="${h}" rx="${r||1.5}"/>`,wh=(x,y)=>`<circle cx="${x}" cy="${y}" r="5.6" stroke="var(--pc)" stroke-width="2.6"/>`;
const ICON={train:`<path d="M15 37l-6 7M33 37l6 7" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect x="8" y="5" width="32" height="33" rx="8"/>${rc(13,12,22,11,2)}<circle ${bg} cx="16" cy="30.5" r="2.8"/><circle ${bg} cx="32" cy="30.5" r="2.8"/>`,
bus:`<rect x="3" y="11" width="42" height="25" rx="5"/>${rc(7.5,16,7,8)+rc(17,16,7,8)+rc(26.5,16,7,8)+rc(36,16,5.5,14)+wh(13,36)+wh(31,36)}`,
boat:`<path d="M23 4v27H7zM26 9c8 6 13 14 14 22H26zM4 34h40l-6 9.5H11z"/>`,
plane:`<path d="M24 3c2.2 0 3.6 2.6 3.6 6v9L45 28.5V33l-17.4-5v9.5l5.4 4V45L24 42.5 15 45v-3.5l5.4-4V28L3 33v-4.5L20.4 18V9c0-3.4 1.4-6 3.6-6z"/>`,
bat:`<g transform="rotate(38 24 24)"><rect x="21.3" y="-1" width="5.4" height="18" rx="2.5"/><path d="M17 20q0-5 7-5t7 5v23q0 4-4 4h-6q-4 0-4-4z"/></g><circle cx="37" cy="35" r="5.5"/>`,
tabla:`<path d="M4 19h15.5l-1.5 20q-6.2 4-12.5 0zM22 21h23q1 21-11.5 21T22 21z"/><g stroke="var(--pc)" stroke-width="2"><ellipse cx="11.7" cy="18" rx="8.7" ry="4.6"/><ellipse cx="33.5" cy="20" rx="12.2" ry="5.6"/></g><ellipse ${bg} cx="11.7" cy="18" rx="3.4" ry="1.6"/><ellipse ${bg} cx="33.5" cy="20" rx="4.8" ry="2"/>`,
kettle:`<path d="M11 21C9 3 35 3 33 21" fill="none" stroke="currentColor" stroke-width="3.6"/><path d="M10 23h24l1 3 7-9 4 3-9 13q0 6-3 10H10Q3 31 10 23zM14 20.5q8-7.5 16 0z"/><circle cx="22" cy="14.5" r="2.5"/>`,
rick:`<path d="M4 36V18Q4 8 14 8h16q7 0 9 7l5 11v10z"/><path ${bg} d="M10 25v-7q0-4 4-4h8v11zM26 14h4q3.5 0 4.5 4l2 7H26z"/>${wh(13,37)+wh(36,37)}`,
dome:`<path d="M24 2v8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M24 7c-3 5-12 7-9.5 17h19C36 14 27 12 24 7zM11 26h26v18H11zM3 20l2.5-5L8 20v24H3zM40 20l2.5-5 2.5 5v24h-5z"/><path ${bg} d="M18.5 44v-8q0-4 5.5-6.5 5.5 2.5 5.5 6.5v8z"/>`,
bell:`<circle cx="24" cy="6" r="3.6"/><path d="M24 7c10 1.5 11.5 9 11.5 16 0 7 2.5 10 6.5 13H6c4-3 6.5-6 6.5-13C12.5 16 14 8.5 24 7zM17.5 38.5h13q-1 6.5-6.5 6.5t-6.5-6.5z"/>`};
const ink=t=>LIGHT.includes(t)?"#15191d":"#fff";
const LIGHT=[2,5,6],$=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),wait=ms=>new Promise(r=>later(r,ms));
/* timers in a worker, so the host's game does not slow down when its tab is in the background */
let later=(f,ms)=>setTimeout(f,ms);try{const w=new Worker(URL.createObjectURL(new Blob(["onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])"]))),m=new Map();let n=0;w.onmessage=e=>{const f=m.get(e.data);m.delete(e.data);f&&f()};w.onerror=()=>{later=(f,ms)=>setTimeout(f,ms);m.forEach(f=>f());m.clear()};later=(f,ms)=>{m.set(++n,f);w.postMessage([n,ms])}}catch(e){}
const B=40,CW=200,CD=320,BW=3320,BH=2520;let disp=[],prev=[],speed=1;
const face=(t,z)=>`<span class="tok" style="--pc:${PC[t]};color:${ink(t)};--z:${z||36}px"><svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${ICON[TOK[t][0]]}</svg></span>`,tok=(id,z)=>face(G.p[id].tok,z);
/* where each space sits: centre, turn, and size */
function box(i){if(i===0)return{x:BW-B-CD,y:BH-B-CD,w:CD,h:CD,c:1};if(i===14)return{x:B,y:BH-B-CD,w:CD,h:CD,c:1};if(i===24)return{x:B,y:B,w:CD,h:CD,c:1};if(i===38)return{x:BW-B-CD,y:B,w:CD,h:CD,c:1};
 if(i<14)return{x:B+CD+(13-i)*CW,y:BH-B-CD,w:CW,h:CD,r:0};if(i<24)return{x:B,y:B+CD+(23-i)*CW,w:CD,h:CW,r:90};if(i<38)return{x:B+CD+(i-25)*CW,y:B,w:CW,h:CD,r:180};return{x:BW-B-CD,y:B+CD+(i-39)*CW,w:CD,h:CW,r:270}}
const local=i=>{const b=box(i);return b.c?`translate(${b.x} ${b.y})`:`translate(${b.x+b.w/2} ${b.y+b.h/2}) rotate(${b.r}) translate(-100 -160)`};
function layTokens(){const at={};G.p.forEach(p=>{if(!p.out)(at[disp[p.id]]=at[disp[p.id]]||[]).push(p.id)});const out={};
 for(const i in at){const b=box(+i),L=at[i],n=L.length;let cols=n===1?1:n<=4?(b.w>b.h?2:n===2&&b.h>b.w?1:2):b.w>b.h||b.c?4:3;if(b.c&&n>4)cols=n>9?4:3;const rows=Math.ceil(n/cols),pad=b.c?16:14;
  const s=Math.min((b.w-pad*2)/cols,(b.h-pad*2)/rows,b.c?(n===1?170:124):n===1?100:92),o=n<=2&&S[i].t==="city"?26:0,ox=b.r===90?-o:b.r===270?o:0,oy=b.r===0?o:b.r===180?-o:0;L.forEach((p,k)=>{const c=k%cols,r=Math.floor(k/cols),inrow=r===rows-1?n-cols*(rows-1):cols;out[p]=[b.x+b.w/2+ox+(c-(inrow-1)/2)*s,b.y+b.h/2+oy+(r-(rows-1)/2)*s,s*.94]})}
 return out}
/* buildings always stand upright, whichever side of the board they are on */
const HOUSE=`<path d="M-32-34L-7-66L11-72L35-41L30-6L12 0H-26z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><ellipse cx="0" cy="-1" rx="34" ry="7" fill="#15191d" opacity=".28"/><path d="M12-36L30-42V-6L12 0z" fill="#cdbf9a"/><path d="M-26-36H12V0H-26z" fill="#fff6df"/><path d="M-7-66L11-72L35-41L17-34z" fill="#125c33"/><path d="M-32-34L-7-66L18-34z" fill="#23a05a"/><path d="M-19-34H6L-7-51z" fill="#fff6df"/><path d="M-13-20H-1V0H-13z" fill="#125c33"/><path d="M-32-34L-7-66L18-34M-7-66L11-72L35-41L18-34M-26-34V0H12L30-6V-39M12-34V0M-13 0V-20H-1V0" fill="none" stroke="#12331f" stroke-width="3" stroke-linejoin="round"/>`;
const HOTEL=`<path d="M-50-118L-26-128H58V-8L34 0H-50z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><ellipse cx="4" cy="-1" rx="64" ry="9" fill="#15191d" opacity=".28"/><path d="M34-118L58-128V-8L34 0z" fill="#8d1520"/><path d="M-50-118H34V0H-50z" fill="#d92b3a"/><path d="M-50-118L-26-128H58L34-118z" fill="#f0707a"/>${[-104,-78,-52].map(y=>[-40,-17,6].map(x=>`<path d="M${x} ${y}h16v15h-16z" fill="#fff4d2"/>`).join("")).join("")}<path d="M-20-26H4V0H-20z" fill="#fff4d2"/><path d="M-30-34H14V-26H-30z" fill="#15191d"/><path d="M-50-118L-26-128H58V-8L34 0H-50zM-50-118H34V0M34-118L58-128" fill="none" stroke="#4d0a10" stroke-width="3.500" stroke-linejoin="round"/>`.replace(/\.500/g,".5");
const built_={g:null,h:{},t:{}};
function buildings(i,h){const b=box(i),side=b.r===90||b.r===270,n=h===5?1:h,now=performance.now(),old=built_.h[i]||0;if(h>old&&built_.g)built_.t[i]={at:now,from:h===5?0:old};if(h<old)delete built_.t[i];const t=built_.t[i];
 const size=Math.min(h===5?1.12:[0,1.75,1.45,1.2,1.02][h],b.r!==180?9:h===5?.76:1.3),gap=h===5?0:side?[0,0,88,64,48][h]:[0,0,96,66,49][h],bx=b.r===90?b.x+b.w+(h===5?64:36*size):b.r===270?b.x-(h===5?70:38*size):b.x+b.w/2,by=b.r===0?b.y+2:b.r===180?b.y+b.h+(h===5?130:74)*size:b.y+b.h/2;let s="";
 for(let k=0;k<n;k++){const d=(k-(n-1)/2)*gap,x=side?bx:bx+d,y=side?by+d+(h===5?84:36*size):by,up=t&&k>=t.from&&now-t.at<900;
  s+=`<g transform="translate(${x} ${y}) scale(${size})">${up?`<ellipse class="dust" rx="52" ry="15" style="animation-delay:${t.at-now}ms"/>`:""}<g${up?` class="rise" style="animation-delay:${t.at-now}ms"`:""}>${h===5?HOTEL:HOUSE}</g></g>`}
 return s}
/* an owned space gets its owner's colour, frame and piece */
function drawOverlay(){let s="",hs="";if(built_.g!==G.id){built_.g=null;built_.h={};built_.t={}}
 for(let i=0;i<48;i++){const o=G.own[i];if(!o)continue;const c=S[i].t==="city",y=c?68:0,t=G.p[o.o].tok,b=box(i),q=b.r?`rotate(${-b.r})`:"";
  s+=`<g transform="${local(i)}" style="--pc:${PC[t]};color:${ink(t)}"><rect y="${y}" width="200" height="${320-y}" fill="var(--pc)" opacity=".2"/><rect x="7" y="${y+7}" width="186" height="${306-y}" fill="none" stroke="var(--pc)" stroke-width="14"/><rect y="322" width="200" height="36" fill="var(--pc)" stroke="#15191d" stroke-width="4"/>`;
  if(o.m)s+=`<rect x="2" y="2" width="196" height="316" fill="#f8f7f3" opacity=".62"/><rect x="8" y="164" width="184" height="42" fill="#15191d"/><text x="100" y="194" font-size="27" text-anchor="middle" fill="#fff">MORTGAGED</text>`;
  /* the owner's mark: across the colour strip of a city, or on the picture of a transport or utility */
  if(c||!o.m)s+=`<g transform="translate(${c?"100 34":"152 218"})">${c?'<rect x="-64" y="-31" width="128" height="62" rx="31" fill="#fff"/><rect x="-58" y="-25" width="116" height="50" rx="25" fill="var(--pc)"/>':'<circle r="42" fill="#fff"/><circle r="37" fill="var(--pc)"/>'}<g transform="${q} translate(-23 -23) scale(.96)" fill="currentColor">${ICON[TOK[t][0]]}</g></g>`;
  s+="</g>"}
 for(const i of Object.keys(G.own).map(Number).sort((a,b)=>box(a).y-box(b).y)){const h=G.own[i].h||0;if(h)hs+=buildings(i,h);built_.h[i]=h}
 built_.g=G.id||null;$("#marks").innerHTML=s+hs;placeTokens()}
function placeTokens(){const L=layTokens(),h=$("#toks");G.p.forEach(p=>{let g=h.querySelector(`[data-p="${p.id}"]`);if(p.out){g&&g.remove();return}
 if(!g){h.insertAdjacentHTML("beforeend",`<g class="tk" data-p="${p.id}" style="--pc:${PC[p.tok]};color:${ink(p.tok)}"><circle r="51" cx="0" cy="6" fill="#15191d" opacity=".3"/><circle class="r" r="51"/><circle r="50" fill="#fff"/><circle r="43" fill="var(--pc)"/><g transform="translate(-29 -29) scale(1.208)" fill="currentColor">${ICON[TOK[p.tok][0]]}</g></g>`);g=h.lastElementChild}
 const[x,y,s]=L[p.id];g.style.transform=`translate(${x}px,${y}px) scale(${s/104})`;g.classList.toggle("on",p.id===G.turn&&G.win==null)})}
const PIP={1:[5],2:[3,7],3:[3,5,7],4:[1,3,7,9],5:[1,3,5,7,9],6:[1,3,4,6,7,9]};
const dieHTML=n=>`<div class="die">${[1,2,3,4,5,6,7,8,9].map(k=>`<u class="${PIP[n].includes(k)?"":"no"}"></u>`).join("")}</div>`;
function setDice(d){$("#dice").innerHTML=`<div class="pair">${dieHTML(d[0])+dieHTML(d[1])}</div><b>${d[0]+d[1]}</b>`}
/* rolling: the dice jump to the middle of the board, tumble, then return beside the card decks */
function showDice(roll){const D=$("#dice");if(!roll){D.classList.remove("roll");return setDice(G.dice)}
 D.classList.add("roll");const end=G.dice,n=speed?7:2,r0=run;(async()=>{for(let k=0;k<n;k++){setDice([1+rint(6),1+rint(6)]);await wait(speed?75:60);if(r0!==run)return}setDice(end);D.classList.add("hit");await wait(200);D.classList.remove("hit")})()}
function deed(i){const q=S[i],o=G&&G.own[i],P=q.p,now=o&&!o.m?q.t==="city"?o.h?o.h+1:fullSet(o.o,i)?1:0:TR.includes(i)?count(o.o,i)-1:-1:-1,tb=(r,k=-1)=>`<table>${r.map(([a,b],n)=>`<tr${n===k?' class="now"':""}><td>${a}</td><td>${b}</td></tr>`).join("")}</table>`;let head,body;
 if(q.t==="city"){head=`<header style="background:${COL[q.r]};color:${DARKTXT.includes(q.r)?"#15191d":"#fff"}"><small>TITLE DEED</small><b>${q.n}</b></header>`;
  body=tb([["Rent",f(P*.1)],["Rent, full group",f(P*.2)],["1 house",f(P*RATE[1])],["2 houses",f(P*RATE[2])],["3 houses",f(P*RATE[3])],["4 houses",f(Math.round(P*RATE[4]))],["Hotel",f(Math.round(P*RATE[5]))]],now)+`<div class="ft">${tb([["Each building",f(houseCost(i))],["Mortgage value",f(mortVal(i))]])}</div>`}
 else{const T=TR.includes(i);head=`<header><small>TITLE DEED</small><b>${q.n}</b></header><img class="pic" src="${A[{"Bus Service":"bus","River Ferry":"ferry",Railways:"train",Airline:"plane","Water Supply":"tap",Electricity:"bulb"}[q.n]]}" alt="">`;
  body=(T?tb(TRENT.map((r,k)=>[k?`Own ${k+1} transports`:"Rent",f(r)]),now):`<p style="padding:4px">Own one utility: rent is ₹40 × dice total.<br>Own both: ₹100 × dice total.</p>`)+`<div class="ft">${tb([["Mortgage value",f(mortVal(i))]])}</div>`}
 return`<div class="deed${o&&o.m?" mt":""}">${head}${body}</div>`}
const btn=(t,a,c="",d=false)=>`<button data-a="${esc(JSON.stringify(a))}" class="${c}" ${d?"disabled":""}>${t}</button>`;
/* a card in your hand: the place as it looks on the board, complete, with its buildings; pointing at it shows the full deed */
const PIC={"Bus Service":"bus","River Ferry":"ferry",Railways:"train",Airline:"plane","Water Supply":"tap",Electricity:"bulb"};
const mini=i=>{const q=S[i],o=G.own[i],c=q.t==="city",n=o.h===5?1:o.h||0,pic=o.h===5?`<svg viewBox="-56 -134 120 140">${HOTEL}</svg>`:`<svg viewBox="-38 -78 80 84">${HOUSE}</svg>`;
 return`<div class="slot" data-i="${i}" role="button" tabindex="0" aria-label="${q.n} title deed${o.m?", mortgaged":""}"><div class="place${o.m?" mt":""}">${c?`<i class="strip" style="background:${COL[q.r]}">${pic.repeat(n)}</i>`:""}<b class="${q.n.length>11?"long":""}">${q.n}</b>${c?"":`<img src="${A[PIC[q.n]]}" alt="">`}${o.m?'<span class="stamp">Mortgaged</span>':`<span>${c||TR.includes(i)?"Rent "+f(rent(i)):(count(o.o,i)>1?"₹100":"₹40")+" × dice"}</span>`}<em>${f(q.p)}</em></div>${deed(i)}</div>`};
