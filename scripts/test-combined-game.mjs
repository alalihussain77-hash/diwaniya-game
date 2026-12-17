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
await p.getByTitle('الوضع الداكن').click()
await p.reload()
await p.getByTitle('الوضع الفاتح').click()
await go('الفئات')
await p.locator('.dw-like').first().click()
await p.keyboard.press('Escape')
await go('المفضلة')
assert.equal(await p.locator('.dw-tile').count(),1)
await p.keyboard.press('Escape')
await go('أنشئ لعبة')
await p.getByPlaceholder('اسم الفريق الأول').fill('الكويت')
await p.getByPlaceholder('اسم الفريق الثاني').fill('العربي')
await go('التالي')
assert.equal(await p.locator('[data-mode]').count(),3)
await go('تحدّي العشرة')
await p.locator('.category-select').first().waitFor()
assert.equal(await p.locator('input').count(),0)
await go('رجوع لاختيار اللعبة')
await go('أسئلة وأجوبة')
await p.getByTitle('الرجوع للخطوة السابقة').click()
await go('العب الاثنين')
await p.locator('.dw-choice').first().click()
await p.getByTitle('الوضع الداكن').click()
await p.getByTitle('الوضع الفاتح').click()
assert.equal(await p.locator('.dw-choice[aria-pressed=true]').count(),1)
await go('اختيار عشوائي 🎲')
await go('يلا للفئات الخاصة (4/4)')
await go('اختيار عشوائي 🎲')
await go('شغّل التحدي والأسئلة (4/4)!')
await go('فهمت، يلا نبدأ الشوط الأول! 🔥')
await p.getByTitle('إضافة 100 نقطة').first().click()
await p.waitForFunction(()=>JSON.parse(localStorage.diwaniya_active_game_session).team1.score===100)
assert.equal((await saved()).mode,'both')
console.log('mode selection, drafts, general board OK')
// Simulate completed boards via the same snapshot used after a refresh.
async function finish(phase){
 await p.evaluate(phase=>{
 const s=JSON.parse(localStorage.diwaniya_active_game_session)
 for(const c of s.categories)if(c.type===phase&&c.selectedByTeamId)for(const q of c.questions)q.isAnswered=true
 localStorage.diwaniya_active_game_session=JSON.stringify(s)
 },phase)
 await p.reload()
}
await finish('general')
await go('يلا نبدأ الشوط الثاني! 🚀')
await p.waitForFunction(()=>JSON.parse(localStorage.diwaniya_active_game_session).gamePhase==='specific')
await finish('specific')
await p.locator('.category-select').first().waitFor()
console.log('automatic general -> specific -> ten OK')
for(let i=0;i<6;i++)await p.locator('.category-select').nth(i).click()
const req=p.waitForRequest(r=>r.url().includes('/api/referee')&&r.postDataJSON().action==='create')
await go('عرض باركود الحكم')
const q=(await req).postDataJSON()
assert.deepEqual(q.openingScores,[100,0])
assert.deepEqual(q.names,['الكويت','العربي'])
await p.locator('img').first().waitFor()
const ss=await p.evaluate(()=>JSON.parse(localStorage['ten:host:'+JSON.parse(localStorage.diwaniya_active_game_session).matchId]))
await p.reload()
await p.locator('.ref-scan').waitFor()
const j=await open(390,844)
j.on('dialog',d=>d.accept())
await j.goto(origin+'/?hakam=1#hakam=1&room='+ss.room+'&invite='+ss.invite)
await go('ابدأ اللعبة')
await j.locator('.ref-cards').waitFor()
assert.equal(await j.locator('.score strong').first().innerText(),'100')
await j.locator('.ref-cards button').first().click()
await j.locator('.ref-cards button small').waitFor()
for(let i=0;i<6;i++){
 const t=await j.locator('h1').innerText()
 await j.locator('footer .gold').click()
 await j.waitForFunction(t=>document.querySelector('h1')?.innerText!==t,t)
}
await p.locator('.match-result').waitFor()
assert.deepEqual(await p.locator('.final-team strong').allTextContents(),['200','0'])
assert.equal(await p.evaluate(()=>localStorage.diwaniya_games_balance_local_guest),'4')
await p.reload()
await p.locator('.match-result').waitFor()
assert.equal(await p.evaluate(()=>localStorage.diwaniya_games_balance_local_guest),'4')
await go('لعبة جديدة')
await p.getByPlaceholder('اسم الفريق الأول').waitFor()
console.log('PASS final result and reset')
}finally{await b.close();server.close();await vite.close()}
