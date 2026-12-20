import React,{useState} from 'react';
import {pitchFlags} from '../data/pitchFlags';
import {lineups} from '../data/startingXI';

export function Pitch({index}:{index:number}){
 const {shape,flags,year}=lineups[index];
 let offset=0;
 const rows=[1,...shape.split('').map(Number)];
 return <>
  <p className="text-lg font-black">هذي تشكيلة أي نادي في نهائي دوري أبطال أوروبا سنة {year}؟</p>
  <svg role="img" aria-label="جنسيات اللاعبين الأساسيين" viewBox="0 0 600 320" style={{margin:'auto',width:'100%',maxHeight:'min(44dvh,315px)'}}>
   <rect width={600} height={320} rx={16} fill="#08745a"/>
   {[0,2,4,6,8].map(k=><rect key={k} x={15+57*k} y={14} width={57} height={292} fill="#ffffff0a"/>)}
   <g fill="none" stroke="#cef8e2" strokeWidth={2} opacity={.8}>
    <path d="M15 14H585V306H15ZM300 14V306M15 83H103V237H15M585 83H497V237H585M15 120H49V200H15M585 120H551V200H585"/>
    <circle cx={300} cy={160} r={48}/>
   </g>
   {rows.map((count,k)=>Array.from({length:count},(_,j)=>{
     const flag=flags[offset++],x=58+484*k/(rows.length-1),y=160+Math.min(90,280/count)*(j-(count-1)/2);
     return <g key={k+'-'+j} transform={'translate('+x+' '+y+')'}>
       <rect x={-28} y={-20} width={56} height={44} rx={5} fill="#003828" opacity={.6}/>
       <rect x={-28} y={-22} width={56} height={44} rx={5} fill="#fff"/>
       <image x={-24} y={-18} width={48} height={36} href={'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(pitchFlags[flag])}/>
     </g>
   }))}
  </svg>
 </>
}

export function QuizPhoto({sources,mask=false,reveal=false}:{sources:string[];mask?:boolean;reveal?:boolean}){
 const [index,setIndex]=useState(0);
 const [loaded,setLoaded]=useState(false);
 const src=sources[index];
 if(!src)return <button type="button" className="p-3 underline" onClick={()=>setIndex(0)}>تعذر تحميل الصورة، اضغط للمحاولة مرة ثانية</button>;
 return <div style={{position:'relative',display:'grid',placeItems:'center',margin:'auto',minHeight:100}}>
   {!loaded&&<span style={{position:'absolute'}}>جاري تحميل الصورة…</span>}
   <div style={{overflow:'hidden',borderRadius:10,background:'white',visibility:loaded?'visible':'hidden'}}>
    <img key={src} alt={reveal?'صورة الإجابة':'صورة السؤال'} src={src} referrerPolicy="no-referrer" draggable={false}
     onLoad={e=>{if(e.currentTarget.naturalWidth<30)setIndex(i=>i+1);else setLoaded(true)}}
     onError={()=>setIndex(i=>i+1)}
     style={{display:'block',width:'auto',height:'min(39dvh,290px)',maxWidth:'100%',objectFit:'contain',filter:mask?'blur(min(1.75dvh,13px))':'none'}}/>
   </div>
 </div>
}
