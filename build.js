// Joins everything in src/ into one page: public/index.html. Run: node build.js
const fs=require("fs"),path=require("path"),src=p=>fs.readFileSync(path.join(__dirname,"src",p),"utf8");
const A={};for(const n of fs.readdirSync(path.join(__dirname,"src/assets")).sort())A[path.parse(n).name]="data:image/webp;base64,"+fs.readFileSync(path.join(__dirname,"src/assets",n)).toString("base64");
const {back_c,back_t,...art}=A,js="const A="+JSON.stringify(art)+";\n"+["data.js","engine.js","crypt.js","net.js","board.js","play.js"].map(src).join("\n");
let page=src("page.html");for(const[k,v]of[["%CSS%",src("ui.css")],["%BC%",back_c],["%BT%",back_t],["%JS%",js]])page=page.split(k).join(v);
fs.mkdirSync(path.join(__dirname,"public"),{recursive:true});fs.writeFileSync(path.join(__dirname,"public/index.html"),page);console.log("public/index.html",Math.round(page.length/1024)+" KB");
