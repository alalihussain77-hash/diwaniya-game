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
// Local fixtures exercise display logic without sending test traffic to third parties.
await p.route('https://www.youtube-nocookie.com/**',r=>r.fulfill({contentType:'text/html',body:'Video'}))
await p.goto(origin+'/')
await go('أنشئ لعبة')
await go('التالي')
await go('ركز')
const pick=async id=>p.locator('.dw-choice:has([data-cover="'+id+'"])').click()
for(const id of ['plus-color','plus-apps','plus-passport','plus-puzzle'])await pick(id)
await go('يلا للفئات الخاصة (4/4)')
for(const id of ['plus-stage-0','plus-friends','plus-kits'])await pick(id)
assert.equal(await p.locator('.dw-start').count(),0)
await pick('plus-formation')
for(const [width,height] of [[2048,1112],[844,390],[1300,850]]){
 await p.setViewportSize({width,height})
 await p.locator('.dw-tile').last().scrollIntoViewIfNeeded()
 const box=await p.locator('.dw-start button').boundingBox()
 assert.ok(box && height-box.y-box.height<50 && box.y+box.height<=height)
}
await pick('plus-formation')
assert.equal(await p.locator('.dw-start').count(),0)
await pick('plus-formation')
await go('ابدأ اللعب')
await go('فهمت، يلا نبدأ الشوط الأول! 🔥')
const ask=async id=>p.locator('[data-cover="'+id+'"]').locator('../..').getByRole('button').first().click()
await ask('plus-color')
const img=p.getByAltText('صورة السؤال',{exact:true})
await img.waitFor()
const masked=decodeURIComponent(await img.getAttribute("src"));assert.ok(masked.includes("#a1abb8"));await img.evaluate(el=>el.decode())
await go('كشف الإجابة الصحيحة')
const answer=p.getByAltText('صورة الإجابة',{exact:true})
await answer.waitFor()
assert.equal(await answer.evaluate(el=>getComputedStyle(el).filter).then(s=>s.includes('grayscale')),false)
const original=decodeURIComponent(await answer.getAttribute("src"));assert.ok(original!==masked && !original.includes("#a1abb8"));await answer.evaluate(el=>el.decode())
const state=await saved()
for(const c of state.categories.filter(c=>c.id.startsWith('plus-')||c.id==='gen-logos')){
 assert.equal(new Set(c.questions.map(q=>q.id)).size,6,c.id)
 assert.deepEqual(c.questions.map(q=>q.points),[200,200,400,400,600,600])
}
console.log('PASS categories and color reveal')
await p.evaluate(()=>{const s=JSON.parse(localStorage.diwaniya_active_game_session);for(const c of s.categories)if(c.type==='general'&&c.selectedByTeamId)for(const q of c.questions)q.isAnswered=true;localStorage.diwaniya_active_game_session=JSON.stringify(s)})
await p.reload()
await go('يلا نبدأ الشوط الثاني! 🚀')
await ask('plus-stage-0')
await p.locator('iframe[title="مقطع السؤال"]').waitFor()
assert.ok((await p.locator('a[href*="youtube.com/watch"]').getAttribute('href')).endsWith((await p.locator('iframe[title="مقطع السؤال"]').getAttribute('src')).split('/embed/')[1].split('?')[0]))
await go('كشف الإجابة الصحيحة')
assert.equal(await p.locator('iframe[title="مقطع السؤال"]').count(),0)
console.log('PASS clip links and player')
}finally{await b.close();server.close();await vite.close()}
