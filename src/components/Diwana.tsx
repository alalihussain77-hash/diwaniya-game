import {createPortal} from 'react-dom';
import {categoryHelp} from './categoryHelp';
import {ThemeSwitch,read,write} from '../Theme';
import React, {useState,useRef,useEffect} from 'react';
import {CircleAlert,Volume2, VolumeX, BookOpen, History, Plus, LayoutGrid, Heart, UserRound, Search, Check, X, Shuffle, ArrowLeft} from 'lucide-react';
import type {Category,Team} from '../types';
import {CategoryCover} from './CategoryCover';
import {getCategoryRemainingCount,getCategoryTotalCount} from '../utils/questionBank';

type Result={id:string; names:string[]; scores:number[]; date:number; mode:string};
export function rememberMatch(uid:string,result:Result){
 const key='diwana:matches:'+uid;
 const list=read<Result[]>(key,[]);
 if(!list.some(m=>m.id===result.id))write(key,[result,...list].slice(0,30));
}

const sky=<svg className="town" aria-hidden="true" viewBox="0 0 1280 340"><g fill="var(--dw)" opacity=".35">
{Array.from({length:35},(_,i)=>{const h=45+((i*41)%85);return <rect key={i} x={37*i} y={263-h} width={35} height={h}/>})}
<path d="M24 245V96L86 63V245M230 245V110L275 142V245M1020 240V100L1056 70V240M1110 241Q1084 101 1145 13L1179 241M1207 240V96H1250V240"/>
</g><g fill="var(--deep)" opacity=".52"><path d="M107 240L128 41L145 240M157 240L182 4L202 240M207 240L216 74L226 240"/><circle cx="128" cy="140" r="24"/><circle cx="182" cy="115" r="32"/><circle cx="182" cy="61" r="16"/></g>
<g fill="none" stroke="white" opacity=".85" strokeWidth="4" strokeLinecap="round"><path d="M283 51q12-4 22 7q7-14 20-14M312 83q8-2 14 6q4-10 13-12M910 61q12-4 22 7q7-14 20-14"/></g>
</svg>
const items=[['طريقة اللعب',BookOpen],['ألعابي السابقة',History],['أنشئ لعبة',Plus],['الفئات',LayoutGrid],['المفضلة',Heart]] as const;
export function Home({categories,uid,account,balance,signOut,start,sound,toggle}:{
 categories:Category[];uid?:string;account?:string;balance:number;signOut:()=>void;start:()=>void;sound:boolean;toggle:()=>void;
}){
 const [panel,setPanel]=useState<number|null>(null);
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(panel!==null)dialog.current?.showModal()},[panel]);
 const history=uid?read<Result[]>('diwana:matches:'+uid,[]):[];
 return <div className="dw-home">
   <div className="hero">{sky}
    <header><div className="logo"><img src="/diwaniya-logo.png" alt="ديوانيه" width="108" height="54" /></div>
     <div className="tools"><ThemeSwitch/><button aria-label={sound?'كتم الصوت':'تفعيل الصوت'} onClick={toggle}>{sound?<Volume2/>:<VolumeX/>}</button>
     <button onClick={()=>setPanel(5)}><UserRound/>حسابي</button></div>
    </header>
    <div className="big"><h1><img src="/diwaniya-logo.png" alt="ديوانيه" width="480" height="240" /></h1><p>جمعتكم أحلى مع ديوانيه</p></div>
   </div>
   <nav className="menu">{items.map(([title,Icon],i)=>
    <button key={title} className={'item item'+i} onClick={()=>i===2?start():setPanel(i)}><Icon/><b>{title}</b></button>)}</nav>
   <div className="lower"><span/><h2>عن ديوانيه</h2><span/></div>
   <p className="about">فريقين وتحدي واحد. اختاروا فئاتكم، جاوبوا على الأسئلة، وشوفوا منو يحسمها!</p>
   <dialog ref={dialog} className="dw-dialog" onClose={()=>setPanel(null)} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
    <section><div className="dw-heading"><h2>{panel===5?'حسابي':items[panel??0]?.[0]}</h2><button aria-label="إغلاق" onClick={()=>dialog.current?.close()}><X/></button></div>
    {panel===0&&<div className="dw-guide">
     <p>سموا الفريقين واختاروا طريقة اللعب.</p>
     <p><b>ركز</b>اختاروا ٤ فئات عامة مشتركة، بعدها كل فريق يختار فئتين خاصتين فيه. اختاروا قيمة السؤال وحددوا منو جاوب صح.</p>
     <p><b>فكر</b>اختاروا ٦ فئات. الحكم يمسح الباركود من تلفونه ويسجل الإجابات. خمنوا الإجابات العشر وانتبهوا للأفخاخ اللي تخصم نقاط.</p>
     <p><b>العب الاثنين</b>ابدؤوا بـ«ركز» بالفئات العامة ثم الخاصة، وبعدها العبوا «فكر». نقاطكم تستمر لين نهاية المباراة.</p>
    </div>}
    {panel===1&&<><p>آخر المباريات المكتملة على هالجهاز</p>
      {!history.length&&<p>ما عندك مباريات محفوظة للحين.</p>}
      {history.map(m=><div className="dw-history" key={m.id}><small>{new Date(m.date).toLocaleDateString('ar-KW')} · {m.mode==='both'?'العب الاثنين':m.mode==='ten'?'فكر':'ركز'}</small>
        <b>{m.names[0]}　{m.scores[0]} — {m.scores[1]}　{m.names[1]}</b></div>)}</>}
    {(panel===3||panel===4)&&<Catalog categories={categories} favorites={panel===4}/>}
    {panel===5&&(uid?<div className="dw-guide"><b>{account||'زائر ديوانيه'}</b><p>رصيد الألعاب　{balance}</p><button onClick={()=>{dialog.current?.close();signOut()}}>تسجيل الخروج</button></div>:<button className="dw-primary" onClick={start}>تسجيل الدخول</button>)}
    </section></dialog>
 </div>
}

export function StartGameBar({start}:{start:()=>void}){
 return createPortal(<footer dir="rtl" className="dw-next dw-start">
   <button className="dw-primary" type="button" onClick={start}>ابدأ اللعب<ArrowLeft size={19}/></button>
 </footer>,document.body);
}

type Props={categories:Category[];favorites?:boolean;pick?:(category:Category)=>void;random?:()=>void;next?:()=>void;teams?:Team[];active?:string;change?:(id:'team1'|'team2')=>void};
export function Catalog({categories,favorites=false,pick,random,next,teams,active,change}:Props){
 const [info,setInfo]=useState<Category|null>(null);
 const help=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(info)help.current?.showModal()},[info]);
 const [fav,setFav]=useState(()=>read<string[]>('diwana:favorites',[]));
 const [only,setOnly]=useState(favorites);
 const [tab,setTab]=useState('');
 const [term,setTerm]=useState('');
 const all=categories.filter(c=>!c.hidden);
 const section=(c:Category)=>c.section||'متنوعة';
 const tabs=Array.from(new Set(all.map(section)));
 const selected=all.filter(c=>!!c.selectedByTeamId);
 const filtered=all.filter(c=>(!only||fav.includes(c.id))&&(!tab||section(c)===tab)&&c.name.toLowerCase().includes(term.trim().toLowerCase()));
 return <div className={'dw-catalog'+(pick?' drafting':'')}>
  <div className="dw-tabs">
   {['',...tabs].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>setTab(t)}>{t||'الكل'}</button>)}
   <button aria-label="المفضلة" aria-pressed={only} onClick={()=>setOnly(!only)}><Heart size={18} fill={only?'currentColor':'none'}/></button>
  </div>
  <div className="dw-search"><label><Search size={18}/><input type="search" placeholder="ابحث عن فئة" value={term} onChange={e=>setTerm(e.target.value)}/></label>
  {random&&<button disabled={selected.length>=4} onClick={random}><Shuffle size={17}/>اختيار عشوائي 🎲</button>}</div>
  {change&&<div className="dw-owners">{teams?.map((t,i)=><button key={t.id} aria-pressed={active===t.id} onClick={()=>change(i?'team2':'team1')}>{t.name} · {t.selectedSpecificCategories.length}/2</button>)}</div>}
  {!filtered.length&&<p className="dw-empty">{only&&!fav.length?'اضغطوا على القلب لحفظ فئاتكم المفضلة.':'ما في فئات مطابقة.'} <button onClick={()=>{setOnly(false);setTab('');setTerm('')}}>عرض الكل</button></p>}
  {tabs.map(t=>{
    const list=filtered.filter(c=>section(c)===t);
    if(!list.length)return null;
    return <section className="dw-group" key={t}><h3>{t}</h3><div className="dw-grid">
     {list.map(c=>{
       const liked=fav.includes(c.id), owner=teams?.find(team=>team.id===c.selectedByTeamId);
       return <div key={c.id} className="dw-tile" data-owner={pick?c.selectedByTeamId:undefined}>
         <button className="dw-choice" disabled={!pick||(!c.selectedByTeamId&&selected.length>=4)} aria-pressed={!!pick&&!!c.selectedByTeamId} onClick={()=>pick?.(c)}>
         <CategoryCover id={c.id}/><b>{c.name}</b>
         {pick&&c.selectedByTeamId&&<span className="dw-chosen"><Check size={16}/>{owner?.name}</span>}
         </button>
         <button type="button" className="dw-info" aria-label={'شرح فئة '+c.name} aria-haspopup="dialog" onClick={()=>setInfo(c)}>
           <CircleAlert size={20} aria-hidden="true"/>
         </button>
         <button className="dw-like" aria-label={'تفضيل '+c.name} aria-pressed={liked} onClick={()=>{
           const updated=liked?fav.filter(id=>id!==c.id):[...fav,c.id];
           setFav(updated);write('diwana:favorites',updated)
         }}><Heart size={17} fill={liked?'currentColor':'none'}/></button>
         <small>المتبقي: <bdi dir="ltr">{getCategoryRemainingCount(c.id,c.name)}/{getCategoryTotalCount(c.id,c.name)}</bdi></small>
       </div>
     })}
    </div></section>
  })}
  <dialog ref={help} dir="rtl" className="dw-dialog dw-explain" aria-labelledby="dw-info-heading" aria-describedby="dw-info-body"
    onClose={()=>setInfo(null)} onClick={e=>{if(e.target===e.currentTarget)help.current?.close()}}>
    {info&&<section>
     <div className="dw-heading"><h2 id="dw-info-heading" dir="auto">{info.name}</h2>
      <button type="button" aria-label="إغلاق الشرح" onClick={()=>help.current?.close()}><X/></button>
     </div>
     <p id="dw-info-body">{categoryHelp(info)}</p>
    </section>}
  </dialog>
  {pick&&change&&selected.length===4&&teams?.every(team=>team.selectedSpecificCategories.length===2)&&next&&<StartGameBar start={next}/>}
  {pick&&!change&&<footer className="dw-next"><b>اخترتوا {selected.length.toLocaleString('ar-EG')} من ٤</b>
    <div>{[0,1,2,3].map(i=><i key={i} data-active={!!selected[i]}/>)}</div>
    <button className="dw-primary" disabled={selected.length!==4} onClick={next}>
    يلا للفئات الخاصة (4/4)<ArrowLeft size={17}/></button>
  </footer>}
 </div>
}
