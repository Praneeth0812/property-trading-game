/* modes: local = everyone on this screen, host = this browser runs an online room, guest = joined someone's room */
let mode="local",me=null,cid="",code="",net=null,links=0,busy=false,dlg=null,run=0,T=null,chat=[],tab="log",waiting=0;
let seats=[],limit=0,level=true,room=null; // room: what guests see of the lobby
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},save=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const KL="bgame-local",KH="bgame-host",KG="bgame-guest",KN="bgame-me",copy=o=>JSON.parse(JSON.stringify(o));
const cleanName=s=>String(s??"").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,"").trim().slice(0,16);
speed=load("bgame-speed")??1;
const human=p=>!p.ai&&!p.out,mine=w=>{const p=G.p[w];return !!p&&!p.ai&&(mode==="local"||p.pid===me)};
function toast(t,bad){const d=document.createElement("div");d.textContent=t;if(bad)d.className="bad";$("#toast").append(d);setTimeout(()=>d.remove(),4200)}
const swatch=i=>S[i].t==="city"?COL[S[i].r]:TR.includes(i)?"#fff":"#9aa3a8";
const tradeText=g=>[...g.pr.map(i=>nm(i)+(G.own[i]&&G.own[i].m?" (mortgaged)":"")),...(g.cash?[f(g.cash)]:[]),...(g.cd?["Get out of Jail card"]:[])].map(t=>`<li>${esc(t)}</li>`).join("")||"<li>Nothing</li>";
/* ---------- table ---------- */
let stageKey="";
function stage(){const w=actor(),p=G.p[w],h=mine(w),n=esc(p.name);let s="";const wait_=`<p class="mut">Waiting for ${n}.</p>`;
 if(G.win!=null);
 else if(G.trade){const t=G.trade;s=`<div class="sheet one"><div class="say"><h2>${esc(G.p[t.a].name)} offers ${h&&mode!=="local"?"you":n} a trade</h2><div class="two"><div><h3>${h&&mode!=="local"?"You get":n+" gets"}</h3><ul>${tradeText(t.ga)}</ul></div><div><h3>${h&&mode!=="local"?"You give":n+" gives"}</h3><ul>${tradeText(t.gb)}</ul></div></div>${h?`<div class="row">${btn("Accept",["yes"],"go")}${btn("No, thanks",["no"])}</div>`:wait_}</div></div>`}
 else if(G.phase==="buy"){if(!h){stageKey="";$("#stage").innerHTML="";return}const i=G.offer,ok=p.cash>=S[i].p;s=`<div class="sheet">${deed(i)}<div class="say"><h2>${nm(i)}</h2><div class="big">${f(S[i].p)}</div>${h?`<p>${ok?`You have ${f(p.cash)}. Buy it, or let it go to auction.`:`You have ${f(p.cash)}, which is not enough. Raise cash, or let it go to auction.`}</p><div class="col">${ok?btn("Buy",["buy"],"go"):`<button data-u="props" class="go">Raise cash</button>`}${btn("Auction it",["decline"])}</div>`:""}</div></div>`}
 else if(G.phase==="debt"&&h){const d=G.debts[0];s=`<div class="sheet one"><div class="say"><h2>You owe ${d.to!=null?esc(G.p[d.to].name):"the bank"} ${f(d.amt)}</h2><p>${esc(d.why.charAt(0).toUpperCase()+d.why.slice(1))}. You have ${f(p.cash)}, so you need ${f(d.amt-p.cash)} more.</p><div class="row"><button class="go" data-u="props">Raise cash</button><button data-u="trade">Trade</button><button data-u="broke">Give up</button></div></div></div>`}
 else if(G.phase==="card"){const k=G.card;s=`<div class="cardface" style="--c:${k.d==="Chance"?"#ce2331":"#1f6b45"}"><h2>${k.d}</h2><p>${DECK[k.d][k.c].t}</p>${h?btn("OK",["card"],"go"):wait_}</div>`}
 else if(G.phase==="auction"){const a=G.auc,b=[100,500,1000].map(x=>a.bid+x);s=`<div class="sheet">${deed(a.i)}<div class="say"><h2>Auction</h2><div><div class="big">${a.by==null?"No bids":f(a.bid)}</div><p>${a.by==null?"Bidding is open.":"by "+esc(G.p[a.by].name)}</p></div><div class="bidders">${live().map(q=>`<span class="${a.act.includes(q.id)?"":"gone"} ${q.id===w?"cur":""}">${tok(q.id,32)}</span>`).join("")}</div>${h?`<div class="col"><div class="row">${b.map((x,k)=>btn("+"+f(x-a.bid),["bid",x],k?"":"go",x>p.cash)).join("")}</div>${btn(a.by===w?"Take it at "+f(a.bid):"Drop out",["drop"])}</div><p class="mut ph">You have ${f(p.cash)}.</p>`:`<p class="mut">${n} is bidding.</p>`}</div></div>`}
 const key=s&&[G.phase,G.offer,G.trade?1:0,G.turn].join();$("#stage").classList.toggle("in",key!==stageKey);stageKey=key;$("#stage").innerHTML=s}
/* whose end of the table this is: online, always yours; on a shared screen, the person playing now */
const SIDES={2:[0,1,0],3:[1,0,1],4:[1,1,1],5:[1,2,1],6:[1,2,1],7:[2,2,2],8:[2,2,2],9:[2,3,2],10:[3,2,3]},PHONE=matchMedia("(max-width:900px)"),NARROW=matchMedia("(max-width:1240px)");NARROW.addEventListener("change",()=>{if(G&&!busy)side()});PHONE.addEventListener("change",()=>{if(G&&!busy)side()});
let lastMe=-1;const myId=()=>{if(mode!=="local")return G.p.findIndex(q=>q.pid===me);const a=G.win!=null?-1:actor();if(a>=0&&!G.p[a].ai)lastMe=a;const q=G.p[lastMe];if(!q||q.ai||(q.out&&G.p.some(human)))lastMe=G.p.findIndex(human);return lastMe};
function side(){const over=G.win!=null,w=over?G.win:actor(),p=G.p[w],h=mine(w);let b="",t="";
 if(over){t="Wins the game";b=`<button data-u="result" class="go">See the result</button>`}
 else if(G.phase==="debt"){const d=G.debts[0];t=h?`You owe ${f(d.amt)}`:`Owes ${f(d.amt)}`}
 else if(!h){t=G.phase==="buy"&&G.offer!=null?`Deciding on ${nm(G.offer)}, ${f(S[G.offer].p)}`:p.sub?"Away, so the computer is playing":p.jail?"In Jail":p.ai?"Computer":mode==="local"?"":"Playing now";if(mode==="host"&&!p.ai&&seats.some(q=>q.pid===p.pid&&!q.on))b=`<button data-u="sub">Let the computer play for ${esc(p.name)}</button>`}
 else{t=mode==="local"?(p.jail?`In Jail, try ${p.jail} of 3`:"Your turn"):p.jail?`You are in Jail, try ${p.jail} of 3`:"Your turn";const m=`<button data-u="trade" class="tr">Trade</button>`;
  if(G.trade){b="";t="Trade offer"}else if(G.phase==="card")b="";else if(G.phase==="auction")t="Your bid";else if(G.phase==="buy")b=m;
  else if(G.phase==="roll")b=(p.jail?`<div class="col">${btn("Roll for a double",["roll"],"go")}<div class="row">${btn("Pay "+f(BAIL),["bail"],"",p.cash<BAIL)}${p.cards.length?btn("Use card",["free"]):""}</div></div>`:btn(G.dbl?"Double! Roll again":"Roll the dice",["roll"],"go huge"))+m;
  else b=btn("End turn",["end"],"go huge")+m}
 /* you sit at the bottom with your deeds; everyone else sits around the board, in playing order */
 const m=myId(),M=G.p[m],delta=q=>{const d=q.cash-(prev[q.id]??q.cash);return d&&!q.out?`<span class="dl ${d>0?"up":"dn"}">${d>0?"+":"−"}${f(Math.abs(d))}</span>`:""},away=q=>q.sub||(mode!=="local"&&!q.ai&&room&&room.off&&room.off.includes(q.pid));
 const others=[];for(let k=1;k<=G.p.length;k++){const q=G.p[((m<0?0:m)+k)%G.p.length];if(q!==M)others.push(q)}
 const seatOf=q=>`<div class="seat ${q.id===w?"on":""} ${q.out?"out":""}" style="--pc:${PC[q.tok]}" data-p="${q.id}">${tok(q.id,44)}<div class="nm"><b>${esc(q.name)}</b><span class="m">${q.out?"Out":f(q.cash)}</span><small>${q.id===w&&t?t:q.out?"":q.jail?"In Jail":away(q)?"Away":""}</small></div>${delta(q)}</div>`;
 /* clockwise from you: left side going up, along the top, right side going down, then anyone left shares the bottom with you */
 const [nl,nt,nr]=PHONE.matches?[0,Math.ceil(others.length/2),others.length]:NARROW.matches?[...SIDES[G.p.length].slice(0,2),9]:SIDES[G.p.length],put=(id,a)=>{$(id).innerHTML=a.map(seatOf).join("")};
 put("#seatsL",others.slice(0,nl).reverse());put("#seatsT",others.slice(nl,nl+nt));put("#seatsR",others.slice(nl+nt,nl+nt+nr));put("#seatsB",others.slice(nl+nt+nr));$("#app").style.setProperty("--top",nt?"60px":"0px");
 const L=M?props(m):[],turn=w===m;const N=$("#now"),mt=(M||p).tok;N.style.setProperty("--pc",PC[mt]);N.style.setProperty("--fg",ink(mt));N.classList.toggle("lt",LIGHT.includes(mt));N.classList.toggle("on",turn);
 const cards=L.map(mini).join("")+(M&&!M.out?M.cards.map(()=>`<div class="slot free"><div class="place"><b>Get out of Jail</b><img src="${A.cuffs}" alt=""><span>Keep until needed</span></div></div>`).join(""):"");
 N.innerHTML=`${M?`<div class="who">${face(M.tok,64)}<div><h2>${esc(M.name)}${mode!=="local"?" (you)":""}</h2><div class="cash">${f(M.cash)}</div><p>${M.out?"Out of the game":turn&&t?`<mark>${t}</mark>`:M.jail?"In Jail":L.length?`${L.length} ${L.length>1?"places":"place"}, worth ${f(worth(m))}`:""}</p></div>${delta(M)}</div>
 <div class="hand">${cards||`<p>${M.out?"":"The places you buy will be kept here. Only you see these cards."}</p>`}</div>`:`<p class="hand">You are watching this game.</p>`}<div class="acts">${turn&&M?b:`<p class="turnof">${tok(w,38)}<span><b>${esc(p.name)}</b><br>${over?"wins the game":t&&!/^(Computer|Playing now)$/.test(t)?t.replace(/^Deciding/,"is deciding").replace(/^In Jail/,"is in Jail").replace(/^[A-Z]/,c=>c.toLowerCase()):"is playing"}</span></p>${b}`}</div>`;
 prev=G.p.map(q=>q.cash);const on=$(".seat.on");if(on&&PHONE.matches&&on.parentNode.scrollWidth>on.parentNode.clientWidth)on.parentNode.scrollLeft=on.offsetLeft-20;feed()}
function feed(){const c=mode!=="local";$("#tabs").hidden=!c;$("#say").hidden=!c||tab!=="chat";$("#tabs").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===tab));
 $("#log").innerHTML=c&&tab==="chat"?chat.slice(-60).reverse().map(m=>`<div><b>${esc(m.n)}</b> ${esc(m.x)}</div>`).join("")||'<div class="mut">No messages yet.</div>':(G.limit?`<div class="mut">Round ${Math.min(G.round,G.limit)} of ${G.limit}</div>`:"")+G.log.slice(-40).reverse().map(t=>`<div>${esc(t)}</div>`).join("")}
function render(){if(!G)return;document.body.dataset.v="game";drawOverlay();stage();side();showDice(false);$("#leave").textContent=mode==="local"?"New game":"Leave";$("#roomtag").textContent=mode==="local"?"":"Room "+pretty(code);if(dlg)dlg()}
async function walk(id,to,back){const st=speed?95:28;let c=0;while(disp[id]!==to&&c++<48){disp[id]=(disp[id]+(back?47:1))%48;placeTokens();await wait(st)}}
/* shows one finished move: ev = {a, who, from, back, r} */
async function show(ev,quick){const r0=run,p=ev&&G.p[ev.pl];
 if(ev&&!quick&&(ev.a==="roll"||ev.a==="card")&&p){$("#stage").innerHTML="";document.querySelectorAll("#now button").forEach(b=>b.disabled=true);if(ev.a==="roll"){showDice(true);await wait(speed?1250:380)}if(r0!==run)return;
  const mid=(ev.from+G.dice[0]+G.dice[1])%48;disp[p.id]=ev.from;
  if(ev.a==="roll"&&p.pos!==ev.from&&!(p.jail&&mid!==GOJAIL))await walk(p.id,p.jail?GOJAIL:p.pos);else if(ev.a==="card"&&p.pos!==ev.from&&!p.jail)await walk(p.id,p.pos,ev.back);if(r0!==run)return}
 disp=G.p.map(q=>q.pos);render();
 if(ev&&ev.a==="build"&&dlg_()){const D=$("#dlg");D.classList.add("peek");later(()=>D.classList.remove("peek"),1050)}
 if(ev&&ev.a==="offer"&&mine(ev.pl)&&ev.r!==true)toast(ev.r==="yes"?"Trade agreed.":"Your offer was turned down.");
 if(ev&&(ev.a==="yes"||ev.a==="no")&&ev.of!=null&&mine(ev.of))toast(ev.a==="yes"?"Trade agreed.":"Your offer was turned down.");
 if(G.win!=null&&!$("#dlg .win")){dlg=null;result()}}
/* ---------- making moves ---------- */
async function submit(a,x){if(mode==="guest"){if(waiting)return;waiting=Date.now();document.querySelectorAll("#app [data-a]").forEach(b=>b.disabled=true);net.send({t:"act",cid,q:G.seq||0,a,x});const w=waiting;setTimeout(()=>{if(waiting===w){waiting=0;hello();if(G)render()}},4500);return}
 return apply(a,x)}
const inbox=[];
async function apply(a,x){if(busy||!G)return false;busy=true;const r0=run,p=G.trade||["bid","drop","broke"].includes(a)?null:G.p[a==="offer"?actor():G.turn],from=G.p[G.turn].pos,card=G.card,pl=a==="offer"?actor():G.turn,of=G.trade?G.trade.a:null;
 const r=act(a,x);if(r===false){busy=false;return false}G.seq=(G.seq||0)+1;
 const ev={a,pl,from,back:!!(card&&DECK[card.d][card.c].back),r,of};
 if(mode==="host"){cast(ev);save(KH,{code,cid,seats:seats.map(q=>({...q,on:false})),G,limit,level})}else save(KL,G.win!=null?null:G);
 if(G.win!=null&&mode==="host")save(KH,null);
 await show(ev);if(r0!==run)return r;busy=false;while(inbox.length&&!busy){const m=inbox.shift();if(await guestAct(m))break}tick();return r}
let tk=0;function tick(){const k=++tk;if(mode==="guest"||!G||G.win!=null||busy)return;const p=G.p[actor()];if(!p.ai||(mode==="local"&&dlg_()))return;
 const slow=G.phase==="card"?2100:G.phase==="auction"?560:G.phase==="buy"?900:650,any=G.p.some(human);later(()=>{if(k===tk&&!busy&&G&&G.win==null&&G.p[actor()].ai&&!(mode==="local"&&dlg_()))apply(...aiMove())},(speed||mode==="host")&&any?slow:G.phase==="card"?500:130)}
/* ---------- dialogs ---------- */
const dlg_=()=>!!$("#dlg").innerHTML,X=`<button class="x" data-u="close" aria-label="Close">×</button>`;
function open_(h,re,soft){dlg=re||null;$("#dlg").innerHTML=`<div class="veil">${h}</div>`;if(!soft){const b=$("#dlg .go:not(:disabled),#dlg button,#dlg input");b&&b.focus({preventScroll:true})}}
function close_(){dlg=null;$("#dlg").innerHTML="";if(G)tick()}
function propsDlg(){const w=actor();if(!canManage(w)||!mine(w))return close_();const p=G.p[w],L=props(w),d=G.phase==="debt"?G.debts[0]:null,y=$("#dlg .dlg")?.scrollTop||0,had=dlg_();
 open_(`<div class="dlg"><header><div><h1>${d?"Raise cash":"Your places"}</h1><p>Cash ${f(p.cash)}${d?`. You need ${f(d.amt)}.`:""} <span class="mut">The bank has ${G.h} houses and ${G.H} hotels left.</span></p></div>${X}</header><div class="mine">${L.map(i=>{const o=G.own[i],c=S[i].t==="city",fs=c&&fullSet(w,i);return`<div>${deed(i)}<p>${o.m?"Mortgaged":o.h===5?"Hotel":o.h?o.h+(o.h>1?" houses":" house"):c?fs?"Full group: you can build":`${count(w,i)} of 3 in this group`:`${count(w,i)} of ${mates(i).length} owned`}</p><div class="row">${fs&&!d?btn(o.h===4?"Hotel":"Build",["build",i],"",!canBuild(w,i)):""}${o.h?btn("Sell",["sell",i],"",!canSell(w,i)):""}${o.m?btn("Lift "+f(liftCost(i)),["lift",i],"",!canLift(w,i)):btn("Mortgage",["mort",i],"",!canMort(w,i))}</div></div>`}).join("")||"<p>No properties yet. Land on a city, transport or utility to buy it.</p>"}</div></div>`,propsDlg,had);$("#dlg .dlg").scrollTop=y}
/* one of your own places, with everything you can do to it */
function placeDlg(i){const o=G&&G.own[i],w=o?o.o:-1;if(!o||!mine(w)||w!==myId())return close_();const can=canManage(w)&&actor()===w,c=S[i].t==="city",fs=c&&fullSet(w,i),hc=houseCost(i),had=dlg_(),n=mates(i).length;
 const state=o.m?"Mortgaged. No rent is due until you lift it.":o.h===5?"Hotel built.":o.h?`${o.h} ${o.h>1?"houses":"house"} built.`:c?fs?"You own the full group, so you can build here.":`You own ${count(w,i)} of ${n} in this group. Own all ${n} to build.`:`You own ${count(w,i)} of ${n}.`;
 const G_=mates(i),lowest=fs&&G_.find(j=>j!==i&&G.own[j].h<o.h),most=G_.find(j=>G.own[j]&&G.own[j].h>o.h),B=[],why=[];
 if(can){if(fs&&!o.m&&o.h<5){if(canBuild(w,i))B.push(btn(`${o.h===4?"Build a hotel":"Build a house"} for ${f(hc)}`,["build",i],"go"));else why.push(G_.some(j=>G.own[j].m)?"Lift every mortgage in this group before building.":lowest!=null&&lowest!==false?`Build evenly: ${nm(lowest)} is next.`:G.p[w].cash<hc?`A building here costs ${f(hc)}.`:"The bank has no buildings left.")}
  if(o.h){if(canSell(w,i))B.push(btn(`Sell ${o.h===5?"the hotel":"a house"} for ${f(hc/2)}`,["sell",i]));else if(most!=null)why.push(`Sell evenly: ${nm(most)} is next.`)}
  if(o.m){if(canLift(w,i))B.push(btn("Lift the mortgage for "+f(liftCost(i)),["lift",i],"go"));else why.push(`Lifting the mortgage costs ${f(liftCost(i))}.`)}else if(canMort(w,i))B.push(btn("Mortgage it for "+f(mortVal(i)),["mort",i]));else why.push("Sell every building in this group before you mortgage.")}
 else why.push("You can build, sell or mortgage on your turn.");
 open_(`<div class="dlg own">${X}<div class="ownrow">${deed(i)}<div class="col"><h2>${state}</h2><p>You have ${f(G.p[w].cash)}.</p>${B.join("")}${why.map(t=>`<p class="mut">${t}</p>`).join("")}</div></div></div>`,()=>placeDlg(i),had)}
function tradeDlg(){const w=actor();if(!canManage(w)||!mine(w))return close_();const O=live().filter(q=>q.id!==w);if(!T||T.a!==w||!O.some(q=>q.id===T.b))T={a:w,b:O[0].id,ga:{cash:0,pr:[],cd:0},gb:{cash:0,pr:[],cd:0}};
 const col=(id,g,k)=>`<div><h3>${id===w?"You give":esc(G.p[id].name)+" gives"}</h3><div class="pick">${props(id).map(i=>{const no=S[i].t==="city"&&built(i);return`<label><input type="checkbox" data-t="${k}" value="${i}" ${g.pr.includes(i)?"checked":""} ${no?"disabled":""}><i style="background:${swatch(i)}"></i><span>${nm(i)}${G.own[i].m?" (mortgaged)":no?" (built on)":""}</span><span>${f(S[i].p)}</span></label>`}).join("")||'<span class="mut">No properties</span>'}${G.p[id].cards.length?`<label><input type="checkbox" data-t="${k}" value="card" ${g.cd?"checked":""}><i style="background:#fff"></i><span>Get out of Jail card</span><span></span></label>`:""}</div><label>Cash, up to ${f(G.p[id].cash)}<input type="number" inputmode="numeric" min="0" step="100" data-t="${k}c" value="${g.cash||""}" placeholder="0"></label></div>`;
 open_(`<div class="dlg s"><header><h1>Trade</h1>${X}</header><div class="who2">${O.map(q=>`<button data-u="with" data-k="${q.id}" aria-pressed="${q.id===T.b}">${tok(q.id,30)}<span>${esc(q.name)}</span></button>`).join("")}</div><div class="two">${col(w,T.ga,"ga")}${col(T.b,T.gb,"gb")}</div><p id="bad" class="bad" role="status"></p><button class="go" data-u="offer">Make the offer</button></div>`)}
function result(){const W=G.p[G.win],L=[...G.p].sort((a,b)=>(b.id===G.win)-(a.id===G.win)||a.out-b.out||(a.out?(b.outAt||0)-(a.outAt||0):worth(b.id)-worth(a.id))),top=Math.max(1,...L.map(p=>p.out?0:worth(p.id)));
 open_(`<div class="dlg win" style="--pc:${PC[W.tok]}"><div class="hero ${LIGHT.includes(W.tok)?"dk":""}">${Array.from({length:26},(_,k)=>`<s style="left:${(k*37+5)%100}%;background:${PC[(k*3+1)%10]};animation-delay:${-(k*.31)%4}s;--r:${k*47}deg"></s>`).join("")}${face(W.tok,130)}<div><h1>${mode!=="local"&&W.pid===me?"You win":esc(W.name)+" wins"}</h1><p>Worth ${f(worth(W.id))} after ${Math.min(G.round,G.limit||1e9)} rounds</p></div></div><ol>${L.slice(1).map((p,k)=>`<li><span class="k">${k+2}</span>${tok(p.id,38)}<b>${esc(p.name)}</b><span>${p.out?"Out in round "+(p.outRound||"–"):f(worth(p.id))}</span></li>`).join("")}</ol><div class="row foot">${mode==="guest"?'<p class="mut">The host can start another game.</p>':`<button class="go" data-u="again">Play again</button>`}<button data-u="close">See the board</button></div></div>`)}
function rules(){const R_=[["Aim","Buy, build and trade until everyone else is bankrupt. With a round limit, the player worth the most at the end wins."],["Start",`Each player gets ${f(CASH0)}. The highest roll starts and play goes clockwise. With 7 or more players, each later seat can get ₹500 more than the one before, because going later is a disadvantage.`],["Your turn","Roll both dice and move. A double gives you another roll. A third double in a row sends you to Jail."],["START",`Collect ${f(SALARY)} each time you land on or pass it.`],["Buying","Land on an unowned property and you may buy it at the printed price. If you do not, the bank auctions it and everyone may bid."],["Rent","Pay the owner the rent on the deed. Rent doubles on empty cities when the owner has the full colour group. No rent is due on mortgaged property."],["Transport and utilities","Rent depends on how many the owner has. Utility rent is ₹40 times the dice total, or ₹100 times with both."],["Houses and hotels","Own a full colour group to build. Tap one of your cards to build, sell or mortgage. Build evenly: up to four houses, then a hotel. Buildings sell back at half price. The bank has 44 houses and 16 hotels, and when they run out nobody can build."],["Mortgages","Mortgage a property for half its price. To lift it, repay that plus 10%. Sell all buildings in the group first."],["Jail",`Pay ${f(BAIL)}, use a card, or roll a double. After the third failed roll you must pay and move. You still collect rent while in Jail.`],["Rest House","Nothing happens here."],["Trading","Trade property, cash and Jail cards with anyone on your turn. Whoever receives a mortgaged property pays the bank 10% interest at once."],["Bankruptcy","If you cannot pay, everything you own goes to the player you owe. If you owe the bank, your property is auctioned."],["Playing online","The person who creates the room runs the game, so they should stay online. If someone drops out, the computer plays for them until they return."]];
 open_(`<div class="dlg"><header><h1>Rules</h1>${X}</header><div class="rules">${R_.map(([a,b])=>`<section><h3>${a}</h3><p>${b}</p></section>`).join("")}</div></div>`)}
/* ---------- home, seats and rooms ---------- */
const pretty=c=>c.slice(0,4)+"-"+c.slice(4),screen_=(v,h)=>{document.body.dataset.v=v;$("#home").innerHTML=h};
const who=()=>load(KN)||{name:"",tok:rint(10)};
function stop(){run++;tk++;if(net){net.close();net=null}busy=false;waiting=0;inbox.length=0;queue.length=0;pump=false;G=null;room=null;chat=[];tab="log";dlg=null;$("#dlg").innerHTML="";$("#stage").innerHTML="";links=0}
function home(msg){stop();mode="local";const w=who(),L=load(KL),H=load(KH),J=load(KG),pre=cleanCode(location.hash.slice(1));
 const T_=["kettle","rick","dome","train","boat","tabla","bus","bell","bat","plane"];
 screen_("home",`<div class="scene" aria-hidden="true"><img class="sky" src="${A.skyline}" alt=""><div class="shelf">${T_.map(t=>`<div><img src="${A["big_"+t]}" alt=""></div>`).join("")}</div></div>
 <div class="top"><h1>The property trading game</h1><p>Buy cities, build hotels and bankrupt your friends.<br>For 2 to 10 players, together or online.</p></div>
 <div class="play">${msg?`<p class="warn" role="alert">${esc(msg)}</p>`:""}
 <div class="mecard"><button data-s="mytok" aria-label="Change your piece">${face(w.tok,60)}</button><label>Your name<input id="myname" maxlength="16" value="${esc(w.name)}" placeholder="Type your name" autocomplete="nickname"></label></div>
 <div class="ways ${pre?"inv1":""}"><form id="join"><input id="code" value="${pre?pretty(pre):""}" maxlength="9" placeholder="Room code" aria-label="Room code" autocomplete="off" autocapitalize="characters" spellcheck="false"><button>${pre?"Join the room":"Join"}</button></form><button class="${pre?"":"go huge"}" data-u="host">Create an online room</button><button data-u="local">Play on this device</button></div>
 ${H||J||L?`<div class="cont"><h3>Carry on</h3>${H?`<button data-u="rehost">Your room ${pretty(H.code)}</button>`:""}${J?`<button data-u="rejoin">Rejoin room ${pretty(J.code)}</button>`:""}${L?`<button data-u="resume">Game on this device</button>`:""}</div>`:""}<button class="how" data-u="rules">How to play</button></div>`)}
const pickTok=(n,used)=>{do n=(n+1)%10;while(used.includes(n));return n},freeTok=(want,ex)=>{const u=seats.filter(q=>q!==ex).map(q=>q.tok);return u.includes(want)?[...Array(10).keys()].find(n=>!u.includes(n)):want};
const opts=()=>`<label>Length<select data-s="limit"><option value="0">Classic, until one player is left</option><option value="20" ${limit===20?"selected":""}>Short, 20 rounds</option><option value="40" ${limit===40?"selected":""}>Medium, 40 rounds</option></select></label>${seats.length>6?`<label class="ck"><input type="checkbox" data-s="level" ${level?"checked":""}> Give later seats extra starting cash, so going first matters less</label>`:""}`;
/* before a game starts: the real board with everyone on START, and the room in the side panel */
function waitTable(list,h){const y=$("#room").scrollTop;document.body.dataset.v="wait";$("#home").innerHTML="";$("#room").innerHTML=h;$("#room").scrollTop=y;$("#stage").innerHTML="";$("#link").hidden=true;
 G={p:list.map((q,id)=>({id,tok:q.tok,out:false})),own:{},turn:-1,win:null,dice:[4,3]};disp=list.map(()=>0);$("#toks").innerHTML="";drawOverlay();showDice(false);G=null}
const seatRow=(pic,mid,note,x)=>`<div class="st">${pic}<div class="nm">${mid}</div>${note}${x}</div>`,delX=(q,k)=>`<button class="x" data-s="del" data-k="${k}" aria-label="Remove ${esc(q.name)}">×</button>`;
function localLobby(){mode="local";if(!seats.length){const w=who();seats=[{name:w.name||"Player 1",ai:false,tok:w.tok}];for(let k=1;k<4;k++)seats.push({name:"Computer "+k,ai:true,tok:freeTok(k)})}
 waitTable(seats,`<header><h1>Play on this device</h1><button data-u="home">Back</button></header><div class="seats">${seats.map((q,k)=>seatRow(`<button class="pb" data-s="tok" data-k="${k}" aria-label="Change piece">${face(q.tok,44)}</button>`,`<input maxlength="16" data-s="name" data-k="${k}" value="${esc(q.name)}" aria-label="Name">`,`<button class="kind" data-s="ai" data-k="${k}">${q.ai?"Computer":"Person"}</button>`,seats.length>2?delX(q,k):"")).join("")}</div>${seats.length<10?`<button data-s="add">Add a player</button>`:""}<p class="mut">Tap a piece to change it.</p><div class="opt">${opts()}</div><button class="go huge pin" data-u="start">Start the game</button>`)}
const link=()=>/^https?:$/.test(location.protocol)?location.href.split("#")[0]+"#"+code:"";
function roomLobby(){const R=mode==="host"?{seats:seats.map(pub),limit}:room,h=mode==="host";if(!R)return;const inv=link()?`Join my game: ${link()}`:`Join my game. Room code: ${pretty(code)}`,mySeat=R.seats.find(q=>q.pid===me);
 waitTable(R.seats,`<header><div><p>Room code</p><h1 class="code">${pretty(code)}</h1></div><button data-u="home">Leave</button></header>${h?`<div class="row inv"><button data-u="copy" data-x="${esc(inv)}">Copy invitation</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(inv)}" target="_blank" rel="noopener">WhatsApp</a></div>`:""}<p class="net">${links?h?R.seats.length<2?"Waiting for friends. You can look around the board: tap any property to see its deed.":R.seats.length>9?"All ten seats are taken.":"Friends can still join.":"Connected. The host starts the game when everyone is here.":"Connecting…"}</p>
 <div class="seats">${R.seats.map((q,k)=>seatRow(q.pid===me?`<button class="pb" data-s="mytok" aria-label="Change your piece">${face(q.tok,44)}</button>`:face(q.tok,44),`<b>${esc(q.name)}${q.pid===me?" (you)":""}</b><span class="mut">${q.ai?"Computer":k===0?"Host":q.on?"Ready":"Away"}</span>`,"",h&&k?delX(q,k):"")).join("")}</div>
 ${h?`${seats.length<10?`<button data-s="add">Add a computer player</button>`:""}<div class="opt">${opts()}${seats.length<2?`<p class="mut">To try the game alone now, add a computer player, then start.</p>`:""}</div><button class="go huge pin" data-u="start" ${seats.length<2?"disabled":""}>Start the game</button>`:mySeat?"":`<p>All seats are taken, so you will be watching.</p>`}`)}
const pub=q=>({name:q.name,tok:q.tok,ai:q.ai,pid:q.pid,on:!!q.on});
function online(n){const was=links;links=n;if(document.body.dataset.v==="wait"&&mode!=="local"&&!was!==!n)roomLobby();$("#link").hidden=mode==="local"||!!n||!G;if(n&&!was){if(mode==="guest")hello();else if(mode==="host")sync()}}
/* host side */
async function hostRoom(back){const w=who();stop();mode="host";
 if(back){code=back.code;cid=back.cid;seats=back.seats;limit=back.limit;level=back.level}else{code=rid(8);cid=rid(20);limit=0;level=true}
 me=await pidOf(cid);if(back)seats[0].on=true;else seats=[{name:cleanName(w.name)||"Host",tok:w.tok,ai:false,cid,pid:me,on:true}];
 seat({code,host:1});if(back&&back.G){begin(back.G,true)}else{save(KH,{code,cid,seats:seats.map(q=>({...q,on:false})),G:null,limit,level});roomLobby()}net=new Net(code,"host",hostGot,online);await net.open()}
function begin(g,keep){run++;tk++;busy=false;waiting=0;inbox.length=0;G=g;disp=G.p.map(q=>q.pos);prev=G.p.map(q=>q.cash);$("#toks").innerHTML="";T=null;dlg=null;$("#dlg").innerHTML="";$("#home").innerHTML="";render();tick()}
function view(){const g=copy({...G,deck:null,cool:{}});g.log=G.log.slice(-40);return g}
const off=()=>seats.filter(q=>!q.ai&&!q.on).map(q=>q.pid);
function cast(ev){room={off:off()};net&&net.send({t:"st",G:view(),ev,off:off()})}
function sync(){if(!net)return;if(G)cast(null);else net.send({t:"lob",seats:seats.map(pub),limit})}
let syncT=0;function sync1(){if(syncT)return;syncT=1;later(()=>{syncT=0;if(mode==="host")sync()},150)}
async function hostGot(m){if(mode!=="host"||typeof m.cid!=="string"||m.cid.length>40)return;let q=seats.find(s=>s.cid===m.cid);
 if(m.t==="hi"||m.t==="ping"){const now=Date.now();
  if(q){q.seen=now;const was=q.on;q.on=true;if(G){const p=G.p.find(p=>p.pid===q.pid);if(p&&p.sub){p.ai=false;p.sub=false;say(`${p.name} is back.`);if(!busy)render();sync1()}}if(!was||m.t==="hi"){if(!G)roomLobby();else if(!was&&!busy)side();sync1()}}
  else if(m.t==="hi"){if(!G&&seats.length<10&&!m.watch){const pid=await pidOf(m.cid);if(seats.some(s=>s.cid===m.cid)||seats.length>9||G)return sync1();const t=Number.isInteger(m.tok)&&m.tok>=0&&m.tok<10?m.tok:0;let name=cleanName(m.name)||"Player "+(seats.length+1);for(let k=2;seats.some(s=>s.name===name);k++)name=name.replace(/ \d+$/,"").slice(0,13)+" "+k;q={name,ai:false,cid:m.cid,pid,on:true,seen:now};q.tok=freeTok(t);seats.push(q);roomLobby()}sync1()}}
 else if(!q)return;
 else if(m.t==="me"&&!G){if(Number.isInteger(m.tok)&&m.tok>=0&&m.tok<10&&!seats.some(s=>s!==q&&s.tok===m.tok))q.tok=m.tok;roomLobby();sync1()}
 else if(m.t==="bye"){if(!G){seats=seats.filter(s=>s!==q);roomLobby()}else{q.on=false;q.seen=0;takeOver(q)}sync1()}
 else if(m.t==="chat"){const now=Date.now();if(now-(q.last||0)<700)return;q.last=now;say_(q.name,m.x)}
 else if(m.t==="act"&&G){if(busy){if(inbox.length<8)inbox.push(m)}else guestAct(m)}}
function say_(n,x){x=String(x??"").replace(/[\u0000-\u001f\u202a-\u202e]/g," ").trim().slice(0,160);if(!x)return;const c={n,x};chat.push(c);chat=chat.slice(-80);net.send({t:"chat",c});if(G)feed();if(tab!=="chat")$('[data-t="chat"]').classList.add("new")}
/* a guest's move is checked here: right player, right moment, clean values */
async function guestAct(m){const q=seats.find(s=>s.cid===m.cid);if(!q||!G||G.win!=null)return false;const w=actor(),p=G.p[w];if(p.pid!==q.pid||p.ai||m.q!==(G.seq||0)){sync1();return false}
 const ok=["roll","bail","free","buy","decline","card","bid","drop","build","sell","mort","lift","broke","offer","yes","no","end"];if(!ok.includes(m.a))return false;let x;
 if(["bid","build","sell","mort","lift"].includes(m.a)){x=m.x;if(!Number.isInteger(x)||x<0)return false;if(m.a!=="bid"&&!G.own[x])return false}
 if(m.a==="offer"){const g=o=>({cash:Number.isInteger(o?.cash)?o.cash:-1,pr:[...new Set(Array.isArray(o?.pr)?o.pr.filter(i=>Number.isInteger(i)&&i>=0&&i<48):[])],cd:o?.cd===1?1:0});if(!m.x||!Number.isInteger(m.x.b))return false;x={a:w,b:m.x.b,ga:g(m.x.ga),gb:g(m.x.gb)}}
 const r=await apply(m.a,x);if(r===false)sync1();return r!==false}
function takeOver(q){const p=G&&G.p.find(p=>p.pid===q.pid);if(!p||p.out||p.ai||G.win!=null)return;p.ai=true;p.sub=true;say(`${p.name} is away. The computer plays for now.`);if(!busy){render();tick()}sync1()}
/* guest side */
const queue=[];let pump=false,heard=0,tries=0;
const seat=v=>{try{if(v===undefined)return JSON.parse(sessionStorage.getItem('bgame-seat'));v?sessionStorage.setItem('bgame-seat',JSON.stringify(v)):sessionStorage.removeItem('bgame-seat')}catch(e){}return null};
const hello=()=>{if(net){const w=who();net.send({t:"hi",cid,name:w.name,tok:w.tok})}};
/* one seat per tab: a second tab in the same browser joins as a new player */
const held=new Set(),hold=id=>held.has(id)?Promise.resolve(true):!navigator.locks?Promise.resolve(true):new Promise(ok=>{navigator.locks.request('bgame-'+id,{ifAvailable:true},l=>{if(!l)return ok(false);held.add(id);ok(true);return new Promise(()=>{})}).catch(()=>ok(true))});
async function joinRoom(c,old){c=cleanCode(c);if(c.length!==8)return home("A room code has 8 letters and numbers.");
 const ss=seat(),J=load(KG);let kept=old||(ss&&ss.code===c&&ss.cid)||(J&&J.code===c&&J.cid)||null;if(kept&&!await hold(kept))kept=null;stop();mode="guest";code=c;cid=kept||rid(20);if(!kept)hold(cid);me=await pidOf(cid);heard=0;tries=0;seat({code,cid});
 screen_("lobby",`<div class="lob"><header><div><p>Room code</p><h1 class="code">${pretty(code)}</h1></div><button data-u="home">Cancel</button></header><p class="net">Looking for the room…</p></div>`);
 net=new Net(code,"guest",guestGot,online);const r0=run;await net.open();later(()=>{if(run===r0&&!heard)home(`No open room found for ${pretty(c)}. Check the code, and that the host has the room open.`)},16000)}
function guestGot(m){if(mode!=="guest")return;heard=Date.now();save(KG,{code,cid});
 if(m.t==="lob"){if(G){run++;G=null;queue.length=0;dlg=null;$("#dlg").innerHTML=""}room={seats:m.seats,limit:m.limit};if(!m.seats.some(q=>q.pid===me)&&m.seats.length<10&&tries++<3)hello();roomLobby()}
 else if(m.t==="st"&&m.G){queue.push(m);if(!pump)drain()}
 else if(m.t==="chat"&&m.c){chat.push(m.c);chat=chat.slice(-80);if(G)feed();if(tab!=="chat")$('[data-t="chat"]').classList.add("new")}
 else if(m.t==="hb"&&(G?(m.s!==(G.seq||0)&&!queue.length&&!pump):m.s>0||!room))hello();
 else if(m.t==="gone"){save(KG,null);seat(null);home("The host closed the room.")}
 else if(m.t==="kick"&&m.pid===me){save(KG,null);seat(null);home("The host removed you from the room.")}}
async function drain(){pump=true;const r0=run;while(queue.length&&r0===run){const m=queue.shift();if(G&&(m.G.seq||0)<(G.seq||0)&&m.G.id===G.id)continue;waiting=0;room={off:m.off||[]};
  if(!G||G.id!==m.G.id){G=m.G;disp=G.p.map(q=>q.pos);prev=G.p.map(q=>q.cash);$("#toks").innerHTML="";dlg=null;$("#dlg").innerHTML="";$("#home").innerHTML="";render();if(G.win!=null)result()}
  else{const same=G.seq===m.G.seq;G=m.G;await show(same?null:m.ev,queue.length>2||same)}}if(r0===run)pump=false}
function ping(){later(ping,5000);if(mode==="guest"&&net&&links)net.send({t:"ping",cid})}ping();
function beat(){later(beat,4000);if(mode!=="host"||!net)return;const now=Date.now();let ch=false;seats.forEach((q,k)=>{if(k&&!q.ai&&q.on&&now-(q.seen||0)>22000){q.on=false;ch=true}
  if(G&&k&&!q.ai&&!q.on&&G.win==null){const p=G.p.find(p=>p.pid===q.pid);if(p&&!p.ai&&!p.out&&actor()===p.id){q.lag=(q.lag||0)+1;if(q.lag>4){q.lag=0;takeOver(q)}}else q.lag=0}});
 if(ch){if(!G)roomLobby();else if(!busy)side();sync1()}net.send({t:"hb",s:G?G.seq||0:0})}beat();
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&mode==="guest"&&net)hello()});
addEventListener("beforeunload",e=>{if(mode==="host"&&G&&G.win==null){e.preventDefault();e.returnValue=""}});
function start(){const P=seats.map((q,k)=>({...q,name:cleanName(q.name)||"Player "+(k+1)})),r=rint(P.length),R=[...P.slice(r),...P.slice(0,r)];const g=newGame(R,limit,level);g.id=rid(8);g.seq=0;g.p.forEach((p,i)=>{if(R[i].pid)p.pid=R[i].pid});if(mode==="host"&&seats.some(q=>!q.ai&&!q.on))g.p.forEach(p=>{if(seats.some(q=>q.pid===p.pid&&!q.ai&&!q.on)){p.ai=true;p.sub=true}});
 begin(g);if(mode==="host"){save(KH,{code,cid,seats,G,limit,level});cast(null)}else save(KL,G)}
const ask=(h,p,b,u)=>open_(`<div class="dlg xs"><h2>${h}</h2><p>${p}</p><div class="row"><button data-u="close">Go back</button><button class="go" data-u="${u}">${b}</button></div></div>`);
function leave(){seat(null);if(mode==="guest")save(KG,null);if(mode==="host"&&net){net.send({t:"gone"});save(KH,null);const n=net;net=null;setTimeout(()=>n.close(),600)}else if(mode==="guest"&&net){net.send({t:"bye",cid});const n=net;net=null;setTimeout(()=>n.close(),600)}try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}seats=[];home()}
function setMe(o){const w={...who(),...o};save(KN,w);return w}
document.addEventListener("click",e=>{const t=e.target.closest("[data-a],[data-u],[data-s],[data-i],[data-t]");if(!t||t.disabled||t.tagName==="INPUT"||t.tagName==="SELECT")return;const u=t.dataset.u,s=t.dataset.s,k=+t.dataset.k;
 if(t.dataset.a){if(!busy&&G&&mine(actor()))submit(...JSON.parse(t.dataset.a));return}
 if(t.dataset.i){const i=+t.dataset.i,o=G&&G.own[i];if(o&&mine(o.o)&&G.p[o.o].id===myId())return placeDlg(i);open_(`<div class="dlg xs">${deed(i)}<p>${o?`Owned by ${esc(G.p[o.o].name)}${o.m?", mortgaged":""}`:`For sale at ${f(S[i].p)}`}</p><button data-u="close">Close</button></div>`);return}
 if(t.dataset.t){tab=t.dataset.t;t.classList.remove("new");feed();return}
 switch(u){case"close":close_();break;case"props":propsDlg();break;case"trade":T=null;tradeDlg();break;case"with":T.b=k;T.gb={cash:0,pr:[],cd:0};tradeDlg();break;case"rules":rules();break;case"result":result();break;
 case"speed":speed=speed?0:1;save("bgame-speed",speed);t.textContent="Speed: "+(speed?"normal":"fast");break;
 case"broke":ask("Declare bankruptcy?","You will be out of the game.","Yes, I am out","broke2");break;case"broke2":dlg=null;$("#dlg").innerHTML="";submit("broke");break;
 case"offer":{const m=tradeBad(T);if(m)$("#bad").textContent=m;else{const x=copy(T);dlg=null;$("#dlg").innerHTML="";submit("offer",x)}break}
 case"sub":{const q=seats.find(q=>q.pid===G.p[actor()].pid);if(q)takeOver(q);break}
 case"leave":if(G&&G.win!=null)leave();else ask(mode==="host"?"Close the room?":"Leave the game?",mode==="host"?"The game ends for everyone. To carry on later, just close this tab instead: the room is saved here.":mode==="guest"?"The computer will play for you.":"This game stays saved, so you can carry on later.",mode==="host"?"Close the room":"Leave","leave2");break;
 case"leave2":case"home":leave();break;case"again":G=null;run++;close_();if(mode==="host"){seats=seats.filter(q=>q.ai||q.on);roomLobby();sync()}else localLobby();break;
 case"host":hostRoom();break;case"rehost":hostRoom(load(KH));break;case"rejoin":{const J=load(KG);joinRoom(J.code,J.cid);break}case"local":seats=[];localLobby();break;case"resume":mode="local";begin(load(KL));break;case"start":start();break;
 case"copy":{const x=t.dataset.x,done=()=>toast("Invitation copied.");(navigator.clipboard?navigator.clipboard.writeText(x):Promise.reject()).then(done,()=>open_(`<div class="dlg xs"><h2>Copy this</h2><input value="${esc(x)}" readonly><button data-u="close">Close</button></div>`));break}}
 if(s==="mytok"){if(mode==="local"){const w=setMe({tok:pickTok(who().tok,[])});t.innerHTML=face(w.tok,60)}else{const L=mode==="host"?seats:room.seats,q=L.find(q=>q.pid===me);if(q){const n=pickTok(q.tok,L.filter(z=>z!==q).map(z=>z.tok));setMe({tok:n});if(mode==="host"){q.tok=n;roomLobby();sync1()}else net.send({t:"me",cid,tok:n})}}}
 else if(s==="tok"){seats[k].tok=pickTok(seats[k].tok,seats.filter((q,j)=>j!==k).map(q=>q.tok));localLobby()}
 else if(s==="ai"){const q=seats[k];q.ai=!q.ai;const free=w=>{let m=1;while(seats.some(z=>z.name===w+m))m++;return w+m};if(!q.ai&&/^Computer \d+$/.test(q.name))q.name=free("Player ");else if(q.ai&&/^Player \d+$/.test(q.name))q.name=free("Computer ");localLobby()}
 else if(s==="del"){const q=seats.splice(k,1)[0];if(mode==="host"){if(q.pid)net.send({t:"kick",pid:q.pid});roomLobby();sync1()}else localLobby()}
 else if(s==="add"&&seats.length<10){let m=1;while(seats.some(q=>q.name==="Computer "+m))m++;seats.push({name:"Computer "+m,ai:true,tok:freeTok(seats.length%10)});if(mode==="host"){roomLobby();sync1()}else localLobby()}});
document.addEventListener("input",e=>{const t=e.target,s=t.dataset.s,k=+t.dataset.k,q=t.dataset.t;if(t.id==="myname")setMe({name:cleanName(t.value)});else if(s==="name")seats[k].name=t.value;else if(s==="limit"){limit=+t.value;if(mode==="host")sync1()}else if(s==="level")level=t.checked;
 else if(q==="gac"||q==="gbc")T[q.slice(0,2)].cash=Math.floor(+t.value||0);else if(q==="ga"||q==="gb"){const g=T[q];if(t.value==="card")g.cd=t.checked?1:0;else{const i=+t.value;g.pr=t.checked?[...g.pr,i]:g.pr.filter(j=>j!==i)}}});
document.addEventListener("submit",e=>{e.preventDefault();if(e.target.id==="join")joinRoom($("#code").value);else if(e.target.id==="say"){const i=$("#msg"),x=i.value.trim();i.value="";if(!x)return;if(mode==="host")say_(seats[0].name,x);else net.send({t:"chat",cid,x})}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$('#dlg [data-u="close"]'))close_();if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.i){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
$("#hits").innerHTML=S.map((q,i)=>{if(!ownable(i))return"";const b=box(i);return`<rect class="hit" data-i="${i}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" tabindex="0" role="button" aria-label="${q.n} title deed"/>`}).join("");
$("#board .art").src=A.art;$('[data-u="speed"]').textContent="Speed: "+(speed?"normal":"fast");{const q=seat(),h=load(KH),u=cleanCode(location.hash.slice(1));if(q&&q.host&&h&&h.code===q.code)hostRoom(h);else if(q&&!q.host&&(!u||u===q.code))joinRoom(q.code,q.cid);else home()}
