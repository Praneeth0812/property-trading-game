const fs=require('fs');const src=fs.readFileSync(__dirname+'/../src/data.js','utf8')+fs.readFileSync(__dirname+'/../src/engine.js','utf8');
new Function('require',src+`
const seed=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const as=(c,m)=>{if(!c){console.log("FAIL",m,JSON.stringify({...G,log:G.log.slice(-8)}).slice(0,1500));process.exit(1)}};
function check(){let h=0,H=0;for(const k in G.own){const o=G.own[k];as(!G.p[o.o].out,'dead owner');if(o.h===5)H++;else h+=o.h;as(o.h<=5&&o.h>=0,'h');if(o.h){const M=mates(+k);as(M.every(j=>G.own[j]&&G.own[j].o===o.o&&!G.own[j].m),'set');const a=M.map(j=>G.own[j].h);as(Math.max(...a)-Math.min(...a)<=1,'even')}}
 as(h+G.h===HOUSES&&H+G.H===HOTELS,'bank buildings');as(G.p.every(p=>p.cash>=0&&Number.isInteger(p.cash)&&p.cash%5===0),'cash '+G.p.map(p=>p.cash));
 let c=G.deck.Chance.length+G.deck.Treasury.length+G.p.reduce((a,p)=>a+p.cards.length,0)+(G.card?1:0);as(c===32,'cards '+c);as(G.p.every(p=>p.pos>=0&&p.pos<48),'pos')}
as(Object.values(GROUP).every(g=>g.length===3)&&TR.length===4&&!TR.includes(-1)&&!UT.includes(-1),'map');
DECK.Chance.concat(DECK.Treasury).forEach(c=>as(c.go==null||c.go>=0,'go'));as(DECK.Chance.length===16&&DECK.Treasury.length===16,'16');
let acts=0;
for(const n of [2,4,6,10]){let R=[],un=0,win=Array(n).fill(0),tr=0,st=0,T=[];const N=60;
 for(let g=0;g<N;g++){RND=seed(g*97+n);newGame(Array.from({length:n},(_,i)=>({name:'P'+i,ai:1,tok:i})),0);let k=0,t=0,s0=0;
  while(G.win==null&&G.round<=400){const m=aiMove(),L=G.log.length;const r=act(...m);as(r,'illegal '+JSON.stringify(m));if(m[0]==='offer'&&r==='yes')tr++;if(m[0]==='roll')t++;check();acts++;as(++k<200000,'loop')}
  if(G.win==null)un++;else{win[G.win]++;R.push(G.round);T.push(t)}}
 R.sort((a,b)=>a-b);T.sort((a,b)=>a-b);console.log(n+' players: finished',R.length+'/'+N,'rounds median',R[R.length>>1],'90%',R[Math.floor(R.length*.9)],'rolls median',T[T.length>>1],'trades/game',(tr/N).toFixed(1),'wins by seat',win.join(' '))}
console.log('actions checked',acts);
// specific rules
const g2=()=>{RND=seed(1);newGame([{name:'A',tok:0},{name:'B',tok:1},{name:'C',tok:2}],0)};
g2();act('roll',[1,1]);as(G.phase==='buy'&&G.offer===2,'land gangtok');act('buy');as(G.p[0].cash===13800&&G.phase==='roll','double rolls again');act('roll',[2,2]);as(G.p[0].pos===6,'six');act('decline');as(G.phase==='auction','auction');act('bid',100);act('bid',200);act('drop');act('drop');as(G.own[6].o===1&&G.p[1].cash===14800,'auction won');act('roll',[3,3]);as(G.p[0].jail===1&&G.p[0].pos===24&&G.phase==='end','3 doubles jail');act('end');
act('roll',[1,2]);act('card');G.turn=1;
g2();[1,2,4].forEach(i=>G.own[i]={o:0,h:0,m:false});as(rent(1)===200,'double rent set');as(act('build',1)&&!act('build',1),'even build');as(rent(1)===400,'1 house');as(!act('mort',2),'no mortgage while built');as(tradeBad({a:0,b:1,ga:{cash:0,pr:[2],cd:0},gb:{cash:0,pr:[],cd:0}})!=='','no trade built');
g2();TR.forEach(i=>G.own[i]={o:1,h:0,m:false});as(rent(5)===2400&&rent(5,'T')===4800,'transport');UT.forEach(i=>G.own[i]={o:1,h:0,m:false});G.dice=[3,4];as(rent(22)===700,'util');
g2();G.p[0].pos=24;G.p[0].jail=3;act('roll',[1,2]);as(G.p[0].jail===0&&G.p[0].cash===14000&&G.p[0].pos===27,'third miss pays');
g2();G.own[1]={o:0,h:0,m:true};G.own[3+1]={o:1,h:0,m:false};G.p[0].cash=50;act('roll',[1,3]);as(G.phase==='debt','debt');act('broke');as(G.own[1].o===1&&G.p[0].out&&G.turn===1&&G.phase==='roll','bankrupt to player');
g2();G.p[0].pos=45;act('roll',[1,2]);as(G.p[0].pos===0&&G.p[0].cash===17000,'landing on START pays once');
g2();G.p[0].pos=36;act('roll',[1,1]);as(G.p[0].jail===1&&G.p[0].cash===15000&&!G.again,'go to jail');
g2();G.p[0].pos=5;G.deck.Treasury.unshift(8);act('roll',[1,1]);G.p[1].cash=40;act('card');as(G.phase==='debt'&&actor()===1,'other player owes');act('broke');as(G.p[1].out&&G.p[0].cash===15000+100+40&&G.phase==='roll','birthday');
console.log('rule checks passed')`)(require);
