/* Rules engine: no screen code in here, so it can be tested on its own. Needs S (spaces), R (regions), f (₹ format) from data11.js */
const START=0,JAIL=24,GOJAIL=38,SALARY=2000,BAIL=1000,CASH0=15000,HOUSES=44,HOTELS=16;
const TRANSPORT=["Bus Service","River Ferry","Railways","Airline"],UTIL=["Water Supply","Electricity"];
const at=n=>S.findIndex(q=>q.n===n);
const TR=TRANSPORT.map(at),UT=UTIL.map(at),GROUP={};
S.forEach((q,i)=>{if(q.t==="city")(GROUP[q.r]=GROUP[q.r]||[]).push(i)});
const mates=i=>S[i].t==="city"?GROUP[S[i].r]:TR.includes(i)?TR:UT.includes(i)?UT:null;
const ownable=i=>!!mates(i);
const RATE=[.10,.40,1,2,2.6,3.2],TRENT=[300,600,1200,2400];
const houseCost=i=>S[i].p*.5,mortVal=i=>S[i].p*.5,liftCost=i=>Math.ceil(S[i].p*.055)*10;
const DECK={
Chance:[
 {t:"Advance to START and collect ₹2,000.",go:START},
 {t:"Business meeting in Mumbai. Advance to Mumbai.",go:at("Mumbai")},
 {t:"Trade fair in Kolkata. Advance to Kolkata. If you pass START, collect ₹2,000.",go:at("Kolkata")},
 {t:"Weekend in Udaipur. Advance to Udaipur. If you pass START, collect ₹2,000.",go:at("Udaipur")},
 {t:"Catch the express. Advance to Railways. If you pass START, collect ₹2,000.",go:at("Railways")},
 {t:"Advance to the next transport space. If it is owned, pay the owner double rent.",near:"T"},
 {t:"Advance to the next transport space. If it is owned, pay the owner double rent.",near:"T"},
 {t:"Advance to the next utility. If it is owned, pay the owner 100 times your dice total.",near:"U"},
 {t:"Go back three spaces.",back:3},
 {t:"Go to Jail. Move straight there. Do not pass START.",jail:1},
 {t:"Get out of Jail free. Keep this card until you use or trade it.",free:1},
 {t:"Repairs are due on all your buildings. Pay ₹250 for each house and ₹1,000 for each hotel.",rep:[250,1000]},
 {t:"Caught speeding on the highway. Pay ₹150.",cash:-150},
 {t:"Your shares pay a dividend. Collect ₹500.",cash:500},
 {t:"You host the traders' dinner. Pay each player ₹200.",each:-200},
 {t:"Your fixed deposit matures. Collect ₹1,500.",cash:1500}],
Treasury:[
 {t:"Advance to START and collect ₹2,000.",go:START},
 {t:"Bank error in your favour. Collect ₹2,000.",cash:2000},
 {t:"Doctor's fee. Pay ₹500.",cash:-500},
 {t:"You sell some gold. Collect ₹500.",cash:500},
 {t:"Get out of Jail free. Keep this card until you use or trade it.",free:1},
 {t:"Go to Jail. Move straight there. Do not pass START.",jail:1},
 {t:"Festival bonus. Collect ₹1,000.",cash:1000},
 {t:"Income tax refund. Collect ₹200.",cash:200},
 {t:"It is your birthday. Collect ₹100 from each player.",each:100},
 {t:"Your insurance policy matures. Collect ₹1,000.",cash:1000},
 {t:"Hospital bill. Pay ₹1,000.",cash:-1000},
 {t:"School fees. Pay ₹500.",cash:-500},
 {t:"Consultation fee. Collect ₹250.",cash:250},
 {t:"Road repairs outside your properties. Pay ₹400 for each house and ₹1,150 for each hotel.",rep:[400,1150]},
 {t:"Second prize in the kite festival. Collect ₹100.",cash:100},
 {t:"You inherit some money. Collect ₹1,000.",cash:1000}]};
let RND=Math.random;const rint=n=>Math.floor(RND()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rint(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
let G=null;
function newGame(players,limit,level){
 G={v:1,p:players.map((q,i)=>({id:i,name:q.name,ai:!!q.ai,tok:q.tok,cash:CASH0+(level&&players.length>6?i*500:0),pos:0,jail:0,out:false,cards:[]})),own:{},turn:0,round:1,limit:limit||0,dice:[3,4],dbl:0,again:false,phase:"roll",
  debts:[],auc:null,aucQ:[],offer:null,card:null,trade:null,h:HOUSES,H:HOTELS,deck:{Chance:shuffle([...Array(16).keys()]),Treasury:shuffle([...Array(16).keys()])},log:[],n:0,cool:{},tried:false,win:null};
 say(`${G.p[0].name} rolls highest and starts.`);return G}
const cur=()=>G.p[G.turn],live=()=>G.p.filter(q=>!q.out),nm=i=>S[i].n;
function say(t){G.log.push(t);if(G.log.length>250)G.log.shift()}
const props=p=>Object.keys(G.own).map(Number).filter(i=>G.own[i].o===p).sort((a,b)=>a-b);
const count=(p,i)=>mates(i).filter(j=>G.own[j]&&G.own[j].o===p).length;
const fullSet=(p,i)=>count(p,i)===mates(i).length;
const built=i=>mates(i).some(j=>G.own[j]&&G.own[j].h>0);
function rent(i,mult){const o=G.own[i];if(!o||o.m)return 0;const d=G.dice[0]+G.dice[1];
 if(TR.includes(i))return TRENT[count(o.o,i)-1]*(mult==="T"?2:1);
 if(UT.includes(i))return d*(mult==="U"||count(o.o,i)===2?100:40);
 const p=S[i].p;return Math.round(o.h?p*RATE[o.h]:p*.1*(fullSet(o.o,i)?2:1))}
const owe=(p,amt,to,why)=>{if(amt>0)G.debts.push({p,amt:Math.round(amt),to,why})};
function pass(p){p.cash+=SALARY;say(`${p.name} passes START and collects ${f(SALARY)}.`)}
function moveTo(p,i,collect=true){if(collect&&i<=p.pos&&i!==p.pos||collect&&i===START)pass(p);p.pos=i}
function toJail(p){p.pos=JAIL;p.jail=1;G.again=false;G.dbl=0;say(`${p.name} goes to Jail.`)}
function land(mult){const p=cur(),i=p.pos,q=S[i];
 if(i===GOJAIL)return toJail(p);
 if(q.t==="tax"){say(`${p.name} pays ${q.n}, ${f(q.p)}.`);return owe(p.id,q.p,null,q.n)}
 if(q.t==="kis"){const c=G.deck[q.n].shift();G.card={d:q.n,c};return}
 if(ownable(i)){const o=G.own[i];
  if(!o){G.offer=i;return}
  if(o.o!==p.id){if(o.m)return say(`${nm(i)} is mortgaged, so no rent is due.`);
   const r=rent(i,mult);say(`${p.name} owes ${G.p[o.o].name} ${f(r)} rent for ${nm(i)}.`);owe(p.id,r,o.o,"rent for "+nm(i))}}}
function doCard(){const {d,c}=G.card,k=DECK[d][c],p=cur();G.card=null;if(!k.free)G.deck[d].push(c);
 say(`${p.name} draws ${d}: ${k.t}`);
 if(k.go!=null){moveTo(p,k.go);land()}
 else if(k.near){const L=k.near==="T"?TR:UT;const t=L.find(i=>i>p.pos);moveTo(p,t==null?L[0]:t);land(k.near)}
 else if(k.back){p.pos=(p.pos+48-k.back)%48;land()}
 else if(k.jail)toJail(p);
 else if(k.free)p.cards.push([d,c]);
 else if(k.cash>0)p.cash+=k.cash;
 else if(k.cash<0)owe(p.id,-k.cash,null,d+" card");
 else if(k.rep){let a=0;props(p.id).forEach(i=>{const h=G.own[i].h;a+=h===5?k.rep[1]:h*k.rep[0]});owe(p.id,a,null,"repairs")}
 else if(k.each)live().forEach(o=>{if(o!==p)k.each>0?owe(o.id,k.each,p.id,p.name+"'s birthday"):owe(p.id,-k.each,o.id,"the traders' dinner")})}
function settle(){ // works out what must happen next
 for(;;){
  if(G.win!=null){G.phase="over";return}
  if(G.card){G.phase="card";return}
  if(G.debts.length){const d=G.debts[0],p=G.p[d.p];
   if(p.out||(d.to!=null&&G.p[d.to].out&&(d.to=null,0))){G.debts.shift();continue}
   if(p.cash>=d.amt){p.cash-=d.amt;if(d.to!=null)G.p[d.to].cash+=d.amt;G.debts.shift();continue}
   G.phase="debt";return}
  if(G.auc){G.phase="auction";return}
  if(G.aucQ.length){const i=G.aucQ.shift(),L=[];for(let k=0;k<G.p.length;k++){const q=G.p[(G.turn+k)%G.p.length];if(!q.out)L.push(q.id)}G.auc={i,bid:0,by:null,act:L,k:0};say(`${nm(i)} goes to auction.`);continue}
  if(G.offer!=null){G.phase="buy";return}
  if(cur().out){nextTurn();continue}
  G.phase=G.again?"roll":"end";return}}
function nextTurn(){G.dbl=0;G.again=false;G.tried=false;let k=G.turn;
 do{k=(k+1)%G.p.length;if(k===0){G.round++;if(G.limit&&G.round>G.limit){return finish()}}}while(G.p[k].out);
 G.turn=k;G.again=true;G.phase="roll"}
function worth(p){return G.p[p].cash+props(p).reduce((a,i)=>a+(G.own[i].m?mortVal(i):S[i].p)+G.own[i].h*(S[i].t==="city"?houseCost(i):0),0)}
function finish(){const L=live().sort((a,b)=>worth(b.id)-worth(a.id));G.win=L[0].id;G.phase="over";say(`${L[0].name} wins!`)}
function canBuild(p,i){const o=G.own[i];if(!o||o.o!==p||S[i].t!=="city"||!fullSet(p,i)||o.h>=5)return false;const M=mates(i);
 return !M.some(j=>G.own[j].m)&&o.h===Math.min(...M.map(j=>G.own[j].h))&&(o.h===4?G.H>0:G.h>0)&&G.p[p].cash>=houseCost(i)}
function canSell(p,i){const o=G.own[i];return !!o&&o.o===p&&o.h>0&&o.h===Math.max(...mates(i).map(j=>G.own[j]?G.own[j].h:0))}
const canMort=(p,i)=>{const o=G.own[i];return !!o&&o.o===p&&!o.m&&!(S[i].t==="city"&&built(i))};
const canLift=(p,i)=>{const o=G.own[i];return !!o&&o.o===p&&o.m&&G.p[p].cash>=liftCost(i)};
function sellOne(i){const o=G.own[i],p=G.p[o.o];
 if(o.h===5){if(G.h>=4){o.h=4;G.H++;G.h-=4;p.cash+=houseCost(i)/2}
  else{ // not enough houses to break a hotel into: the whole group comes down
   mates(i).forEach(j=>{const x=G.own[j];p.cash+=x.h*houseCost(j)/2;x.h===5?G.H++:G.h+=x.h;x.h=0});return}}
 else{o.h--;G.h++;p.cash+=houseCost(i)/2}}
function bankrupt(pid){const p=G.p[pid],to=G.debts[0].to,c=to==null?null:G.p[to];
 props(pid).forEach(i=>{const o=G.own[i];if(o.h){p.cash+=o.h*houseCost(i)/2;o.h===5?G.H++:G.h+=o.h;o.h=0}});
 say(`${p.name} is bankrupt.`+(c?` Everything goes to ${c.name}.`:" The bank auctions the properties."));
 const L=props(pid);
 if(c){c.cash+=p.cash;c.cards.push(...p.cards);L.forEach(i=>{G.own[i].o=to})}
 else{p.cards.forEach(([d,k])=>G.deck[d].push(k));L.forEach(i=>delete G.own[i])}
 p.cash=0;p.cards=[];p.out=true;p.outAt=G.n;p.outRound=G.round;p.jail=0;G.debts=G.debts.filter(d=>d.p!==pid);if(G.turn===pid){G.offer=null;G.again=false}
 if(live().length===1){G.win=live()[0].id;G.phase="over";G.debts=[];say(`${live()[0].name} wins!`);return}
 if(c)L.forEach(i=>{if(G.own[i].m)owe(to,Math.ceil(mortVal(i)*.01)*10,null,"mortgage interest on "+nm(i))});else G.aucQ.push(...L)}
/* trades: {a,b,ga:{cash,pr,cd},gb:{cash,pr,cd}}  a gives ga, b gives gb */
const interest=L=>L.reduce((s,i)=>s+(G.own[i].m?Math.ceil(mortVal(i)*.01)*10:0),0);
function tradeBad(t){const A=G.p[t.a],B=G.p[t.b];if(!A||!B||A.out||B.out||t.a===t.b)return "Choose another player.";
 for(const[P,g]of[[A,t.ga],[B,t.gb]]){if(!(g.cash>=0)||g.cash%10)return "Use whole amounts in tens.";if(g.cash>P.cash)return `${P.name} does not have that much cash.`;
  if(g.cd>P.cards.length)return "Card not available.";
  for(const i of g.pr){if(!G.own[i]||G.own[i].o!==P.id)return "Property not available.";if(S[i].t==="city"&&built(i))return `Sell the buildings in ${nm(i)}'s group first.`}}
 const n=g=>g.cash+g.pr.length+g.cd;if(!n(t.ga)&&!n(t.gb))return "Add something to the trade.";
 if(A.cash-t.ga.cash+t.gb.cash<interest(t.gb.pr)||B.cash-t.gb.cash+t.ga.cash<interest(t.ga.pr))return "Not enough cash for the 10% interest on the mortgaged property.";
 return ""}
function doTrade(t){const A=G.p[t.a],B=G.p[t.b],ia=interest(t.gb.pr),ib=interest(t.ga.pr);
 A.cash+=t.gb.cash-t.ga.cash-ia;B.cash+=t.ga.cash-t.gb.cash-ib;t.ga.pr.forEach(i=>G.own[i].o=t.b);t.gb.pr.forEach(i=>G.own[i].o=t.a);
 B.cards.push(...A.cards.splice(0,t.ga.cd));const back=B.cards.splice(0,t.gb.cd);A.cards.push(...back);
 const d=g=>[...g.pr.map(nm),...(g.cash?[f(g.cash)]:[]),...(g.cd?["Get out of Jail card"]:[])].join(", ")||"nothing";
 say(`Trade: ${A.name} gives ${d(t.ga)}; ${B.name} gives ${d(t.gb)}.`)}
const actor=()=>G.trade?G.trade.b:G.phase==="debt"?G.debts[0].p:G.phase==="auction"?G.auc.act[G.auc.k]:G.turn;
const canManage=p=>!G.trade&&(["roll","end","buy"].includes(G.phase)&&p===G.turn||G.phase==="debt"&&p===G.debts[0].p);
function act(a,x){ // returns false when the move is not allowed
 const p=cur(),who=actor();G.n++;
 if(G.trade&&a!=="yes"&&a!=="no")return false;
 switch(a){
 case"roll":{if(G.phase!=="roll")return false;const d=G.dice=x||[1+rint(6),1+rint(6)],dbl=d[0]===d[1],s=d[0]+d[1];G.again=false;
  if(p.jail){if(dbl){p.jail=0;say(`${p.name} rolls a double ${d[0]} and leaves Jail.`)}
   else if(p.jail<3){p.jail++;say(`${p.name} rolls ${s}, no double, and stays in Jail.`);break}
   else{p.jail=0;say(`${p.name} rolls ${s}, pays ${f(BAIL)} and leaves Jail.`);owe(p.id,BAIL,null,"bail")}}
  else{if(dbl){if(++G.dbl===3){say(`${p.name} rolls a third double.`);toJail(p);break}G.again=true}say(`${p.name} rolls ${s}${dbl?", a double":""}.`)}
  const to=(p.pos+s)%48;if(to<p.pos)pass(p);p.pos=to;land();break}
 case"bail":if(G.phase!=="roll"||!p.jail||p.cash<BAIL)return false;p.cash-=BAIL;p.jail=0;say(`${p.name} pays ${f(BAIL)} to leave Jail.`);return true;
 case"free":{if(G.phase!=="roll"||!p.jail||!p.cards.length)return false;const[d,c]=p.cards.shift();G.deck[d].push(c);p.jail=0;say(`${p.name} uses a Get out of Jail card.`);return true}
 case"buy":{const i=G.offer;if(G.phase!=="buy"||p.cash<S[i].p)return false;p.cash-=S[i].p;G.own[i]={o:p.id,h:0,m:false};G.offer=null;say(`${p.name} buys ${nm(i)} for ${f(S[i].p)}.`);break}
 case"decline":if(G.phase!=="buy")return false;G.aucQ.push(G.offer);G.offer=null;break;
 case"card":if(G.phase!=="card")return false;doCard();break;
 case"bid":{const A=G.auc;if(G.phase!=="auction"||!(x>A.bid)||x%10||x>G.p[who].cash)return false;A.bid=x;A.by=who;if(A.act.length>1)A.k=(A.k+1)%A.act.length;endAuc();break}
 case"drop":{const A=G.auc;if(G.phase!=="auction")return false;A.act.splice(A.k,1);if(A.k>=A.act.length)A.k=0;endAuc();break}
 case"build":if(!canManage(who)||!canBuild(who,x))return false;{const o=G.own[x];G.p[who].cash-=houseCost(x);if(o.h===4){G.H--;G.h+=4}else G.h--;o.h++;say(`${G.p[who].name} builds ${o.h===5?"a hotel":"a house"} in ${nm(x)}.`)}return true;
 case"sell":if(!canManage(who)||!canSell(who,x))return false;sellOne(x);say(`${G.p[who].name} sells a building in ${nm(x)}.`);if(G.phase!=="debt")return true;break;
 case"mort":if(!canManage(who)||!canMort(who,x))return false;G.own[x].m=true;G.p[who].cash+=mortVal(x);say(`${G.p[who].name} mortgages ${nm(x)} for ${f(mortVal(x))}.`);if(G.phase!=="debt")return true;break;
 case"lift":if(!canManage(who)||!canLift(who,x))return false;G.own[x].m=false;G.p[who].cash-=liftCost(x);say(`${G.p[who].name} lifts the mortgage on ${nm(x)}.`);return true;
 case"broke":if(G.phase!=="debt")return false;bankrupt(who);break;
 case"offer":if(!canManage(x.a)||tradeBad(x))return false;
  if(G.p[x.b].ai){if(!aiLikes(x.b,x)){say(`${G.p[x.b].name} turns down ${G.p[x.a].name}'s offer.`);return "no"}doTrade(x);if(G.phase!=="debt")return "yes";settle();return "yes"}
  G.trade=x;return true;
 case"yes":{if(!G.trade)return false;const t=G.trade;G.trade=null;if(tradeBad(t))return true;doTrade(t);if(G.phase!=="debt")return true;break}
 case"no":if(!G.trade)return false;say(`${G.p[G.trade.b].name} turns down ${G.p[G.trade.a].name}'s offer.`);G.trade=null;return true;
 case"end":if(G.phase!=="end")return false;nextTurn();if(G.win!=null)return true;return true;
 default:return false}
 settle();return true}
function endAuc(){const A=G.auc;if(A.act.length===0||(A.act.length===1&&A.by===A.act[0])){if(A.by==null)say(`No one bids. ${nm(A.i)} stays with the bank.`);
 else{G.p[A.by].cash-=A.bid;G.own[A.i]={o:A.by,h:0,m:false};say(`${G.p[A.by].name} wins ${nm(A.i)} for ${f(A.bid)}.`)}G.auc=null}}
/* ---------- computer players ---------- */
function est(p,own){let v=0;const seen=new Set();for(const k in own){const i=+k;if(own[k].o!==p)continue;const M=mates(i),n=M.filter(j=>own[j]&&own[j].o===p).length;
 let m=S[i].t==="city"?[1,1.3,2.3][n-1]:TR.includes(i)?[.95,1.1,1.3,1.6][n-1]:[.8,1.15][n-1];v+=S[i].p*m-(own[k].m?S[i].p*.52:0)}return v}
const sets=(p,own)=>Object.values(GROUP).filter(M=>M.every(j=>own[j]&&own[j].o===p)).length;
function swapped(t){const o={...G.own};t.ga.pr.forEach(i=>o[i]={...o[i],o:t.b});t.gb.pr.forEach(i=>o[i]={...o[i],o:t.a});return o}
function gain(p,t){const o=swapped(t),me=t.a===p,oth=me?t.b:t.a,g=me?t.ga:t.gb,r=me?t.gb:t.ga;
 let v=est(p,o)-est(p,G.own)+r.cash-g.cash+(r.cd-g.cd)*600-interest(r.pr);
 const mine=sets(p,o)-sets(p,G.own),theirs=sets(oth,o)-sets(oth,G.own);if(theirs>0&&mine<=0)v-=.35*(est(oth,o)-est(oth,G.own));return v}
const aiLikes=(p,t)=>gain(p,t)>=150&&G.p[p].cash+(t.a===p?t.gb.cash-t.ga.cash:t.ga.cash-t.gb.cash)>=300;
function aiOffer(p){const me=G.p[p];let best=null,bg=250;const mine=props(p).filter(i=>!(S[i].t==="city"&&built(i)));
 for(const L of [...Object.values(GROUP),TR]){const n=L.filter(j=>G.own[j]&&G.own[j].o===p).length;if(!n)continue;
  for(const w of L){const o=G.own[w];if(!o||o.o===p||(S[w].t==="city"&&built(w)))continue;
   for(const g of [null,...mine.filter(i=>!L.includes(i))]){const t={a:p,b:o.o,ga:{cash:0,pr:g==null?[]:[g],cd:0},gb:{cash:0,pr:[w],cd:0}};
    const need=Math.ceil((160-gain(t.b,t))/100)*100;if(need>0)t.ga.cash=need;else t.gb.cash=Math.min(Math.floor(-need/200)*100,Math.max(0,Math.floor((G.p[t.b].cash-600)/100)*100));
    if(me.cash-t.ga.cash<800||tradeBad(t))continue;const v=gain(p,t),key=[p,t.b,w,g].join();if(v>bg&&!(G.cool[key]>G.round)){bg=v;best=[t,key]}}}}
 if(best){G.cool[best[1]]=G.round+(G.p[best[0].b].ai?2:6);return best[0]}return null}
function danger(p){let m=800;for(const k in G.own){const o=G.own[k];if(o.o!==p&&!o.m)m=Math.max(m,rent(+k)*.45)}return Math.min(m,5000)}
function aiMove(){const w=actor(),p=G.p[w];
 if(G.trade)return[aiLikes(w,G.trade)?"yes":"no"];
 switch(G.phase){
 case"card":return["card"];
 case"debt":{const d=G.debts[0],P=props(w);const s=P.filter(i=>canSell(w,i)).sort((a,b)=>S[a].p-S[b].p),m=P.filter(i=>canMort(w,i)).sort((a,b)=>(fullSet(w,a)-fullSet(w,b))||S[a].p-S[b].p);
  if(m.length&&(!fullSet(w,m[0])||!s.length))return["mort",m[0]];if(s.length)return["sell",s[0]];if(m.length)return["mort",m[0]];return["broke"]}
 case"buy":{const i=G.offer,left=p.cash-S[i].p;return[left>=0&&(left>=600||count(w,i)===mates(i).length-1)?"buy":"decline"]}
 case"auction":{const A=G.auc,i=A.i,others=mates(i).filter(j=>G.own[j]).reduce((a,j)=>(a[G.own[j].o]=(a[G.own[j].o]||0)+1,a),{});let v=S[i].p*(.72+.1*((w*7+i*3)%5));
  if(count(w,i)===mates(i).length-1)v=S[i].p*1.9;else if(count(w,i))v*=1.15;if(Object.entries(others).some(([o,n])=>+o!==w&&n===mates(i).length-1))v=Math.max(v,S[i].p*1.25);
  const top=Math.min(v,p.cash-500),step=S[i].p>=4000?200:100,b=A.bid?A.bid+step:Math.max(100,Math.round(S[i].p*.4/100)*100);return A.by!==w&&b<=top?["bid",b]:["drop"]}
 case"roll":case"end":{
  if(G.phase==="roll"&&p.jail){const left=36-Object.keys(G.own).length;if(p.cards.length&&left>6)return["free"];if(left>6&&p.cash>4000)return["bail"]}
  if(!G.tried){G.tried=true;const t=aiOffer(w);if(t)return["offer",t]}
  const res=danger(w),P=props(w);
  const b=P.filter(i=>canBuild(w,i)&&p.cash-houseCost(i)>=res).sort((a,c)=>(G.own[a].h<3)-(G.own[c].h<3)?((G.own[c].h<3)-(G.own[a].h<3)):S[c].p-S[a].p);if(b.length)return["build",b[0]];
  const l=P.filter(i=>canLift(w,i)&&p.cash-liftCost(i)>=res*(fullSet(w,i)?.7:1.6)).sort((a,c)=>fullSet(w,c)-fullSet(w,a)||S[c].p-S[a].p);if(l.length)return["lift",l[0]];
  return[G.phase]}}}
