import { ArrowLeft, ArrowRight, Layers, ListChecks, MessagesSquare } from 'lucide-react';

const games = [
  {id:'quiz', icon:MessagesSquare, title:'ركّز', detail:'٤ فئات عامة مشتركة، بعدها كل فريق يلعب فئتين خاصتين فيه.'},
  {id:'ten', icon:ListChecks, title:'فكّر', detail:'اختاروا ٦ فئات وخمّنوا الإجابات العشر بكل جولة. الحكم يتحكّم من تلفونه.'},
  {id:'both', icon:Layers, title:'العب الاثنين', detail:'ابدؤوا بـ«ركّز» بالفئات العامة ثم الخاصة، وبعدها العبوا «فكّر». نقاطكم تستمر لآخر جولة.'},
] as const;
export type Mode = typeof games[number]['id'];


export function ModeChoice({names, choose, back}:{
  names:string[]; choose:(value:Mode)=>void; back:()=>void;
}) {
  return <section dir="rtl" className="mx-auto max-w-5xl px-4 py-5 text-center">
    <div className="flex justify-center items-center gap-4 font-bold text-lg">
      <bdi className="text-red-300 break-all">{names[0]}</bdi>
      <span className="text-slate-400 text-sm">ضد</span>
      <bdi className="text-blue-300 break-all">{names[1]}</bdi>
    </div>
    <h2 className="font-black text-2xl sm:text-4xl my-7">شنو تبون تلعبون؟</h2>
    <div className="grid gap-4 md:grid-cols-3">
      {games.map(({id,icon:Icon,title,detail})=>
        <button key={id} data-mode={id} onClick={()=>choose(id)}
          className="group flex items-center md:items-start md:flex-col gap-4 rounded-3xl border border-slate-600 bg-gradient-to-bl from-slate-800 to-slate-900 p-5 sm:p-7 text-right hover:border-amber-400 focus-visible:outline-amber-400 cursor-pointer">
          <span className="rounded-2xl p-3 text-amber-300 bg-amber-400/10"><Icon size={26}/></span>
          <span className="flex-1"><strong className="text-xl font-black">{title}</strong>
            <span className="block mt-2 text-slate-300 text-sm leading-7">{detail}</span></span>
          <ArrowLeft className="text-amber-400 group-hover:-translate-x-1 transition-transform" size={21}/>
        </button>)}
    </div>
    <button onClick={back} className="inline-flex gap-2 items-center mt-6 p-3 text-slate-300 hover:text-white cursor-pointer">
      <ArrowRight size={18}/>تعديل أسماء الفريقين
    </button>
  </section>
}
