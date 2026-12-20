import {Pitch,QuizPhoto} from './QuizPicture';
import {appImage} from '../data/appIcons';
import {productPhotos} from '../data/productMedia';
import {youthPhotos} from '../data/youthPhotos';
import {photoIndex} from '../data/quizExpansion';
import React, {useState} from 'react';
import {brandArt} from '../data/brandMarks';
import {flagArt} from '../data/flagArt';
import {posterSources} from '../data/posterSources';
import {flagCodes} from '../data/quizExpansion';
import type {Question} from '../types';

const formats=['plus-academy','plus-formation','plus-apps','gen-logos','plus-color','plus-puzzle','plus-guess-film','plus-poster','plus-poster-stage'];
export function hasVisualPrompt(id:string,q:Question){
  if(id==='gen-products')return /^prod-\d{3}$/.test(q.id);
  return formats.includes(id) && q.id.startsWith(id+'-q') && /^([1-9]|[1-4]\d|50)$/.test(q.id.slice(id.length+2));
}
const frame:React.CSSProperties={display:'block',maxHeight:'min(34vh,260px)',maxWidth:'100%',height:'auto',margin:'auto',borderRadius:8};
export function Poster({code}:{code:string}){
 const [src,mask,alternative]=posterSources[code];
 const [attempt,setAttempt]=useState(["p2","p3","p8","p24","p39","s23","s25","s34","s40"].includes(code)?1:0);
 const titleMask:Record<number,string>={
   0:'inset(0 0 41% 0)',15:'inset(15% 0 42% 0)',50:'inset(40% 0 0 0)',
   66:'polygon(0 0,100% 0,100% 31%,0 31%,0 72%,100% 72%,100% 100%,0 100%)',100:'none'
 };
 if(attempt>1)return <button type="button" className="p-3 underline" onClick={()=>setAttempt(0)}>تعذر تحميل الصورة، حاول مرة ثانية</button>;
 return <img key={attempt} draggable={false} alt="البوستر" referrerPolicy="no-referrer"
   style={{...frame,maxHeight:'min(43vh,370px)',clipPath:attempt?'none':titleMask[mask]}}
   src={attempt?alternative:src} onError={()=>setAttempt(v=>v+1)}/>;
}
export function VisualPrompt({category,question,reveal}:{category:string;question:Question;reveal:boolean}){
 const i=Number(question.id.slice(category.length+2))-1;
 if(category==='plus-color')return <>
   {!reveal&&<p className="text-xl font-black">{question.question}</p>}
   <img alt={reveal?'صورة الإجابة':'صورة السؤال'} style={{...frame,background:'white',boxShadow:'0 0 0 1px #aab5bc'}} src={flagArt(flagCodes[i],reveal)} />
 </>;
 if(category==='gen-products'){
    const n=Number(question.id.split('-')[1]);
    const remote=productPhotos[n];
    const url=reveal?question.answerImageUrl:question.imageUrl;
    const sources=Array.from(new Set([url,...(remote||[])].filter((v):v is string=>!!v&&!v.includes('products_thumb'))));
    return <>{!reveal&&<p className="text-xl font-black">شنو اسم هالمنتج؟</p>}
      <div key={question.id}><QuizPhoto sources={sources} mask={!reveal&&(!!remote||[3,7,11,15,21,29].includes(n))} reveal={reveal}/></div></>;
 }
 if(reveal)return null;
 if(category==='plus-apps')return <img alt="أيقونة التطبيق" style={{...frame,width:'min(31dvh,190px)',aspectRatio:'1',objectFit:'contain',background:'white',borderRadius:'22%',padding:8}} src={appImage(i)}/>;
 if(category==='plus-formation')return <Pitch index={i}/>;
 if(category==='plus-academy')return <div key={question.id}><QuizPhoto sources={Array.from(new Set([...(youthPhotos[i]||[]),photoIndex.get(question.id)||'']))}/></div>;

 if(category==='gen-logos')return <>
   <p className="text-xl font-black">شنو اسم هذا الشعار؟</p>
   <img alt="الشعار" src={brandArt(i)} style={{...frame,background:'white',padding:12}} />
 </>;
 if(category==='plus-poster'||category==='plus-poster-stage'){
   const code=(category==='plus-poster'?'p':'s')+i;
   return <div key={code}><Poster code={code}/></div>;
 }
 const words=question.question.split(' ');
 const english=category==='plus-guess-film';
 return <div dir={english?'ltr':'rtl'} style={{display:'flex',justifyContent:'center',alignItems:'center',gap:'0.14em',fontSize:'clamp(26px,'+(65/words.length)+'vw,78px)',lineHeight:1.6}}>
   {words.map((word,k)=><React.Fragment key={k}>{k>0&&<span style={{fontSize:'.42em',opacity:.6}}>+</span>}<bdi dir="ltr">{word}</bdi></React.Fragment>)}
 </div>;
}
