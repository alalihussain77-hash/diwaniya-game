import {createServer} from "vite";
import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false}});
await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{
const p=await browser.newPage({viewport:{width:844,height:390}});
await p.route('https://**/*',r=>r.abort());
await p.goto(server.resolvedUrls.local[0]);
const result=await p.evaluate(async()=>{
 const {brandArt}=await import('/src/data/brandMarks.ts');
 const {flagArt}=await import('/src/data/flagArt.ts');
 const {flagCodes}=await import('/src/data/quizExpansion.ts');
 const images=[];
 for(let i=0;i<50;i++){
   for(const src of [brandArt(i),flagArt(flagCodes[i],false),flagArt(flagCodes[i],true)]){
     const img=new Image();img.src=src;await img.decode();
     if(!img.naturalWidth)throw Error('Missing image '+i);
     images.push(img.src);
   }
 }
 return new Set(images).size;
});
assert.equal(result,150);
console.log('50 logos and 100 flag views decoded');
}finally{await browser.close();await server.close()}
