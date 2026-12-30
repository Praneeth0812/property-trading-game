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
function stage(){const w=actor(),p=G.p[w],h=mine(w),n=esc(p.name);let s="";const wait_=`<p class="mut">Waiting for ${n}.</p>`;
 if(G.win!=null);
 else if(G.trade){const t=G.trade;s=`<div class="sheet one"><div class="say"><h2>${esc(G.p[t.a].name)} offers ${n} a trade</h2><div class="two"><div><h3>${n} gets</h3><ul>${tradeText(t.ga)}</ul></div><div><h3>${n} gives</h3><ul>${tradeText(t.gb)}</ul></div></div>${h?`<div class="row">${btn("Accept",["yes"],"go")}${btn("No, thanks",["no"])}</div>`:wait_}</div></div>`}
 else if(G.phase==="buy"){const i=G.offer,ok=p.cash>=S[i].p;s=`<div class="sheet">${deed(i)}<div class="say"><h2>${nm(i)}</h2><div class="big">${f(S[i].p)}</div>${h?`<p>${ok?"Buy it, or let it go to auction.":`You have ${f(p.cash)}, which is not enough. Raise cash, or let it go to auction.`}</p><div class="col">${btn("Buy",["buy"],"go",!ok)}${btn("Auction it",["decline"])}</div>`:`<p>${n} is deciding whether to buy.</p>`}</div></div>`}
 else if(G.phase==="card"){const k=G.card;s=`<div class="cardface" style="--c:${k.d==="Chance"?"#ce2331":"#1f6b45"}"><h2>${k.d}</h2><p>${DECK[k.d][k.c].t}</p>${h?btn("OK",["card"],"go"):wait_}</div>`}
 else if(G.phase==="auction"){const a=G.auc,b=[100,500,1000].map(x=>a.bid+x);s=`<div class="sheet">${deed(a.i)}<div class="say"><h2>Auction</h2><div><div class="big">${a.by==null?"No bids":f(a.bid)}</div><p>${a.by==null?"Bidding is open.":"by "+esc(G.p[a.by].name)}</p></div><div class="bidders">${live().map(q=>`<span class="${a.act.includes(q.id)?"":"x"} ${q.id===w?"cur":""}">${tok(q.id,32)}</span>`).join("")}</div>${h?`<div class="col"><div class="row">${b.map((x,k)=>btn("+"+f(x-a.bid),["bid",x],k?"":"go",x>p.cash)).join("")}</div>${btn(a.by===w?"Take it at "+f(a.bid):"Drop out",["drop"])}</div><p class="mut">You have ${f(p.cash)}.</p>`:`<p class="mut">${n} is bidding.</p>`}</div></div>`}
 $("#stage").innerHTML=s}
function side(){const over=G.win!=null,w=over?G.win:actor(),p=G.p[w],h=mine(w),dark=LIGHT.includes(p.tok);let b="",t="";
 if(over){t="Wins the game";b=`<div class="row"><button data-u="result" class="go">See the result</button></div>`}
 else if(G.phase==="debt"){const d=G.debts[0];t=`Owes ${f(d.amt)}${d.to!=null?" to "+esc(G.p[d.to].name):""} for ${esc(d.why)}`;b=h?`<div class="col"><button class="go" data-u="props">Raise ${f(d.amt-p.cash)}</button><div class="row"><button data-u="trade">Trade</button><button data-u="broke">Give up</button></div></div>`:""}
 else if(!h){t=p.sub?"Away, so the computer is playing":p.jail?"In Jail":p.ai?"Computer":mode==="local"?"":"Playing now";if(mode==="host"&&!p.ai&&seats.some(q=>q.pid===p.pid&&!q.on))b=`<button data-u="sub">Let the computer play for ${esc(p.name)}</button>`}
 else{t=mode==="local"?(p.jail?`In Jail, try ${p.jail} of 3`:"Your turn"):p.jail?`You are in Jail, try ${p.jail} of 3`:"Your turn";const m=`<div class="row"><button data-u="props">Properties</button><button data-u="trade">Trade</button></div>`;
  if(G.trade||G.phase==="card")b="";else if(G.phase==="auction")t="Your bid";else if(G.phase==="buy")b=m;
  else if(G.phase==="roll")b=(p.jail?`<div class="col">${btn("Roll for a double",["roll"],"go")}<div class="row">${btn("Pay "+f(BAIL),["bail"],"",p.cash<BAIL)}${p.cards.length?btn("Use card",["free"]):""}</div></div>`:btn(G.dbl?"Double! Roll again":"Roll the dice",["roll"],"go huge"))+m;
  else b=btn("End turn",["end"],"go huge")+m}
 $("#now").style.setProperty("--pc",PC[p.tok]);$("#now").classList.toggle("dk",dark);$("#now").classList.toggle("me",h&&!over);
 $("#now").innerHTML=`<div class="who"><img src="${A["t_"+TOK[p.tok][0]]}" alt=""><div><h2>${esc(p.name)}</h2><p>${t}</p></div><div class="cash">${f(p.cash)}</div></div>${b?`<div class="acts">${b}</div>`:""}`;
 $("#pl").innerHTML=G.p.map(q=>{const d=q.cash-(prev[q.id]??q.cash),off=mode!=="local"&&!q.ai&&room&&room.off&&room.off.includes(q.pid);
  return`<div class="pr ${q.id===G.turn&&!over?"on":""} ${q.out?"out":""}">${tok(q.id,34)}<div class="nm"><b>${esc(q.name)}${mode!=="local"&&q.pid===me?" (you)":""}</b><span class="pips">${q.jail?"<em>Jail</em>":""}${off||q.sub?"<em>Away</em>":""}${props(q.id).map(i=>`<i class="${G.own[i].m?"mt":""}${fullSet(q.id,i)?" fs":""}" style="background:${swatch(i)}" title="${nm(i)}"></i>`).join("")}</span></div><span class="m">${q.out?"Out":f(q.cash)}</span>${d&&!q.out?`<span class="dl ${d>0?"up":"dn"}">${d>0?"+":"−"}${f(Math.abs(d))}</span>`:""}</div>`}).join("");
 prev=G.p.map(q=>q.cash);const on=$(".pr.on");if(on){const P=$("#pl");if(on.offsetTop<P.scrollTop||on.offsetTop+on.offsetHeight>P.scrollTop+P.clientHeight)P.scrollTop=on.offsetTop-20}feed()}
function feed(){const c=mode!=="local";$("#tabs").hidden=!c;$("#say").hidden=!c||tab!=="chat";$("#tabs").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===tab));
 $("#log").innerHTML=c&&tab==="chat"?chat.slice(-60).reverse().map(m=>`<div><b>${esc(m.n)}</b> ${esc(m.x)}</div>`).join("")||'<div class="mut">No messages yet.</div>':(G.limit?`<div class="mut">Round ${Math.min(G.round,G.limit)} of ${G.limit}</div>`:"")+G.log.slice(-40).reverse().map(t=>`<div>${esc(t)}</div>`).join("")}
function render(){if(!G)return;document.body.dataset.v="game";drawOverlay();stage();side();showDice(false);$("#leave").textContent=mode==="local"?"New game":"Leave";$("#roomtag").textContent=mode==="local"?"":"Room "+pretty(code);if(dlg)dlg()}
async function walk(id,to,back){const st=speed?95:28;let c=0;while(disp[id]!==to&&c++<48){disp[id]=(disp[id]+(back?47:1))%48;placeTokens();await wait(st)}}
/* shows one finished move: ev = {a, who, from, back, r} */
async function show(ev,quick){const r0=run,p=ev&&G.p[ev.pl];
 if(ev&&!quick&&(ev.a==="roll"||ev.a==="card")&&p){$("#stage").innerHTML="";document.querySelectorAll("#now button").forEach(b=>b.disabled=true);if(ev.a==="roll"){showDice(true);await wait(speed?820:320)}if(r0!==run)return;
  const mid=(ev.from+G.dice[0]+G.dice[1])%48;disp[p.id]=ev.from;
  if(ev.a==="roll"&&p.pos!==ev.from&&!(p.jail&&mid!==GOJAIL))await walk(p.id,p.jail?GOJAIL:p.pos);else if(ev.a==="card"&&p.pos!==ev.from&&!p.jail)await walk(p.id,p.pos,ev.back);if(r0!==run)return}
 disp=G.p.map(q=>q.pos);render();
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
 open_(`<div class="dlg"><header><div><h1>Your properties</h1><p>Cash ${f(p.cash)}${d?`. You need ${f(d.amt)}.`:""} <span class="mut">The bank has ${G.h} houses and ${G.H} hotels left.</span></p></div>${X}</header><div class="mine">${L.map(i=>{const o=G.own[i],c=S[i].t==="city",fs=c&&fullSet(w,i);return`<div>${deed(i)}<p>${o.m?"Mortgaged":o.h===5?"Hotel":o.h?o.h+(o.h>1?" houses":" house"):c?fs?"Full group: you can build":`${count(w,i)} of 3 in this group`:`${count(w,i)} of ${mates(i).length} owned`}</p><div class="row">${fs?btn(o.h===4?"Hotel":"Build",["build",i],"",!canBuild(w,i))+btn("Sell",["sell",i],"",!canSell(w,i)):""}${o.m?btn("Lift "+f(liftCost(i)),["lift",i],"",!canLift(w,i)):btn("Mortgage",["mort",i],"",!canMort(w,i))}</div></div>`}).join("")||"<p>No properties yet. Land on a city, transport or utility to buy it.</p>"}</div></div>`,propsDlg,had);$("#dlg .dlg").scrollTop=y}
function tradeDlg(){const w=actor();if(!canManage(w)||!mine(w))return close_();const O=live().filter(q=>q.id!==w);if(!T||T.a!==w||!O.some(q=>q.id===T.b))T={a:w,b:O[0].id,ga:{cash:0,pr:[],cd:0},gb:{cash:0,pr:[],cd:0}};
 const col=(id,g,k)=>`<div><h3>${id===w?"You give":esc(G.p[id].name)+" gives"}</h3><div class="pick">${props(id).map(i=>{const no=S[i].t==="city"&&built(i);return`<label><input type="checkbox" data-t="${k}" value="${i}" ${g.pr.includes(i)?"checked":""} ${no?"disabled":""}><i style="background:${swatch(i)}"></i><span>${nm(i)}${G.own[i].m?" (mortgaged)":no?" (built on)":""}</span><span>${f(S[i].p)}</span></label>`}).join("")||'<span class="mut">No properties</span>'}${G.p[id].cards.length?`<label><input type="checkbox" data-t="${k}" value="card" ${g.cd?"checked":""}><i style="background:#fff"></i><span>Get out of Jail card</span><span></span></label>`:""}</div><label>Cash, up to ${f(G.p[id].cash)}<input type="number" inputmode="numeric" min="0" step="100" data-t="${k}c" value="${g.cash||""}" placeholder="0"></label></div>`;
 open_(`<div class="dlg s"><header><h1>Trade</h1>${X}</header><div class="who2">${O.map(q=>`<button data-u="with" data-k="${q.id}" aria-pressed="${q.id===T.b}">${tok(q.id,30)}<span>${esc(q.name)}</span></button>`).join("")}</div><div class="two">${col(w,T.ga,"ga")}${col(T.b,T.gb,"gb")}</div><p id="bad" class="bad" role="status"></p><button class="go" data-u="offer">Make the offer</button></div>`)}
function result(){const W=G.p[G.win],L=[...G.p].sort((a,b)=>(b.id===G.win)-(a.id===G.win)||a.out-b.out||(a.out?(b.outAt||0)-(a.outAt||0):worth(b.id)-worth(a.id))),top=Math.max(1,...L.map(p=>p.out?0:worth(p.id)));
 open_(`<div class="dlg win" style="--pc:${PC[W.tok]}"><div class="hero ${LIGHT.includes(W.tok)?"dk":""}">${Array.from({length:26},(_,k)=>`<s style="left:${(k*37+5)%100}%;background:${PC[(k*3+1)%10]};animation-delay:${-(k*.31)%4}s;--r:${k*47}deg"></s>`).join("")}<img src="${A["t_"+TOK[W.tok][0]]}" alt=""><div><h1>${mode!=="local"&&W.pid===me?"You win":esc(W.name)+" wins"}</h1><p>Worth ${f(worth(W.id))} after ${Math.min(G.round,G.limit||1e9)} rounds</p></div></div><ol>${L.slice(1).map((p,k)=>`<li><span class="k">${k+2}</span>${tok(p.id,38)}<b>${esc(p.name)}</b><span>${p.out?"Out in round "+(p.outRound||"–"):f(worth(p.id))}</span></li>`).join("")}</ol><div class="row foot">${mode==="guest"?'<p class="mut">The host can start another game.</p>':`<button class="go" data-u="again">Play again</button>`}<button data-u="close">See the board</button></div></div>`)}
function rules(){const R_=[["Aim","Buy, build and trade until everyone else is bankrupt. With a round limit, the player worth the most at the end wins."],["Start",`Each player gets ${f(CASH0)}. The highest roll starts and play goes clockwise. With 7 or more players, each later seat can get ₹500 more than the one before, because going later is a disadvantage.`],["Your turn","Roll both dice and move. A double gives you another roll. A third double in a row sends you to Jail."],["START",`Collect ${f(SALARY)} each time you land on or pass it.`],["Buying","Land on an unowned property and you may buy it at the printed price. If you do not, the bank auctions it and everyone may bid."],["Rent","Pay the owner the rent on the deed. Rent doubles on empty cities when the owner has the full colour group. No rent is due on mortgaged property."],["Transport and utilities","Rent depends on how many the owner has. Utility rent is ₹40 times the dice total, or ₹100 times with both."],["Houses and hotels","Own a full colour group to build. Build evenly: up to four houses, then a hotel. Buildings sell back at half price. The bank has 44 houses and 16 hotels, and when they run out nobody can build."],["Mortgages","Mortgage a property for half its price. To lift it, repay that plus 10%. Sell all buildings in the group first."],["Jail",`Pay ${f(BAIL)}, use a card, or roll a double. After the third failed roll you must pay and move. You still collect rent while in Jail.`],["Rest House","Nothing happens here."],["Trading","Trade property, cash and Jail cards with anyone on your turn. Whoever receives a mortgaged property pays the bank 10% interest at once."],["Bankruptcy","If you cannot pay, everything you own goes to the player you owe. If you owe the bank, your property is auctioned."],["Playing online","The person who creates the room runs the game, so they should stay online. If someone drops out, the computer plays for them until they return."]];
 open_(`<div class="dlg"><header><h1>Rules</h1>${X}</header><div class="rules">${R_.map(([a,b])=>`<section><h3>${a}</h3><p>${b}</p></section>`).join("")}</div></div>`)}
/* ---------- home, seats and rooms ---------- */
const pretty=c=>c.slice(0,4)+"-"+c.slice(4),screen_=(v,h)=>{document.body.dataset.v=v;$("#home").innerHTML=h};
const who=()=>load(KN)||{name:"",tok:rint(10)};
function stop(){run++;tk++;if(net){net.close();net=null}busy=false;waiting=0;inbox.length=0;queue.length=0;pump=false;G=null;room=null;chat=[];tab="log";dlg=null;$("#dlg").innerHTML="";$("#stage").innerHTML="";links=0}
function home(msg){stop();mode="local";const w=who(),L=load(KL),H=load(KH),J=load(KG),pre=cleanCode(location.hash.slice(1));
 screen_("home",`<div class="art"><img src="${A.art}" alt=""></div><div class="start"><h1>The property trading game</h1><p>Buy cities, build hotels and bankrupt your friends. 2 to 10 players.</p>${msg?`<p class="bad" role="alert">${esc(msg)}</p>`:""}
 <div class="mecard"><button data-s="mytok" aria-label="Change your piece">${face(w.tok,60)}</button><label>Your name<input id="myname" maxlength="16" value="${esc(w.name)}" placeholder="Type your name" autocomplete="nickname"></label></div>
 <div class="ways ${pre?"inv1":""}"><form id="join"><input id="code" value="${pre?pretty(pre):""}" maxlength="9" placeholder="Room code" aria-label="Room code" autocomplete="off" autocapitalize="characters" spellcheck="false"><button>${pre?"Join the room":"Join"}</button></form><button class="${pre?"plain":"go huge"}" data-u="host">Create an online room</button><button class="plain" data-u="local">Play on this device</button></div>
 ${H||J||L?`<div class="cont"><h3>Carry on</h3>${H?`<button data-u="rehost">Your room ${pretty(H.code)}</button>`:""}${J?`<button data-u="rejoin">Rejoin room ${pretty(J.code)}</button>`:""}${L?`<button data-u="resume">Game on this device</button>`:""}</div>`:""}</div>`)}
const pickTok=(n,used)=>{do n=(n+1)%10;while(used.includes(n));return n},freeTok=(want,ex)=>{const u=seats.filter(q=>q!==ex).map(q=>q.tok);return u.includes(want)?[...Array(10).keys()].find(n=>!u.includes(n)):want};
const opts=()=>`<label>Length<select data-s="limit"><option value="0">Classic, until one player is left</option><option value="20" ${limit===20?"selected":""}>Short, 20 rounds</option><option value="40" ${limit===40?"selected":""}>Medium, 40 rounds</option></select></label>${seats.length>6?`<label class="ck"><input type="checkbox" data-s="level" ${level?"checked":""}> Give later seats extra starting cash, so going first matters less</label>`:""}`;
function localLobby(){mode="local";if(!seats.length){const w=who();seats=[{name:w.name||"Player 1",ai:false,tok:w.tok}];for(let k=1;k<4;k++)seats.push({name:"Computer "+k,ai:true,tok:freeTok(k)})}
 screen_("lobby",`<div class="lob"><header><h1>Play on this device</h1><button data-u="home">Back</button></header><div class="seats">${seats.map((q,k)=>`<div class="st"><button data-s="tok" data-k="${k}" aria-label="Change piece">${face(q.tok,64)}</button><input maxlength="16" data-s="name" data-k="${k}" value="${esc(q.name)}" aria-label="Name"><button class="kind" data-s="ai" data-k="${k}">${q.ai?"Computer":"Person"}</button>${seats.length>2?`<button class="x" data-s="del" data-k="${k}" aria-label="Remove ${esc(q.name)}">×</button>`:""}</div>`).join("")}${seats.length<10?`<button class="st add" data-s="add">Add a player</button>`:""}</div><div class="opt">${opts()}<button class="go huge" data-u="start">Start the game</button></div></div>`)}
const link=()=>/^https?:$/.test(location.protocol)?location.href.split("#")[0]+"#"+code:"";
function roomLobby(){const R=mode==="host"?{seats:seats.map(pub),limit}:room,h=mode==="host";if(!R)return;const inv=link()?`Join my game: ${link()}`:`Join my game. Room code: ${pretty(code)}`,mySeat=R.seats.find(q=>q.pid===me);
 screen_("lobby",`<div class="lob"><header><div><p>Room code</p><h1 class="code">${pretty(code)}</h1></div><button data-u="home">Leave</button></header>${h?`<div class="row inv"><button data-u="copy" data-x="${esc(inv)}">Copy invitation</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(inv)}" target="_blank" rel="noopener">Send on WhatsApp</a></div>`:""}<p class="net">${links?h?"Friends can join now.":"Connected. The host starts the game when everyone is here.":"Connecting…"}</p>
 <div class="seats">${R.seats.map((q,k)=>`<div class="st ${q.on||q.ai?"":"off"}">${q.pid===me?`<button data-s="mytok" aria-label="Change your piece">${face(q.tok,64)}</button>`:face(q.tok,64)}<b>${esc(q.name)}${q.pid===me?" (you)":""}</b><span class="mut">${q.ai?"Computer":k===0?"Host":q.on?"Ready":"Away"}</span>${h&&k?`<button class="x" data-s="del" data-k="${k}" aria-label="Remove ${esc(q.name)}">×</button>`:""}</div>`).join("")}${R.seats.length<10?h?`<button class="st add" data-s="add">Add a computer player</button>`:`<div class="st add">Free seat</div>`:""}</div>
 ${h?`<div class="opt">${opts()}<button class="go huge" data-u="start" ${seats.length<2?"disabled":""}>${seats.length<2?"Waiting for players":"Start the game"}</button></div>`:mySeat?"":`<p>All seats are taken, so you will be watching.</p>`}</div>`)}
const pub=q=>({name:q.name,tok:q.tok,ai:q.ai,pid:q.pid,on:!!q.on});
function online(n){const was=links;links=n;if(document.body.dataset.v==="lobby"&&mode!=="local"&&!was!==!n)roomLobby();$("#link").hidden=mode==="local"||!!n||!G;if(n&&!was){if(mode==="guest")hello();else if(mode==="host")sync()}}
/* host side */
async function hostRoom(back){if(!crypto.subtle)return home("Online play needs this page to be opened from an https link or as a file.");const w=who();stop();mode="host";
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
async function joinRoom(c,old){c=cleanCode(c);if(c.length!==8)return home("A room code has 8 letters and numbers.");if(!crypto.subtle)return home("Online play needs this page to be opened from an https link or as a file.");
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
 if(t.dataset.i){const i=+t.dataset.i,o=G.own[i];open_(`<div class="dlg xs">${deed(i)}<p>${o?`Owned by ${esc(G.p[o.o].name)}${o.m?", mortgaged":""}`:`For sale at ${f(S[i].p)}`}</p><button data-u="close">Close</button></div>`);return}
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
 else if(s==="ai"){const q=seats[k];q.ai=!q.ai;if(!q.ai&&/^Computer \d+$/.test(q.name))q.name="Player "+(k+1);else if(q.ai&&/^Player \d+$/.test(q.name))q.name="Computer "+(k+1);localLobby()}
 else if(s==="del"){const q=seats.splice(k,1)[0];if(mode==="host"){if(q.pid)net.send({t:"kick",pid:q.pid});roomLobby();sync1()}else localLobby()}
 else if(s==="add"&&seats.length<10){let m=1;while(seats.some(q=>q.name==="Computer "+m))m++;seats.push({name:"Computer "+m,ai:true,tok:freeTok(seats.length%10)});if(mode==="host"){roomLobby();sync1()}else localLobby()}});
document.addEventListener("input",e=>{const t=e.target,s=t.dataset.s,k=+t.dataset.k,q=t.dataset.t;if(t.id==="myname")setMe({name:cleanName(t.value)});else if(s==="name")seats[k].name=t.value;else if(s==="limit"){limit=+t.value;if(mode==="host")sync1()}else if(s==="level")level=t.checked;
 else if(q==="gac"||q==="gbc")T[q.slice(0,2)].cash=Math.floor(+t.value||0);else if(q==="ga"||q==="gb"){const g=T[q];if(t.value==="card")g.cd=t.checked?1:0;else{const i=+t.value;g.pr=t.checked?[...g.pr,i]:g.pr.filter(j=>j!==i)}}});
document.addEventListener("submit",e=>{e.preventDefault();if(e.target.id==="join")joinRoom($("#code").value);else if(e.target.id==="say"){const i=$("#msg"),x=i.value.trim();i.value="";if(!x)return;if(mode==="host")say_(seats[0].name,x);else net.send({t:"chat",cid,x})}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$('#dlg [data-u="close"]'))close_();if((e.key==="Enter"||e.key===" ")&&e.target.dataset&&e.target.dataset.i){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
$("#hits").innerHTML=S.map((q,i)=>{if(!ownable(i))return"";const b=box(i);return`<rect class="hit" data-i="${i}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" tabindex="0" role="button" aria-label="${q.n} title deed"/>`}).join("");
$("#board .art").src=A.art;$("#dice").innerHTML=dieHTML()+dieHTML();$('[data-u="speed"]').textContent="Speed: "+(speed?"normal":"fast");{const q=seat(),h=load(KH),u=cleanCode(location.hash.slice(1));if(q&&q.host&&h&&h.code===q.code)hostRoom(h);else if(q&&!q.host&&(!u||u===q.code))joinRoom(q.code,q.cid);else home()}
