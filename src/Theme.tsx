import {useSyncExternalStore} from 'react';
import {Sun,Moon} from 'lucide-react';
export function read<T>(key:string,fallback:T):T{
  try{return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback}catch{return fallback}
}
export function write(key:string,value:unknown){
  try{localStorage.setItem(key,JSON.stringify(value))}catch{}
}
const root=document.documentElement;
root.dataset.theme=read<string>('diwana:theme','light')==='dark'?'dark':'light';
function subscribe(fn:()=>void){
  window.addEventListener('diwana-theme',fn);
  return ()=>window.removeEventListener('diwana-theme',fn);
}
export const useDark=()=>useSyncExternalStore(subscribe,()=>root.dataset.theme==='dark');
export function ThemeSwitch(){
  const dark=useDark();
  const label=dark?'الوضع الفاتح':'الوضع الداكن';
  return <button type="button" className="dw-switch" title={label} aria-label={label} onClick={()=>{
    root.dataset.theme=dark?'light':'dark';
    write('diwana:theme',root.dataset.theme);
    window.dispatchEvent(new Event('diwana-theme'));
  }}>{dark?<Sun/>:<Moon/>}</button>
}

