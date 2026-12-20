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
 const {appImage}=await import('/src/data/appIcons.ts');
 const {pitchFlags}=await import('/src/data/pitchFlags.ts');
 const {lineups}=await import('/src/data/startingXI.ts');
 const {get100CategoryQuestions}=await import('/src/data/hundredQuestionsBank.ts');
 const {hasVisualPrompt}=await import('/src/components/VisualPrompt.tsx');
 const {photoIndex}=await import('/src/data/quizExpansion.ts');
 const thumbs=document.createElement('div'); document.body.replaceChildren(thumbs);
 thumbs.style.cssText="display:grid;grid-template-columns:repeat(10,70px);gap:3px;background:white;direction:ltr";
 async function decode(src,id,show=false){
   const img=new Image();img.src=src;
   try{await img.decode()}catch{throw Error('Missing image '+id)}
   if(show){img.style.cssText='width:70px;height:70px;object-fit:contain';thumbs.append(img)}
 }
 for(let i=0;i<50;i++)await decode(appImage(i),i,true);
 for(const [k,src] of Object.entries(pitchFlags))await decode('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src),k);
 for(const x of lineups)if(x.flags.length!==11||x.flags.some(id=>!pitchFlags[id])||[...x.shape].reduce((a,v)=>a+Number(v),0)!==10)throw Error(x.club);
 let local=0,remote=0;
 for(const id of ['plus-apps','plus-academy','plus-formation','gen-products']){
  const qs=get100CategoryQuestions(id,id==='gen-products'?'منتجات':'');
  if(qs.length!==(id==='gen-products'?100:50))throw Error(id);
  for(const q of qs){
   if(!hasVisualPrompt(id,q))throw Error(q.id);
   if(id==='plus-academy'&&!photoIndex.has(q.id))throw Error(q.id);
   if(id==='gen-products')for(const u of [q.imageUrl,q.answerImageUrl]){
    if(!u||u.includes('products_thumb'))throw Error(q.id);
    if(u.startsWith('https://')){remote++;continue}
    await decode(u,q.id);local++;
   }
  }
 }
 return {local,remote};
});
console.log(result);
await p.screenshot({path:'/tmp/app-grid.png'});
}finally{await browser.close();await server.close()}
