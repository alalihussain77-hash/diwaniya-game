import {createServer as viteServer} from "vite";
const vite=await viteServer({server:{middlewareMode:true,hmr:false}});
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {build} from 'esbuild';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const source=readFileSync('api/referee.ts','utf8').replace(/^import .*@vercel\/blob.*$/m,`
const records=new Map();
class BlobPreconditionFailedError extends Error{}
async function get(path){const row=records.get(path);return row && {stream:row.data,blob:row}}
async function put(path,data,options){if(records.get(path)?.etag!==options.ifMatch)throw new BlobPreconditionFailedError();records.set(path,{etag:crypto.randomUUID(),data})}
`);
const output=await build({bundle:true,stdin:{contents:source,loader:'ts',resolveDir:process.cwd()+'/api'},platform:'node',format:'esm',write:false});
const {default:handler}=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].contents).toString('base64'));
const server=createServer(async(req,res)=>{
 if(req.url==='/api/referee'){let data='';for await(const part of req)data+=part;req.body=JSON.parse(data);return handler(req,res)}
 return vite.middlewares(req,res);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{
 const open=async(width,height)=>{const ctx=await b.newContext({viewport:{width,height},hasTouch:true,isMobile:true});const p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',console.error);await p.route('https://fonts.**',r=>r.abort());return p};
const p=await open(1300,850)
p.setDefaultTimeout(16000)
p.on('dialog',d=>d.accept())
const go=async t=>p.getByText(t,{exact:true}).first().click()
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('diwaniya_active_game_session')))
await p.goto(origin+'/')
const badge=p.getByTitle('تفعيل وتعبئة رصيد الألعاب')
for(let i=1;i<=10;i++){
 await go('أنشئ لعبة')
 await badge.click()
 await go('رمز '+i)
 await go('تفعيل الكود 🎮')
 await p.getByText(/تم تفعيل الكود.*بنجاح/).waitFor()
 assert.ok((await badge.innerText()).includes(String(5+i*10)))
 await p.reload()
}
await go('أنشئ لعبة')
await badge.click()
assert.equal(await p.getByText('تم التفعيل ✓',{exact:true}).count(),10)
assert.ok((await badge.innerText()).includes('105'))
console.log('PASS 10 redemptions, reload and used flags')
}finally{await b.close();server.close();await vite.close()}
