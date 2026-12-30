// Checks the plain-http stand-ins against the real thing. Run: node test/crypt.js
const fs=require("fs"),path=require("path"),assert=require("assert"),real=globalThis.crypto.subtle,enc=new TextEncoder();
const soft=new Function(fs.readFileSync(path.join(__dirname,"../src/crypt.js"),"utf8")+";return softSubtle")();
const same=(a,b,m)=>assert.deepStrictEqual(Buffer.from(a),Buffer.from(b),m),rnd=n=>globalThis.crypto.getRandomValues(new Uint8Array(n));
(async()=>{for(let n=0;n<200;n++){const m=rnd(n);same(await soft.digest("SHA-256",m),await real.digest("SHA-256",m),"sha "+n)}
 const alg={name:"PBKDF2",hash:"SHA-256",salt:enc.encode("board-game-room-v1"),iterations:250000},raw=enc.encode("ABCD2345");
 const t=Date.now(),a=await soft.deriveBits(alg,await soft.importKey("raw",raw,"PBKDF2"),384),ms=Date.now()-t;same(a,await real.deriveBits(alg,await real.importKey("raw",raw,"PBKDF2",false,["deriveBits"]),384),"pbkdf2");
 for(let n=0;n<300;n++){const k=rnd(32),iv=rnd(12),m=rnd(n<100?n:n*97),g={name:"AES-GCM",iv},rk=await real.importKey("raw",k,"AES-GCM",false,["encrypt","decrypt"]),sk=await soft.importKey("raw",k,"AES-GCM"),c=await soft.encrypt(g,sk,m);
  same(c,await real.encrypt(g,rk,m),"encrypt "+n);same(await soft.decrypt(g,sk,new Uint8Array(c)),m,"decrypt "+n);const bad=new Uint8Array(c);bad[n%bad.length]^=1;await assert.rejects(soft.decrypt(g,sk,bad))}
 console.log("Encryption stand-ins match. Room key took "+ms+" ms.")})().catch(e=>{console.error(e);process.exit(1)});
