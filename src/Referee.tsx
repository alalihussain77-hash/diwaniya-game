import {categoriesPerGame, draw, remember, previousMask} from '../lib/questionCycle.js';
import { turnClock } from '../lib/turnClock.js';
import {useCallback, useLayoutEffect, useEffect, useRef, useState} from 'react';
import QRCode from 'qrcode';
import {CircleAlert, X, Car, Music, Gamepad2, Share2, PawPrint, Medal, Drama, MoonStar, Landmark, Star, House, Blocks, Laugh, RefreshCw, Crown, Globe, Lightbulb, Film, Tv, Timer, TriangleAlert, Trophy, Volleyball, Shield, Utensils, MapPin, Plane, Soup, QrCode, LockKeyhole, Check, Undo2, Copy, ArrowLeft} from 'lucide-react';

const categories = [
  {name:'كرة القدم', icon:Volleyball,
    about:'منتخبات ولاعبين ومدربين ومواقف من تاريخ كأس العالم وقوانين الملعب.', example:'منو كان بقائمة الأرجنتين في مونديال ٢٠٢٢؟'},
  {name:'الأندية', icon:Shield,
    about:'تخمّنون اسم النادي من بطولاته ونتايجه ومشاركاته بالدوريات المحلية والعالمية.', example:'شنو الأندية اللي شاركت بمسابقات كرة القدم الكويتية؟'},
  {name:'المطاعم', icon:Utensils,
    about:'سلاسل مطاعم وأطباق تلقونها بالمنيو وطرق تطلبون فيها أكلكم.', example:'شنو تطلبون من المازة بمطعم لبناني؟'},
  {name:'الكويت', icon:MapPin,
    about:'من مناطق الكويت وجزرها إلى نجوم الدراما الكويتية وأعمالهم.', example:'شنو المسلسلات اللي شاركت فيها حياة الفهد؟'},
  {name:'السفر', icon:Plane,
    about:'مدن ووجهات ورموز مطارات ووسائل تنقّل تستخدمونها بالرحلات.', example:'شلون يتنقّل السائح من غير ما يسوق بنفسه؟'},
  {name:'الأكل', icon:Soup,
    about:'مكوّنات وأصناف من مطابخ مختلفة، من الفواكه إلى الحلويات.', example:'شنو تعرفون من أنواع الحمضيات؟'},
  {name:'دول وقارات', icon:Globe,
    about:'تحدّدون الدول حسب القارة أو المنطقة الجغرافية أو موقع العاصمة.', example:'أي دول عربية عواصمها في آسيا؟'},
  {name:'ثقافة عامة', icon:Lightbulb,
    about:'أسئلة من أكثر من مجال، منها العلوم والموسيقى والرياضة.', example:'شنو الآلات الموسيقية اللي تعزفون عليها بالنفخ؟'},
  {name:'أفلام', icon:Film,
    about:'تربطون الأفلام بنجومها ومخرجينها والجوائز اللي فازت فيها.', example:'شنو الأفلام اللي مثّل فيها ليوناردو دي كابريو؟'},
  {name:'مسلسلات', icon:Tv,
    about:'مسلسلات أجنبية تخمّنونها من قصتها أو شبكتها، وأسئلة عن طاقم التمثيل.', example:'شنو المسلسلات الأمريكية اللي تدور حول المحامين والقضايا؟'},
  {name:'الونس والضحك', icon:Laugh,
    about:'مواقف من سوالف الربع والبيت. خمّنوا الردود الطريفة اللي على اللوحة.', example:'رفيجكم يقول «أنا بالطريج»… وين تتوقّعونه للحين؟'},
  {name:'السيارات', icon:Car,
    about:'ماركات وموديلات وقطع بالسيارة، ومواقف تمر عليكم بالكراج.', example:'شنو تعرفون من موديلات تويوتا؟'},
  {name:'الأغاني', icon:Music,
    about:'مطربين وأغاني عربية وآلات موسيقية وأجواء الحفلات.', example:'شنو تتذكرون من أغاني فيروز؟'},
  {name:'الألعاب الإلكترونية', icon:Gamepad2,
    about:'من ألعاب الموبايل والكونسول إلى شخصيات الألعاب ومراحلها.', example:'شنو تقدرون تبنون في ماينكرافت؟'},
  {name:'السوشيال ميديا', icon:Share2,
    about:'تطبيقات وستوريّات وتصوير ومونتاج، من نشر البوست إلى تفاعل المتابعين.', example:'شنو تقدرون تضيفون للستوري؟'},
  {name:'الحيوانات', icon:PawPrint,
    about:'حيوانات من البر والبحر، وأصواتها وأسماء صغارها وطريقة حركتها.', example:'شنو تعرفون من أسماء صغار الحيوانات؟'},
  {name:'الرياضات المختلفة', icon:Medal,
    about:'ألعاب فردية وجماعية ومعدّات رياضية ومصطلحات تسمعونها بالمباريات.', example:'شنو الرياضات اللي تحتاج مضرب؟'},
  {name:'المسرحيات', icon:Drama,
    about:'مسرحيات كويتية ومصرية ونجومها، ومواقف تصير على الخشبة وبالكواليس.', example:'شنو تتذكرون من المسرحيات الكويتية؟'},
  {name:'الدين الإسلامي', icon:MoonStar,
    about:'سور القرآن الكريم وقصص الأنبياء والصحابة والأخلاق الإسلامية.', example:'شنو السور اللي تتذكرونها من جزء عمّ؟'},
  {name:'التاريخ', icon:Landmark,
    about:'حضارات وشخصيات واختراعات ومعالم، وفيها أسئلة عن تراث الخليج.', example:'شنو المهن اللي كانت معروفة بالخليج قديماً؟'},
  {name:'المشاهير', icon:Star,
    about:'تخمّنون أسماء شخصيات عربية وعالمية حسب مجال شهرتها، من الفن إلى العلوم.', example:'منو تعرفون من شعراء العرب؟'},
  {name:'البيت', icon:House,
    about:'أغراض بكل غرفة وشغل البيت والمواقف اليومية اللي تصير فيه.', example:'شنو الأشياء الصغيرة اللي دايم تضيع بالبيت؟'},
  {name:'أيام الطفولة', icon:Blocks,
    about:'كرتون وألعاب شعبية وذكريات من البقالة والعيد وطلعات العايلة.', example:'شنو كنتوا تشترون بمصروفكم من البقالة؟'},
];

type Reveal = {
  id:number; team:number; round:number; points:number;
  slot:number|null; answer:string|null;
};

type View = {
  options?: {id:number; title:string; seen:boolean}[];
  masks?: number[];
  shown?: [number,number][];
  reveals?: Reveal[];
  deadlines:number[];
  serverTime:number;
  turnDuration:number;
  traps?:{answer:string;penalty:number;team:number|null}[];
  category:number;
  phase:'waiting'|'ready'|'playing'|'finished';
  names:string[]; scores:number[]; title:string; round:number; count:number; version:number;
  cards:{answer:string|null;team:number|null}[];
};
type Session = {room:string; key:string; invite:string};
const hash = new URLSearchParams(location.hash.slice(1));
const judge = hash.has('room');
const defaultSlot = judge ? 'referee-'+hash.get('room') : 'arena-session-v2';
const preview = hash.get('pass') || new URLSearchParams(location.search).get('_vercel_share');
function newSession(): Session {
  return {room:hash.get('room') || crypto.randomUUID(), key:crypto.randomUUID(), invite:hash.get('invite') || ''};
}
function getSession(slot:string): Session {
  const saved = localStorage.getItem(slot);
  return saved ? JSON.parse(saved) : newSession();
}
function judgeUrl(session:Session) {
  const url = new URL('/',location.origin);
  url.searchParams.set('hakam','1');
  if (preview) url.searchParams.set('_vercel_share',preview);
  url.hash = new URLSearchParams({hakam:'1',room:session.room,invite:session.invite}).toString();
  return url.href;
}

function ScoreReveal({event, name, currentRound, onDone}: {
  event:Reveal; name:string; currentRound:number; onDone:(id:number)=>void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const trap = event.slot === null;
  useLayoutEffect(()=>{
    const element = panel.current!;
    const target = document.querySelector(
      event.slot !== null && event.round === currentRound
        ? '[data-answer-slot="'+event.slot+'"]'
        : '.ref-display .score.side'+event.team
    );
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = element.getBoundingClientRect();
    const end = target?.getBoundingClientRect();
    const dx = end ? end.left + end.width/2 - start.left - start.width/2 : 0;
    const dy = end ? end.top + end.height/2 - start.top - start.height/2 : 0;
    const scale = end ? Math.min(end.width/start.width,end.height/start.height,1) : 0.5;
    const frames = reduced ? [{opacity:1},{opacity:1,offset:0.85},{opacity:0}] : [
      {opacity:0,transform:'scale(.65)'},
      {opacity:1,transform:'scale(1.06)',offset:0.16},
      {opacity:1,transform:'scale(1)',offset:0.25},
      {opacity:1,transform:'scale(1)',offset:0.69},
      {opacity:0.95,transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'}
    ];
    // A cancelled or suspended animation must never block later answers.
    const finish = () => onDone(event.id);
    const fallback = window.setTimeout(finish, 1600);
    let animation: Animation | undefined;
    try {
      animation = element.animate(frames,{duration:1350,easing:'ease-in-out',fill:'forwards'});
      animation.onfinish = finish;
      animation.oncancel = finish;
    } catch {
      finish();
    }
    return ()=>{
      clearTimeout(fallback);
      if (animation) {
        animation.onfinish = null;
        animation.oncancel = null;
        animation.cancel();
      }
    };
  },[event.id,currentRound,onDone]);
  return <div key={event.id} className="ref-reveal" role="status">
    <div ref={panel} className={trap?'reveal-panel penalty':'reveal-panel'}>
      <div>{trap ? <TriangleAlert/> : <Check/>}{name}</div>
      <strong>{trap ? 'فخ!' : event.answer}</strong>
      <b dir="ltr">{event.points>0?'+':''}{event.points}</b>
    </div>
  </div>;
}

function MatchResult({view, reset}: {view: View; reset: () => void}) {
  const difference = view.scores[0] - view.scores[1];
  const winner = difference === 0 ? null : difference > 0 ? 0 : 1;
  return <section className="match-result" aria-live="polite">
    <div className="result-title">
      <Trophy aria-hidden="true" />
      <div>
        <p>النتيجة النهائية</p>
        <h1>{winner === null ? 'تعادل الفريقين' : <>مبروك الفوز يا <bdi>{view.names[winner]}</bdi>!</>}</h1>
      </div>
    </div>
    <div className="ref-teams">
      {view.names.map((name, index) =>
        <div key={index} className={'final-team side'+index} data-winner={winner===index}>
          <h2>{winner===index && <Crown aria-label="الفائز" />}<bdi>{name}</bdi></h2>
          <strong dir="ltr">{view.scores[index].toLocaleString('en-US')}</strong>
          <span>نقطة</span>
        </div>
      )}
    </div>
    {!judge && <button className="gold" onClick={reset}>لعبة جديدة</button>}
  </section>;
}

type MatchProps = {
  match?: {id:string; names:string[]; scores:number[]; combined:boolean};
  onBack?:()=>void;
  onNewGame?:()=>void;
  onComplete?:(scores:number[])=>void;
};
export default function Referee({match,onBack,onNewGame,onComplete}:MatchProps = {}){
  const slot = match ? 'ten:host:'+match.id : defaultSlot;
  const [session,setSession] = useState(()=>getSession(slot));
  const [view,setView] = useState<View>();
  const [pending,setPending] = useState<Reveal[]>([]);
  const [info,setInfo] = useState<number|null>(null);
  const help = useRef<HTMLDialogElement>(null);
  useLayoutEffect(()=>{
    if (info !== null) help.current?.showModal();
  },[info]);
  const picker = useRef<HTMLDialogElement>(null);
  const lastVersion = useRef<number | undefined>(undefined);
  const finishReveal = useCallback((id:number)=>{
    setPending(queue=>queue[0]?.id===id ? queue.slice(1) : queue);
  },[]);
  const [names,setNames] = useState(match?.names ?? ['الفريق الأول','الفريق الثاني']);
  const [selected,setSelected] = useState<number[]>([]);
  const picking = !judge && !session.invite;
  const [now,setNow] = useState(Date.now);
  const offset = useRef(0);
  const offsetSample = useRef(0);
  const inPlay = view?.phase === 'playing';
  useEffect(()=>{
    if (!inPlay) return;
    const tick = () => setNow(previous => Math.max(previous, Date.now() + offset.current));
    const interval = window.setInterval(tick,200);
    document.addEventListener('visibilitychange',tick);
    return ()=>{
      clearInterval(interval);
      document.removeEventListener('visibilitychange',tick);
    };
  },[inPlay]);
  const {team,seconds} = inPlay
    ? turnClock(view.deadlines[0],view.turnDuration,now)
    : {team:-1,seconds:0};
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  const [qr,setQr] = useState('');
  const [copied,setCopied] = useState(false);
  const [retry,setRetry] = useState(0);
  const live = useRef(session);
  const locked = useRef(false);
  const url = judgeUrl(session);
  const waiting = view?.phase === 'waiting';
  useEffect(()=>{
    const previousTitle=document.title;
    document.title = judge ? 'ديوانه | الحكم' : 'ديوانه | تحدّي العشرة';
    if (waiting && !judge) QRCode.toDataURL(url,{width:560,margin:3,errorCorrectionLevel:'M'}).then(setQr);
    return ()=>{document.title=previousTitle};
  },[url,waiting]);

  async function request(action:string, extra:object={}) {
    const response=await fetch('/api/referee',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...session,action,version:view?.version,...extra}),signal:AbortSignal.timeout(12000)});
    if(!response.ok) throw new Error(String(response.status));
    return response.json();
  }
  function accept(data:View){
    if(live.current!==session) return;
    const previous = lastVersion.current;
    if (previous !== undefined && data.version < previous) return;
    if (previous === data.version && data.serverTime < offsetSample.current) return;
    const firstSample = offsetSample.current === 0;
    offsetSample.current = data.serverTime;
    offset.current = data.serverTime - Date.now();
    setNow(previous => firstSample ? data.serverTime : Math.max(previous,data.serverTime));
    if (!judge && previous !== undefined && data.version > previous) {
      const events = (data.reveals || []).filter(event=>event.round===data.round);
      setPending(queue=>[
        ...queue.filter(item=>events.some(event=>event.id===item.id)),
        ...events.filter(event=>event.id>previous)
      ]);
    }
    if (!judge && data.version !== previous) {
      data.shown?.forEach(([id, question],i)=>remember(id, question, session.room, data.masks?.[i]));
    }
    lastVersion.current = data.version;
    setView(data);
    setNotice('');
  }
  useEffect(()=>{
    let disposed=false;
    let timer:number;
    live.current=session;
    if (picking) return;
    async function connect(){
      try{
        if(judge) localStorage.setItem(slot,JSON.stringify(session));
        const data=await request(judge?'join':'read');
        if(disposed) return;
        accept(data);
        if(data.phase==='finished') return;
      }catch(error){
        if(disposed) return;
        if(String(error)==='Error: 403'){setNotice('تم اختيار حكم آخر لهذه اللعبة');return;}
        if(['Error: 404','Error: 410'].includes(String(error))){setNotice('انتهت صلاحية الغرفة');return;}
        setNotice('جاري إعادة الاتصال…');
      }
      if(!disposed) timer=window.setTimeout(connect,document.hidden?6000:1600);
    }
    timer=window.setTimeout(connect,0);
    return ()=>{disposed=true;clearTimeout(timer)};
  },[session,retry]);
  async function createRoom(){
    if (locked.current || selected.length !== categoriesPerGame) return;
    locked.current=true;
    setBusy(true);
    try {
      const {invite}=await request('create',{openingScores:match?.scores,categories:selected,ids:selected.map(draw),history:selected.map(previousMask),names:names.map(n=>n.trim())});
      const created={...session,invite};
      localStorage.setItem(slot,JSON.stringify(created));
      setNotice('');
      setSession(created);
    } catch {
      setNotice('تعذّر تجهيز الرمز، حاول مرة ثانية');
      setSession(newSession());
    } finally {
      locked.current=false;
      setBusy(false);
    }
  }
  async function act(action:string,extra:object={}){
    if(locked.current) return;
    locked.current=true;
    setBusy(true);
    try{
      try {
        accept(await request(action,extra));
      } catch (error) {
        const temporary = error instanceof TypeError || error instanceof DOMException ||
          (error instanceof Error && /^(429|5[0-9]{2})$/.test(error.message));
        if (!temporary || (action !== 'award' && action !== 'trap')) throw error;
        // Reconcile a lost response before retrying the original versioned action.
        const current: View = await request('read');
        if (current.version !== view?.version) {
          accept(current);
        } else {
          accept(await request(action,extra));
        }
      }
    }catch{
      setNotice('تحقق من النتيجة بعد تحديث الاتصال');
      setRetry(n=>n+1);
    }finally{locked.current=false;setBusy(false)}
  }
  function reset(){
    lastVersion.current=undefined;
    setPending([]);
    offsetSample.current=0;
    localStorage.removeItem(slot);
    setView(undefined); setQr(''); setNotice(''); setCopied(false);
    setSession(newSession());
    setSelected([]);
  }
  const started=inPlay;
  const result=view?.phase==='finished';
  useEffect(()=>{
    if(view?.phase==='finished') onComplete?.(view.scores);
  },[view,onComplete]);
  const cards = view?.cards.map((card,index)=>pending.some(item=>
    item.round===view.round && item.slot===index
  ) ? {answer:null,team:null} : card) || [];
  const total=cards.filter(c=>c.team!==null).length || 0;
  const last=view && view.round+1===view.count;
  return <main className={'arena '+(judge?'ref-phone':'ref-display')} dir="rtl">
    <header><b><Trophy size={20}/> ديوانه</b><span>تحدّي العشرة</span>
      <small>{judge?'لوحة الحكم':started?categories[view.category].name+' · '+(view.round+1)+' من '+view.count:'شاشة الفريقين'}</small></header>
    {!judge && view && started && pending.length>0 && <ScoreReveal
      event={pending[0]} currentRound={view.round} name={view.names[pending[0].team]} onDone={finishReveal}/>}
    {picking && <section className="ref-picker">
      <h1>اختاروا {categoriesPerGame.toLocaleString("ar-KW-u-nu-arab")} فئات</h1>
      <p><strong className="category-count" role="status">اخترتوا {selected.length.toLocaleString("ar-KW-u-nu-arab")} من {categoriesPerGame.toLocaleString("ar-KW-u-nu-arab")}</strong> • {selected.length === categoriesPerGame ? 'للتبديل اضغطوا على فئة مختارة أول' : 'تلعبون سؤال من كل فئة بالترتيب'}</p>
      <div className="ref-options">{categories.map(({name,icon:Icon},id)=>{
        const position=selected.indexOf(id);
        return <div className="category-tile" key={id}>
          <button className="category-select" disabled={busy || (position < 0 && selected.length >= categoriesPerGame)} aria-pressed={position>=0} onClick={()=>
            setSelected(position>=0 ? selected.filter(n=>n!==id) : [...selected,id])}>
            <Icon aria-hidden="true"/>{name}{position>=0 && <b>{position+1}</b>}
          </button>
          <button className="category-help" type="button" disabled={busy} aria-label={'شرح فئة '+name}
            aria-haspopup="dialog" onClick={()=>setInfo(id)}>
            <CircleAlert aria-hidden="true" size={19}/>
          </button>
        </div>
      })}</div>
      <dialog ref={help} className="category-about" aria-labelledby="category-heading"
        aria-describedby="category-description" onClose={()=>setInfo(null)}
        onClick={e=>{if(e.target===e.currentTarget) help.current?.close()}}>
        {info!==null && <section>
          <header>
            <h2 id="category-heading">{categories[info].name}</h2>
            <button type="button" aria-label="إغلاق الشرح" onClick={()=>help.current?.close()}><X size={21}/></button>
          </header>
          <p id="category-description">{categories[info].about}</p>
          <div><strong>مثال على السؤال</strong><p>{categories[info].example}</p></div>
        </section>}
      </dialog>
      {match ? <div className="ref-teams">
        {names.map((n,i)=><strong key={i}><bdi>{n}</bdi>{match.combined && ' · '+match.scores[i]+' نقطة'}</strong>)}
      </div> : <div className="ref-teams">{names.map((n,i)=><label key={i}>اسم الفريق {i?'الثاني':'الأول'}
        <input value={n} disabled={busy} maxLength={22} onFocus={e=>e.target.select()}
          onChange={e=>setNames(names.map((v,j)=>j===i?e.target.value:v))}/></label>)}</div>}
      {names[0].trim()===names[1].trim() && <p>اختاروا اسم مختلف لكل فريق</p>}
      <button className="gold" disabled={busy||selected.length !== categoriesPerGame||!names.every(n=>n.trim())||names[0].trim()===names[1].trim()} onClick={createRoom}>
        <QrCode size={19}/>{busy?'جاري التجهيز…':'عرض باركود الحكم'}</button>
      {match?.combined && <p>نقاط الأسئلة والأجوبة محسوبة معاكم في النتيجة النهائية</p>}
      {onBack && <button className="ref-back" disabled={busy} onClick={onBack}>رجوع لاختيار اللعبة</button>}
      {notice && <p role="alert">{notice}</p>}
    </section>}
    {!picking && notice && <div role="alert">{notice} <button onClick={()=>setRetry(n=>n+1)}>إعادة المحاولة</button>
      {!judge && <button onClick={reset}>غرفة جديدة</button>}</div>}
    {!picking && !view && !notice && <h2>جاري تجهيز التحدّي…</h2>}
    {view && !started && !result && (judge ?
      <section className="ref-center"><Check size={44}/><h1>أنت الحكم</h1><p>بانتظار بدء اللعبة من شاشة الفريقين</p></section> :
      waiting ? <section className="ref-lobby">
        <div className="ref-scan">
          {qr && <img alt="رمز دخول الحكم" src={qr}/>}
          <button onClick={async()=>{try{await navigator.clipboard.writeText(url); setCopied(true)}catch{window.prompt('انسخ رابط الحكم',url)}}}><Copy size={16}/>{copied?'تم النسخ':'نسخ رابط الحكم'}</button>
        </div>
        <div><h1>منو الحكم؟</h1><p>خلّ الحكم يمسح الرمز بكاميرا تلفونه.</p>
        <button className="ref-back" onClick={reset}>العودة لاختيار الفئات</button></div>
      </section> : <section className="ref-center" aria-live="polite">
        <Check size={42}/><h1>تم اختيار الحكم</h1>
        <button className="gold" disabled={busy} onClick={()=>act('start')}>ابدأ اللعبة<ArrowLeft size={18}/></button>
      </section>)}
    {view && result && <MatchResult view={view} reset={()=>{reset();onNewGame?.()}} />}
    {view && started && <>
      <section className="ref-teams">{view.names.map((n,i)=>
        <button key={i} className={'score side'+i}
          disabled={!judge || !started || busy}
          onClick={()=>act('restartTurn',{team:i})}
          aria-pressed={started && team===i}>
          <span>{n}</span>
          {started && team===i && <span className={'ref-time '+(seconds<=5?'urgent':'')}>
            <Timer size={15}/><b dir="ltr">{String(seconds).padStart(2,'0')}</b>{judge && ' ث'}
          </span>}
          <strong dir="ltr">{view.scores[i]}</strong>
        </button>)}</section>
      <h1>{view.title}</h1>
        <p>{judge ? 'الدور على '+view.names[team] : 'خمّنوا الإجابات العشر المختارة'} · {total}/10</p>
        {judge && view.options?.length === 4 && <>
          <button type="button" className="change-question" disabled={busy} onClick={()=>picker.current?.showModal()}>
            <RefreshCw size={16}/>تغيير السؤال
          </button>
          <dialog className="question-picker" ref={picker} aria-labelledby="picker-title">
            <h2 id="picker-title">اختَر سؤال بديل · {categories[view.category].name}</h2>
            <p>النقاط محفوظة. عند الاختيار يبدأ وقت جديد للفريق اللي عليه الدور.</p>
            {view.options.map((option,i)=>
              <button key={option.id} disabled={busy} onClick={()=>{
                picker.current?.close();
                act('replace',{index:option.id});
              }}>
                <b>{i+1}</b><span>{option.title}{option.seen && <small> · سبق لعبه</small>}</span>
              </button>)}
            <button className="cancel-choice" onClick={()=>picker.current?.close()}>إلغاء</button>
          </dialog>
        </>}
        {judge && view.category===10 && <p className="turn-hint">خمّنوا إجابات القائمة. ما ينخصم شي إلا إذا قالوا فخ من الأربعة.</p>}
        {judge && <p className="turn-hint">بعد كل إجابة أو فخ ينتقل الدور تلقائيًا. اضغط على اسم الفريق لتغيير الدور أو تجديد الوقت.</p>}
        <section className="ref-cards">{cards.map((card,i)=>
          <button key={i} data-answer-slot={i} disabled={!judge||team===-1||busy||card.team!==null}
            className={card.team===null?'':'side'+card.team} onClick={()=>act('award',{index:i,team})}>
            <b>{(i+1)*100}</b><span>{card.answer || <LockKeyhole aria-label="مقفلة" size={17}/>}</span>
            {card.team!==null && <small>{view.names[card.team]}</small>}
          </button>)}</section>
        {judge && view.traps && <section className="ref-traps">
          <h2><TriangleAlert size={17}/>فخ</h2>
          <div>{view.traps.map((trap,i)=>
            <button key={i} disabled={busy||team===-1||trap.team!==null}
              onClick={()=>act('trap',{index:i,team})}>
              <span>{trap.answer}</span><b dir="ltr">−{trap.penalty}</b>
              {trap.team!==null && <small>{view.names[trap.team]}</small>}
            </button>
          )}</div>
        </section>}
        {judge && <footer><button disabled={busy||(!total && !view.traps?.some(t=>t.team!==null))} onClick={()=>act('undo')}><Undo2 size={16}/>تراجع</button>
          {team!==-1 && <button disabled={busy} onClick={()=>{if(confirm('إنهاء وقت '+view.names[team]+'؟'))act('endTurn',{team})}}>إنهاء الدور</button>}
          <button className="gold" disabled={busy} onClick={()=>{if(total===10||confirm(last?'إنهاء التحدّي وعرض النتيجة؟':'الانتقال للسؤال التالي وإغلاق الخانات المتبقية؟'))act('next')}}>{last?'النتيجة النهائية':'السؤال التالي'}<ArrowLeft size={16}/></button></footer>}
    </>}
  </main>
}
