import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

const rounds = [
  {
    title: 'عدّد لاعبين فازوا بالكرة الذهبية للرجال',
    answers: ['ليونيل ميسي','كريستيانو رونالدو','كريم بنزيما','لوكا مودريتش','زين الدين زيدان','رونالدينيو','كاكا','ريفالدو','أندري شيفتشينكو','بافل نيدفيد']
  },
  {
    title: 'عدّد دولاً عربية تقع في قارة أفريقيا',
    answers: ['مصر','المغرب','تونس','الجزائر','ليبيا','السودان','الصومال','موريتانيا','جيبوتي','جزر القمر']
  },
  {
    title: 'عدّد منتخبات وصلت إلى نهائي كأس العالم للرجال',
    answers: ['الأرجنتين','فرنسا','البرازيل','ألمانيا','إيطاليا','إسبانيا','إنجلترا','هولندا','كرواتيا','المجر']
  }
];

type Room = {
  host: string; invite: string; judge?: string; expires: number;
  phase: 'waiting' | 'ready' | 'playing' | 'finished';
  names: string[]; round: number; version: number;
  picks: { index: number; team: number; round: number }[];
};

const validKey = (key: unknown) => typeof key === 'string' && /^[a-f0-9-]{36}$/.test(key);

export default async function handler(req: IncomingMessage & {body: any}, res: ServerResponse) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Content-Type','application/json');
  function send(code: number, data: unknown) {
    res.statusCode = code;
    res.end(JSON.stringify(data));
  }
  if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return send(405,{});
  const { action, room, key, invite, version, index, team, names } = req.body || {};
  if (!validKey(room) || !validKey(key)) return send(400,{});
  const path = 'referee/' + room + '.json';
  const options = {access:'private' as const, addRandomSuffix:false, contentType:'application/json'};
  try {
    if (action === 'create') {
      const initial: Room = {
        host:key, invite:randomUUID(), expires:Date.now()+4*3600000,
        phase:'waiting', names:['الفريق الأول','الفريق الثاني'], round:0, version:0, picks:[]
      };
      await put(path,JSON.stringify(initial),options);
      return send(200,{invite:initial.invite});
    }
    const current = await get(path,{access:'private',useCache:false});
    if (!current || !current.stream) return send(404,{});
    const state: Room = await new Response(current.stream).json();
    if (state.expires < Date.now()) return send(410,{});
    const host = key === state.host;
    const judge = key === state.judge;
    if (action === 'join' && !judge) {
      if (host || state.judge || !validKey(invite) || invite !== state.invite) return send(403,{});
      state.judge = key;
      state.invite = '';
      state.phase = 'ready';
    } else if (!host && !judge) {
      return send(403,{});
    } else if (action !== 'read' && action !== 'join') {
      if (version !== state.version) return send(409,{});
      if (host && action === 'start' && state.phase === 'ready') {
        if (!Array.isArray(names) || names.length !== 2 || !names.every(n => typeof n === 'string' && n.trim() && n.length <= 22)) return send(400,{});
        state.names = names;
        state.phase = 'playing';
      } else if (judge && state.phase === 'playing') {
        const last = state.picks.at(-1);
        if (action === 'award' && Number.isInteger(index) && index >= 0 && index < 10 && [0,1].includes(team)) {
          if (state.picks.some(p => p.round === state.round && p.index === index)) return send(409,{});
          state.picks.push({index,team,round:state.round});
        } else if (action === 'undo' && last?.round === state.round) {
          state.picks.pop();
        } else if (action === 'next') {
          if (state.round + 1 === rounds.length) state.phase = 'finished';
          else state.round++;
        } else return send(400,{});
      } else return send(403,{});
    }
    if (action !== 'read' && !(action === 'join' && judge)) {
      state.version++;
      await put(path,JSON.stringify(state),{...options,allowOverwrite:true,ifMatch:current.blob.etag});
    }
    const scores = [0,0];
    for (const p of state.picks) scores[p.team] += (p.index + 1) * 100;
    const question = rounds[state.round];
    const open = state.phase === 'playing';
    const cards = open ? question.answers.map((answer,i) => {
      const pick = state.picks.find(p=>p.round===state.round && p.index===i);
      return {answer:pick || state.judge===key ? answer : null, team:pick?.team ?? null};
    }) : [];
    send(200,{phase:state.phase, version:state.version, names:state.names, scores,
      title:open ? question.title : '', round:state.round, count:rounds.length, cards});
  } catch (err) {
    if (err instanceof BlobPreconditionFailedError) return send(409,{});
    send(503,{});
  }
}
