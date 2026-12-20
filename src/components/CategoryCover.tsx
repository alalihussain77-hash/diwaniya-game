import {coverSymbols} from '../data/quizExpansion';
import React, { useEffect, useRef } from 'react';
import './category-cover.css';

// Shared palettes keep each collection legible on the dark selection board.
const colors = {
  amber:['#5e2140','#f06344','#ffce70','#501d38','#271933'],
  sea:['#12488c','#25afc8','#ffdc8b','#136285','#093055'],
  iris:['#251968','#8152d6','#fc9ba4','#442680','#1e194c'],
  mint:['#033e4d','#078c87','#98ebbc','#075c63','#042b3a'],
  red:['#410f30','#ba2449','#ff985c','#761936','#2d1228'],
  dusk:['#151536','#395492','#ee8c93','#232853','#0f1632'],
  sand:['#7d4139','#d88942','#ffe296','#9b4f34','#4b292b'],
  fog:['#242438','#597080','#f4ca97','#354055','#172236']
};
type Theme=keyof typeof colors;
type Scene='city'|'dunes'|'studio'|'waves'|'hills'|'night';
type Art=[Theme,Scene,React.ReactNode];
const ivory='#fff2ce', gold='#ffbc39', navy='#171c39', coral='#ff4e46', aqua='#45e3d2';
const star=<path d="M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10" fill="#fff9cb"/>;
const sparkles=<g className="cc-glint">{[[41,42],[198,58],[220,28],[72,21],[25,96],[171,15]].map(([x,y])=><g key={x} transform={`translate(${x} ${y}) scale(.6)`}>{star}</g>)}</g>;
function Background({theme,scene}:{theme:Theme;scene:Scene}){
 const [, ,light,mid,ink]=colors[theme];
 return <>
   {scene==='studio'?<g fill={light} opacity=".14">
     {Array.from({length:14},(_,i)=><path key={i} transform={`rotate(${i*360/14} 120 74)`} d="M120 74L101 -80H139Z"/>)}
   </g>:<>
    <circle cx="172" cy="54" r="40" fill={light} opacity=".2"/>
    <circle cx="172" cy="54" r="32" fill={scene==='night'?ivory:light}/>
    <g className="cc-cloud" opacity=".42" fill={ivory}><path d="M-18 49q8-8 18-5q9-16 22-6q12-1 17 11ZM142 69q9-8 22-6q12-14 25 0q7-4 21 6Z"/></g>
   </>}
   {scene==='city' && <g>{Array.from({length:18},(_,i)=>{
     const h=22+i*29%50;
     return <g key={i} transform={`translate(${14*i-4} ${120-h})`}><rect width="15" height={h} fill={mid}/><path stroke={light} fill="none" opacity=".65" strokeDasharray="3 4" strokeWidth="3" d="M4 5v15m6-15v13"/></g>
   })}</g>}
   {['dunes','hills','night'].includes(scene)&&<path d={scene==='dunes'?'M0 80Q44 62 110 96T240 79V140H0Z':'M0 70L35 47L75 90L116 65L158 94L205 53L240 81V140H0Z'} fill={mid}/>}
   {scene==='waves' && <path d="M0 91H240V140H0Z" fill={mid}/>}
   <path d={scene==='dunes'?'M0 112Q52 131 119 103T240 106V140H0Z':'M0 112Q110 96 240 111V140H0Z'} fill={ink} opacity={scene==='studio'?'.35':'.85'}/>
   {scene==='waves'&& <g className="cc-wave" stroke={ivory} strokeWidth="2.5" strokeLinecap="round" opacity=".6"><path d="M-8 104h38m12-6h29m-8 20h40m-75 9h22m78-18h62m13-10h33m-78 23h27m21-8h48"/></g>}
   {sparkles}
 </>;
}
function Ball({x,y,r}:{x:number;y:number;r:number}){
 return <g transform={`translate(${x} ${y}) scale(${r/30})`}><g className="cc-spin">
   <circle r="30" fill={ivory}/><path fill="#c2d6db" d="M-20 22Q24 30 25 -16A30 30 0 0 1 -20 22"/>
   <path fill={navy} d="M0-12L12-3 7 10H-7L-12-3ZM-11-28L0-22 11-28Q0-32-11-28M-29 5L-22-7-26-14ZM29 5L22-7 26-14ZM-24 18L-15 19-12 27ZM24 18L15 19 12 27Z"/>
   <path stroke={navy} strokeWidth="2" d="M0-12V-23M-12-3L-23-7M12-3L23-7M7 10L16 20M-7 10L-16 20"/>
 </g></g>
}
const film=<g transform="rotate(-9 120 80)">
 <rect x="67" y="55" width="106" height="62" rx="7" fill={navy} stroke={ivory} strokeWidth="3"/>
 <path stroke={ivory} strokeWidth="14" strokeDasharray="12 10" d="M70 64H173"/>
 <g className="cc-clap"><rect x="67" y="37" width="106" height="17" rx="3" fill={navy}/><path stroke={ivory} strokeWidth="14" strokeDasharray="12 10" d="M70 45H172"/></g>
 <path d="M111 78V105L136 91Z" fill={gold}/></g>;
function Flag({old=false}:{old?:boolean}){
 return <g transform="translate(92 19)">
 <path stroke={navy} strokeWidth="6" d="M0 2V103"/><circle r="6" fill={gold}/>
 <g className="cc-flag">
 <path fill={old?'#efcd86':ivory} d="M2 6Q24 -2 45 7T91 6V61Q70 71 45 62T2 61Z"/>
 <path fill={old?'#a43330':'#15a362'} d="M2 6Q24 -2 45 7T91 6V25Q70 35 45 26T2 25Z"/>
 <path fill={old?'#a43330':'#e73c40'} d="M2 42Q24 34 45 43T91 42V61Q70 71 45 62T2 61Z"/>
 {old?<path fill="#a43330" d="M32 24L42 16L52 24V45L42 52L32 45Z"/>:<path d="M2 6L28 23V42L2 61Z" fill="#151929"/>}
 </g></g>
}
function Dome({x,y,size,fill}:{x:number;y:number;size:number;fill:string}){
 return <g transform={`translate(${x} ${y}) scale(${size})`}>
 <path fill={ivory} d="M-34 0H34V50H-34Z"/><path fill={fill} d="M-34 0C-45-25-10-29 0-48C9-28 45-25 34 0Z"/>
 <path fill="none" stroke={ivory} opacity=".56" strokeWidth="3" d="M-23 -4Q-29-18-6-34"/>
 <path stroke={gold} strokeWidth="3" d="M0-44V-58"/>
 <path d="M-12 50V26Q-12 19 0 12Q12 19 12 26V50M-28 17h8v17h-8M20 17h8v17h-8" fill={navy}/>
 </g>
}
function Minaret({x,y}:{x:number;y:number}){
 return <g transform={`translate(${x} ${y})`}><path fill={ivory} d="M-6 0H6L8 85H-8Z"/><path fill={gold} d="M-8 0L0 -22L8 0ZM-10 15H10V20H-10Z"/><path stroke={navy} strokeWidth="3" d="M0 5V12M0 29V45"/></g>
}
const book=<g>
 <path d="M54 51L120 73 186 51 177 95 120 116 63 95Z" fill="#124a4d" stroke={gold} strokeWidth="4"/>
 <path d="M55 40Q94 40 120 64Q143 40 185 40L174 84Q142 86 120 105Q97 86 66 84Z" fill={ivory}/>
 <path d="M120 64Q143 40 185 40L174 84Q142 86 120 105Z" fill="#ffd98c"/>
 <path d="M72 53Q94 57 109 68M75 63Q95 67 109 78M168 53Q146 57 131 68M165 63Q145 67 131 78" stroke="#b57a42" strokeWidth="3" fill="none" strokeLinecap="round"/>
 <g transform="translate(120 32) scale(1.6)"><g className="cc-glint">{star}</g></g></g>;
const cup=<g><ellipse cx="119" cy="111" rx="65" ry="9" fill={ivory}/><path d="M155 64C202 49 186 98 153 94" fill="none" stroke={gold} strokeWidth="10"/>
 <path fill={ivory} d="M76 56H163Q162 110 120 110Q78 110 76 56"/>
 <path fill="#ffb75f" d="M143 58H163Q160 109 120 110Q144 96 143 58"/>
 <ellipse cx="119" cy="56" rx="43" ry="11" fill="#643126" stroke={ivory} strokeWidth="4"/>
 <ellipse cx="119" cy="56" rx="22" ry="5" fill="#e8a965"/>
 <path className="cc-steam" stroke={ivory} strokeWidth="4" strokeLinecap="round" fill="none" d="M102 40c10-13-12-12-2-26M120 38c11-14-9-13 0-32M137 40c12-13-8-14 0-23"/></g>;
const ship=<g className="cc-rock">
 <path stroke={navy} strokeWidth="5" d="M119 18V95M59 76L72 91"/>
 <path fill={ivory} d="M113 26L60 78H113ZM125 23Q171 41 178 77H125Z"/>
 <path fill={gold} d="M126 24Q144 46 144 77H126Z"/>
 <path d="M121 17L157 24L121 31Z" fill={coral}/>
 <path fill="#793626" d="M47 84Q119 98 194 83L165 112H78Z"/>
 <path stroke={gold} strokeWidth="5" d="M51 85Q120 98 191 84" fill="none"/>
 {[88,111,134,157].map(x=><circle key={x} cx={x} cy="102" r="4" fill={ivory}/>)}
 </g>;
const theater=<g><path d="M0 0H72Q62 63 23 78L48 140H0ZM240 0H168Q177 63 217 78L192 140H240Z" fill="#a61739"/>
 <path d="M10 0Q20 69 19 77L21 140M44 0Q46 57 20 77M230 0Q220 69 221 77L219 140M196 0Q194 57 220 77" fill="none" stroke="#e73843" strokeWidth="9"/>
 <path stroke={gold} strokeWidth="6" d="M0 78L32 75M240 78L208 75"/></g>;
const art:Record<string,Art>={
 'gen-history':['sand','dunes',<g><path d="M15 107L86 24L145 107M106 111L165 51L227 111" fill="#ffda82"/><path d="M86 24L98 107H145ZM165 51L181 111H227Z" fill="#a8502c"/><path d="M43 91H96M56 75H93M68 58H90" stroke="#e59e56" strokeWidth="3"/><g className="cc-cloud"><path d="M112 37q7-8 13 0q7-9 14-6M151 22q4-4 9 0q4-6 9-3" fill="none" stroke={navy} strokeWidth="3"/></g></g>],
 'gen-knowledge':['iris','studio',<>{book}<g className="cc-hover"><circle cx="120" cy="40" r="24" fill={gold}/><path fill="none" stroke={ivory} strokeWidth="5" strokeLinecap="round" d="M109 33Q111 22 123 25C137 30 124 40 120 42V46M120 54v1"/></g></>],
 'gen-products':['amber','studio',<g className="cc-hover"><path fill={aqua} d="M56 61H118L125 113H49Z"/><path stroke={navy} strokeWidth="5" fill="none" d="M71 73V55a14 14 0 1 1 28 0V73"/><path fill={gold} d="M102 43H179L188 113H94Z"/><path fill="#fa7130" d="M164 43H179L188 113H158Z"/><path stroke={ivory} strokeWidth="6" fill="none" d="M119 55V36a14 14 0 1 1 28 0V55"/><path d="M121 79q13 15 26 0" stroke={navy} fill="none" strokeWidth="4"/></g>],
 'gen-sports':['mint','studio',<><path d="M34 113Q116 86 205 113M24 122H216" fill="none" stroke={ivory} strokeWidth="3"/><g className="cc-bounce"><Ball x={119} y={73} r={39}/></g></>],
 'gen-riddles':['iris','night',<g className="cc-hover"><path d="M104 94C104 76 83 76 83 51A37 37 0 0 1 157 51C157 75 136 78 136 94Z" fill={gold}/><path d="M113 91L105 53L120 62L135 53L127 91M100 33L95 43" fill="none" stroke={ivory} strokeWidth="5" strokeLinecap="round"/><rect x="104" y="92" width="32" height="21" rx="7" fill={ivory}/><path d="M104 102H136" stroke={navy} strokeWidth="4"/></g>],
 'gen-cars':['amber','city',<g><path className="cc-road" stroke={ivory} strokeDasharray="29 21" strokeWidth="3" d="M-100 126H340"/>
 <g className="cc-engine"><path fill={coral} stroke={navy} strokeWidth="4" d="M33 97L40 77L80 70L101 43H148L176 71L204 80V103H34Z"/><path fill="#8eeaf2" stroke={navy} strokeWidth="4" d="M86 70L105 48H145L168 70ZM126 49V70"/><path stroke={gold} strokeWidth="7" d="M37 85H53M186 85H203"/></g>
 {[72,167].map(x=><g key={x} transform={`translate(${x} 102)`}><circle r="19" fill={navy}/><circle r="11" fill={ivory}/><path className="cc-wheel" stroke="#566585" strokeWidth="5" d="M0 -10V10M-10 0H10"/></g>)}</g>],
 'wk-sports':['sea','city',<><path fill="#209663" d="M0 87H240V140H0Z"/><path stroke={ivory} fill="none" strokeWidth="4" d="M120 90V138M0 96H240M87 112a33 10 0 1 0 66 0a33 10 0 1 0-66 0"/><g className="cc-bounce"><Ball x={120} y={65} r={32}/></g></>],
 'wk-proverbs':['sand','dunes',<g className="cc-rock"><path d="M65 28H176L165 111H54Z" fill="#ffdc91" stroke="#984025" strokeWidth="4"/><path d="M62 29H184M50 108H171" stroke="#fff4c3" strokeWidth="14" strokeLinecap="round"/><path d="M85 52H147M76 69H137M89 85H140" stroke="#b46837" strokeWidth="5" strokeLinecap="round"/><circle cx="152" cy="89" r="15" fill="#c32f37"/><path d="M142 98L136 124L150 116L162 124L161 98" fill="#b52336"/></g>],
 'wk-general':['iris','studio',<g className="cc-hover"><path d="M83 39H172Q192 39 192 57V85Q192 101 171 101V118L144 101H83Z" fill={gold}/><path d="M61 27H133Q151 27 151 45V70Q151 87 134 87H98L71 105V87Q45 87 45 70V45Q45 27 61 27" fill={ivory}/>{[73,98,123].map((x,i)=><circle key={x} cx={x} cy="57" r="7" fill={navy} className="cc-dot" style={{animationDelay:i*.19+'s'}}/>)}</g>],
 'wk-classic':['red','studio',<>{theater}{film}</>],
 'wk-anime':['iris','city',<g className="cc-hover"><path d="M40 73Q120 0 200 64Q141 130 40 73" fill={ivory}/><circle cx="121" cy="65" r="33" fill={navy}/><circle cx="121" cy="65" r="27" fill={aqua}/><circle cx="121" cy="65" r="17" fill={navy}/><path d="M21 45L55 53L39 32L76 45Q140 7 215 66Q129 26 40 78Z" fill={navy}/><circle cx="134" cy="54" r="9" fill="white"/><circle cx="110" cy="77" r="4" fill="white"/></g>],
 'wk-wrestling':['red','studio',<g><path d="M24 95L107 68L218 94L126 125Z" fill={ivory}/><path d="M24 95L126 125L218 94V107L126 137L24 107Z" fill={navy}/><path stroke={navy} strokeWidth="8" d="M24 95V41M218 94V41M107 68V21M126 125V71"/>{[0,14,28].map(y=><path key={y} transform={`translate(0 ${y})`} d="M24 49L107 28L218 49L126 78Z" fill="none" stroke={y===14?ivory:coral} strokeWidth="3"/>)}<g className="cc-hover"><path fill={gold} stroke={navy} strokeWidth="3" d="M94 51L81 16L105 29L120 8L135 29L159 16L146 51Z"/></g></g>],
 'wk-foreign-art':['dusk','studio',<>{film}<g transform="translate(55 57)"><g className="cc-spin"><circle r="30" fill="#91a5c6" stroke={ivory} strokeWidth="4"/>{[0,72,144,216,288].map(a=><circle key={a} transform={`rotate(${a})`} cy="-17" r="7" fill={navy}/>)}</g></g></>],
 'gen-geography':['sea','studio',<g className="cc-hover"><circle cx="120" cy="67" r="50" fill="#1265bc" stroke="#b7fcff" strokeWidth="4"/><path fill="#6fe1a0" d="M76 45L99 24L122 19L118 36L101 42L96 53L110 61L97 71L86 64ZM98 74L118 69L132 80L119 109L107 99ZM131 42L151 31L164 49L146 52L160 69L145 89L129 73L136 61L122 52Z"/><g transform="rotate(-24 120 68)"><ellipse cx="120" cy="68" rx="83" ry="22" stroke={gold} strokeWidth="3" strokeDasharray="135 44" fill="none" className="cc-orbit"/></g></g>],
 'gen-capitals':['amber','city',<g><path d="M114 12H126L130 55L166 117H146Q120 75 94 117H74L110 55Z" fill={navy}/><path d="M99 58H141M86 85H154" stroke={gold} strokeWidth="6"/><path d="M120 26V9" stroke={navy} strokeWidth="4"/><path className="cc-plane" fill={ivory} d="M35 50L52 46L63 29L68 28L64 44L80 42Q89 45 80 49L63 52L69 67L63 68L51 54L35 56L27 46L31 45Z"/></g>],
 'gen-flags':['sea','hills',<Flag/>],
 'gen-old-flags':['sand','dunes',<><path d="M28 120V67H46V78H60V67H78V120M147 124V79H161V89H180V79H196V124" fill="#85452e"/><Flag old/></>],
 'spec-kuwait-general':['sea','waves',<g>{[77,115,151].map((x,i)=><g key={x}><path fill={ivory} d={`M${x-8} 112L${x} ${i===1?7:24}L${x+8} 112Z`}/>{i!==2&&<><circle cx={x} cy={i?65:72} r={i?23:15} fill="#1268a0" stroke={ivory} strokeWidth="2"/><path stroke={aqua} strokeWidth="6" d={i?'M94 60H136M95 71H135':'M64 69H90'}/></>}</g>)}<circle cx="115" cy="34" r="10" fill="#19c3bd" stroke={ivory} strokeWidth="2"/><path className="cc-wave" stroke="white" strokeWidth="3" d="M55 117H122M126 123H166"/></g>],
 'spec-kuwait-restaurants':['red','city',<g className="cc-hover"><path fill="#ffae44" d="M57 62C59 4 181 4 183 62ZM58 94H182Q182 119 158 119H82Q58 119 58 94"/><path stroke={ivory} strokeWidth="4" strokeLinecap="round" d="M90 41l4-2M117 31h5M146 39l4 3M132 49h4M105 50h4"/><rect x="51" y="78" width="138" height="20" rx="10" fill="#652631"/><path fill="#ffe958" d="M53 73H188L152 91L104 81L81 90Z"/><path stroke="#7bdf56" strokeWidth="11" strokeLinecap="round" fill="none" d="M58 68q11-10 22 0t22 0t22 0t22 0t22 0t15 0"/></g>],
 'spec-kuwait-location':['sea','city',<><path d="M41 87L85 74L149 89L195 73L215 117L155 128L86 111L28 124Z" fill={ivory}/><path d="M86 74L149 89L155 128L86 111Z" fill={aqua}/><path stroke="#4a85b2" strokeWidth="5" strokeDasharray="6 4" fill="none" className="cc-road" d="M49 103L82 96L124 104L181 87"/><g className="cc-bounce"><path d="M120 98C103 79 87 63 87 46A33 33 0 0 1 153 46C153 63 137 79 120 98Z" fill={coral}/><circle cx="120" cy="46" r="14" fill={ivory}/></g></>],
 'spec-kuwait-malls':['iris','city',<g><path fill="#ffe0ab" d="M38 116V60H202V116Z"/><path fill="#5a8eb7" d="M47 71H193V108H47Z"/>{[55,70,85,156,171,186].map(x=><path key={x} stroke={aqua} strokeWidth="9" d={`M${x} 76v27`}/>)}<path fill={navy} stroke={ivory} strokeWidth="6" d="M91 117V62A29 29 0 0 1 149 62V117"/><path className="cc-doors" d="M104 115V73H136V115" fill={aqua}/><circle cx="120" cy="52" r="10" fill={gold}/></g>],
 'spec-kuwait-cafes':['amber','city',cup],
 'spec-islamic-general':['mint','night',<><Minaret x={61} y={40}/><Minaret x={179} y={40}/><Dome x={120} y={73} size={1} fill="#08a77d"/><path className="cc-glint" fill={gold} d="M125 5a9 9 0 1 0 7 14a12 12 0 1 1-7-14"/></>],
 'spec-islamic-quran':['mint','studio',book],
 'spec-islamic-seerah':['sea','night',<><Minaret x={82} y={34}/><Dome x={138} y={75} size={.92} fill="#1fa46d"/><path d="M36 119H203V90H36Z" fill={ivory}/>{[53,75,97,119,141,163,185].map(x=><path key={x} fill="#166364" d={`M${x-7} 119V103q7-14 14 0V119Z`}/>)}</>],
 'spec-islamic-prophets':['sand','waves',ship],
 'spec-islamic-sahaba':['mint','dunes',<><path d="M54 110L113 29L184 110Z" fill="#ffe0a0"/><path d="M113 29L111 110H184Z" fill="#db863e"/><path fill={navy} d="M83 110L111 49V110"/><path fill="none" stroke={ivory} strokeWidth="3" d="M27 111L113 29L209 111"/>{[50,92,134,177].map((x,i)=><g key={x} transform={`translate(${x} ${i%2?17:30})`}><g className="cc-glint">{star}</g></g>)}</>],
 'spec-foreign-marvel':['red','studio',<g className="cc-hover"><path d="M91 9L122 36L166 15L160 44L220 48L180 74L208 109L150 96L129 130L102 105L48 127L65 86L20 65L68 49L45 16L94 36Z" fill={gold} stroke={navy} strokeWidth="4"/><path d="M125 23L80 80H114L102 117L164 55H131L148 23Z" fill={ivory} stroke={navy} strokeWidth="5"/></g>],
 'spec-foreign-got':['dusk','hills',<><path fill={navy} d="M24 120V76H41V85H56V76H73V120M164 120V62H178V71H192V62H210V120"/><g className="cc-hover"><path fill={gold} stroke="#ffe6a1" strokeWidth="4" d="M72 101L56 37L95 65L120 24L145 65L184 37L168 101Z"/><path fill="#cc601d" d="M74 90H166V101H74Z"/><path d="M120 55L133 73L120 91L107 73Z" fill="#923150" stroke={ivory} strokeWidth="3"/></g></>],
 'spec-foreign-twd':['fog','night',<g><path fill="#101926" d="M0 106L75 89L124 100L180 91L240 104V140H0M44 109L51 64L23 44L52 55L57 24L59 78L82 49L60 89L63 109Z"/><path fill="#746b61" d="M88 140L139 99H151L153 140"/><path stroke="#fbdf99" strokeWidth="3" strokeDasharray="7 7" d="M145 100L122 140"/><path stroke={navy} strokeWidth="6" d="M184 113L171 57"/><path fill="#d8563e" stroke={ivory} strokeWidth="3" d="M147 76L164 24L204 65Z"/><path d="M170 42L174 54M176 60l1 3" stroke={ivory} strokeWidth="5"/></g>],
 'spec-foreign-peaky':['fog','city',<g className="cc-hover"><path fill={navy} d="M61 124L75 103L110 88H136L165 106L176 124Z"/><path fill={ivory} d="M99 92H147L124 125Z"/><path fill="#973537" d="M108 98L124 104L140 98V114L124 108L108 114Z"/><path fill="#373441" stroke={navy} strokeWidth="4" d="M44 76Q70 12 136 23Q192 32 186 74L128 86L81 81Z"/><path fill={navy} d="M32 79L140 63L184 71L91 88Z"/><path d="M54 66Q110 6 161 36M117 25Q107 47 108 59M63 59L168 46" fill="none" stroke="#998b77" strokeDasharray="4 4" strokeWidth="3"/></g>],
 'spec-foreign-bb':['mint','studio',<g><path fill="#b9fff2" stroke={ivory} strokeWidth="4" d="M103 21H137V54L170 105Q173 116 160 116H80Q67 116 70 105L103 54Z"/><path fill="#11965e" d="M96 75Q107 68 120 74T146 75L164 104Q168 111 157 111H80Q72 111 78 104Z"/><path stroke={ivory} strokeWidth="9" strokeLinecap="round" d="M98 20H142"/>{[103,117,134].map((x,i)=><circle key={x} cx={x} cy="98" r={i+4} fill="#b2fc67" className="cc-bubble" style={{animationDelay:-i*.8+'s'}}/>)}</g>],
 'spec-turkish-general':['amber','waves',<><Minaret x={44} y={44}/><Dome x={86} y={72} size={.6} fill="#335979"/><path d="M138 97V46H170V97M130 46L154 9L178 46" fill="#733c49"/><path d="M133 54H175M37 99H189" stroke={ivory} strokeWidth="5"/><path fill={gold} d="M149 63H159V77H149Z"/></>],
 'spec-turkish-ertugrul':['sand','hills',<g><path fill={navy} d="M0 116L146 97L240 116V140H0"/><path d="M140 117V78Q123 83 105 66L81 81L65 75L70 63L102 30L100 11L122 27Q166 28 182 117Z" fill="#5a2931"/><path d="M115 30Q164 14 192 75L166 68L192 99L169 92Z" fill={navy}/><circle cx="105" cy="47" r="4" fill={ivory}/><path fill="none" stroke={gold} strokeWidth="4" d="M81 54L94 71L147 47"/><path className="cc-flag" d="M136 33L189 39L164 49L196 64L153 57Z" fill="#b8492d"/></g>],
 'spec-turkish-osman':['dusk','hills',<g><path fill="#df9f63" d="M43 108V47H56V60H69V47H83V75H102V31H115V43H126V31H139V75H158V47H171V60H184V47H197V108Z"/><path d="M102 110V92A18 18 0 0 1 138 92V110M58 76H68V96H58M172 76H182V96H172" fill={navy}/><path d="M120 41V9" stroke={ivory} strokeWidth="3"/><path className="cc-flag" d="M121 9L155 15L121 23Z" fill={coral}/></g>],
 'spec-turkish-cukur':['red','city',<g><path d="M0 0L71 41V110L16 140H0ZM240 3L175 45V110L227 140H240Z" fill={navy}/><path stroke={gold} strokeWidth="6" d="M24 41L46 51M24 63L46 73M197 52L224 42M197 74L224 64"/><path fill="none" stroke={navy} strokeWidth="2" d="M37 28Q107 84 211 18M41 22Q143 51 201 27"/><path d="M106 108L61 140H185L136 108" fill="#dd4c44"/><g className="cc-glint" fill={ivory}><circle cx="99" cy="51" r="4"/><circle cx="131" cy="48" r="4"/><circle cx="165" cy="39" r="4"/></g></g>],
 'spec-turkish-esref-ruya':['iris','night',<g><path stroke="#193a43" fill="none" strokeWidth="6" d="M132 49L95 126M111 92Q89 74 75 88Q95 112 111 92M111 94Q144 66 169 81Q155 109 111 94"/><g className="cc-rock"><path fill="#ab164c" d="M81 43Q93 17 126 24Q139 14 160 35Q166 75 119 84Q84 77 81 43"/><path fill="#ff536b" d="M81 43Q104 35 127 68Q93 71 81 43M103 30Q124 12 147 34L128 53Z"/><path fill="#f42a4e" d="M159 30Q169 74 103 77Q108 54 159 30"/></g></g>],
 'spec-anime-general':['iris','waves',<g><path d="M16 96L101 23L182 96" fill="#3e4091"/><path fill={ivory} d="M66 53L101 23L137 56L114 49L103 62L92 47Z"/><path d="M36 54Q39 63 44 70M194 88Q188 71 201 61" stroke="#ffaed6" strokeWidth="8" strokeLinecap="round"/><g className="cc-cloud" fill="#ffc8ce"><ellipse cx="120" cy="67" rx="7" ry="4"/><ellipse cx="19" cy="32" rx="6" ry="3"/><ellipse cx="155" cy="30" rx="5" ry="3"/></g></g>],
 'spec-anime-onepiece':['sea','waves',<>{ship}<path className="cc-wave" d="M0 110Q15 97 30 110T60 110T90 110T120 110T150 110T180 110T210 110T240 110" fill="none" stroke={ivory} strokeWidth="5"/></>],
 'spec-anime-pokemon':['mint','hills',<g className="cc-rock"><path d="M83 59Q90 22 117 17Q144 10 161 59L151 68L133 55L119 72L100 55L86 65Z" fill={ivory}/><path d="M78 74L98 62L118 82L137 62L153 76L164 66Q170 121 120 121Q79 121 78 74" fill={ivory}/><g fill="#49a96a"><ellipse cx="117" cy="38" rx="13" ry="11"/><circle cx="90" cy="89" r="9"/><ellipse cx="141" cy="98" rx="13" ry="10"/></g><path fill={gold} d="M180 26L156 53L173 50L165 70L196 37H180Z"/></g>],
 'spec-anime-characters':['amber','night',<g className="cc-hover"><path fill={ivory} d="M64 21L95 38Q120 30 145 38L176 21L169 80Q154 107 120 120Q86 107 71 80Z"/><path fill={coral} d="M73 34L91 43L76 57ZM167 34L149 43L164 57ZM120 42L130 56L120 70L110 56ZM80 80L107 92L96 94ZM160 80L133 92L144 94Z"/><path fill={navy} d="M79 59Q104 60 111 80Q87 78 79 59M161 59Q136 60 129 80Q153 78 161 59M111 95H129L120 104Z"/></g>]
};

export function CategoryCover({id}:{id:string}){
 const mark=coverSymbols[id];
 const palette=Object.keys(colors) as Theme[];
 const generated:Art=[palette[Array.from(id).reduce((n,c)=>n+c.charCodeAt(0),0)%palette.length],'studio',<g className='cc-hover'><circle cx='120' cy='70' r='51' fill={ivory} /><text x='120' y='92' fontSize='63' textAnchor='middle'>{mark}</text></g>];
 const [theme,scene,subject]=art[id] ?? (mark?generated:art['gen-knowledge']);
 const [top,bottom]=colors[theme];
 const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   const el=ref.current;
   if (!el || !('IntersectionObserver' in window)) return;
   const observer=new IntersectionObserver(([entry])=>el.classList.toggle('cc-paused',!entry.isIntersecting));
   observer.observe(el);
   return ()=>observer.disconnect();
 },[]);
 return <div ref={ref} data-cover={id} aria-hidden="true" className="category-cover" style={{background:`linear-gradient(160deg,${top},${bottom})`}}>
   <svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMid slice" focusable="false">
     <Background scene={scene} theme={theme}/>
     <g className="cc-subject">{subject}</g>
   </svg>
 </div>
}
