import { get, put, BlobPreconditionFailedError } from '@vercel/blob';
import { turnClock } from '../lib/turnClock.js';
import { createHash, randomUUID } from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';

import extra from '../lib/challenges.js';
import { count, categoriesPerGame } from '../lib/questionCycle.js';

import extraTen from '../lib/extraTen.js';
import variety from '../lib/variety.js';
import { topics } from '../lib/topics.js';

const originals = [
  {
    title: 'عدّد الفائزين بالكرة الذهبية للرجال من ١٩٩٨ إلى ٢٠٠٧ شاملًا',
    answers: ['زين الدين زيدان','رونالدو البرازيلي','رونالدينيو','كاكا','لويس فيغو','ريفالدو','مايكل أوين','فابيو كانافارو','أندري شيفتشينكو','بافل نيدفيد'],
    traps: ['ليونيل ميسي','كريستيانو رونالدو','جورج ويا','تييري هنري']
  },
  {
    title: 'عدّد الأندية التي أنهت الدوري الإنجليزي الممتاز ضمن أول ١٠ مراكز في موسم ٢٠٢٣–٢٠٢٤',
    answers: ['مانشستر سيتي','أرسنال','ليفربول','مانشستر يونايتد','تشيلسي','توتنهام','نيوكاسل','أستون فيلا','وست هام','كريستال بالاس'],
    traps: ['إيفرتون','فولهام','بورنموث','برايتون']
  },
  {
    title: 'عدّد أعلى ١٠ سلاسل خدمة سريعة بمبيعات أمريكا في ٢٠٢٣ حسب QSR، بما فيها المقاهي',
    answers: ['ماكدونالدز','ستاربكس','برغر كينغ','صب واي','دومينوز','دانكن','تاكو بيل','وينديز','تشيبوتلي','تشيك فيليه'],
    traps: ['كنتاكي','بيتزا هت','بوبايس','بانيرا بريد']
  },
  {
    title: 'خمّن المناطق السكنية العشر المختارة من محافظة حولي في الكويت',
    answers: ['السالمية','حولي','الجابرية','مشرف','الرميثية','بيان','سلوى','الشعب','حطين','الزهراء'],
    traps: ['العديلية','قرطبة','الدسمة','اليرموك']
  },
  {
    title: 'عدّد عواصم الدول العشر التي انضمت للاتحاد الأوروبي في مايو ٢٠٠٤',
    answers: ['براغ','بودابست','وارسو','نيقوسيا','فاليتا','ريغا','تالين','براتيسلافا','فيلنيوس','ليوبليانا'],
    traps: ['بوخارست','صوفيا','زغرب','فيينا']
  },
  {
    title: 'خمّن ١٠ أشكال مختارة من الباستا الإيطالية غير المحشوّة',
    answers: ['سباغيتي','بيني','فيتوتشيني','فوسيلي','لينغويني','فارفالي','ريغاتوني','تاليياتيلي','بوكاتيني','بابارديلّي'],
    traps: ['رافيولي','تورتيليني','أنيولوتي','كابيلّيتي']
  },
  {
    title: 'عدّد الدول الأعضاء في جامعة الدول العربية والواقعة في قارة أفريقيا',
    answers: ['مصر','المغرب','تونس','الجزائر','ليبيا','السودان','الصومال','موريتانيا','جيبوتي','جزر القمر'],
    traps: ['اليمن','تشاد','إريتريا','جنوب السودان']
  },
  {
    title: 'عدّد العناصر الكيميائية التي أعدادها الذرية من ١ إلى ١٠',
    answers: ['الأكسجين','الهيدروجين','الكربون','الهيليوم','النيتروجين','النيون','الليثيوم','الفلور','البورون','البيريليوم'],
    traps: ['الحديد','الكالسيوم','المغنيسيوم','الصوديوم']
  },
  {
    title: 'عدّد أفلام عالم مارفل السينمائي (MCU) التي عُرضت بأمريكا من مايو ٢٠١٦ إلى نهاية أبريل ٢٠١٩',
    answers: ['Avengers: Endgame','Avengers: Infinity War','Black Panther','Captain America: Civil War','Doctor Strange','Captain Marvel','Thor: Ragnarok','Spider-Man: Homecoming','Guardians of the Galaxy Vol. 2','Ant-Man and the Wasp'],
    traps: ['Avengers: Age of Ultron','Deadpool','Spider-Man: Far From Home','Ant-Man']
  },
  {
    title: 'عدّد المسلسلات التي فازت بإيمي أفضل مسلسل درامي من دورة ٢٠٠٦ إلى دورة ٢٠٢٤',
    answers: ['Breaking Bad','Game of Thrones','The Crown','Succession','Shōgun','Mad Men','The Sopranos','Homeland','The Handmaid’s Tale','24'],
    traps: ['Better Call Saul','Lost','Stranger Things','House of Cards']
  }
];
// A referee may reconnect to a room created before the new bank was released.
const legacy = originals.map((q,i)=>[q,...extra[i]]);
const rounds = [...variety,...extraTen].map((qs,i)=>originals[i] ? [originals[i],...qs] : qs);

function questionFor(state: Room, round = state.round) {
  return (state.bank ? rounds : legacy)[state.categories[round]][state.ids?.[round] ?? 0];
}

type Room = {
  host: string; invite: string; judge?: string; expires: number;
  phase: 'waiting' | 'ready' | 'playing' | 'finished';
  bank?: number; masks?: number[]; ids?: number[]; categories: number[]; names: string[]; round: number; version: number;
  deadlines: [number, number];
  carriedScores?: number[];
  picks: { version?: number; trap?: boolean; index: number; team: number; round: number }[];
};

function alternatives(state: Room) {
  const {round, categories, ids, masks} = state;
  const current = ids?.[round] ?? 0;
  const mask = masks?.[round] ?? 0;
  // Stable throughout a question, including polling and referee reconnects.
  const seed = createHash('sha256').update([state.judge,round,current,mask].join(':')).digest();
  const pool = Array.from({length:count}, (_,i)=>i).filter(i=>i!==current);
  for (let i=pool.length-1;i>0;i--) {
    const j=seed[i%seed.length]%(i+1);
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  const category = categories[round];
  const questions = (state.bank ? rounds : legacy)[category];
  const seen = (id:number)=>!!(Math.floor(mask / 2 ** id) % 2);
  const used = new Set([topics[category][current]]);
  const selected:number[] = [];
  // Prioritize unseen titles and choose distinct themes within each tier.
  for (const replay of [false,true]) {
    for (const diverse of [true,false]) {
      for (const id of pool) {
        if (selected.length===4) break;
        const topic=topics[category][id];
        if (seen(id)!==replay || selected.includes(id) || (diverse && used.has(topic))) continue;
        selected.push(id);
        used.add(topic);
      }
    }
  }
  return selected.map(id=>({id,title:questions[id].title,seen:seen(id)}));
}

const turnDuration = 30_000;
function startTurns(team = 0): [number, number] {
  const now = Date.now();
  const firstEnd = now + turnDuration;
  if (team === 1) return [now, firstEnd];
  return [firstEnd, firstEnd + turnDuration];
}
const deductions = [200, 300, 400, 500];
function scoresFor(state: Room) {
  const scores = [...(state.carriedScores ?? [0, 0])];
  for (const pick of state.picks) {
    scores[pick.team] += pick.trap ? -deductions[pick.index] : (pick.index + 1) * 100;
  }
  return scores;
}

// Bound the stored snapshot to one round, even in a ten-category game.
function encodeRoom(state: Room) {
  const { picks, ...room } = state;
  return JSON.stringify({
    ...room,
    moves: picks.map(p => [p.index, p.team, p.trap ? 1 : 0, p.version ?? 0])
  });
}

function decodeRoom(saved: Room & { moves?: number[][] }): Room {
  const { moves, ...room } = saved;
  if (moves) {
    room.picks = moves.map(([index, team, trap, version]) => ({
      index, team, trap: Boolean(trap), version, round: room.round
    }));
  } else {
    // Older rooms retained the complete history. Carry earlier points forward once.
    const previous = room.picks.filter(p => p.round < room.round);
    room.carriedScores = scoresFor({...room, picks: previous});
    room.picks = room.picks.filter(p => p.round === room.round);
  }
  return room;
}

const validKey = (key: unknown) => typeof key === 'string' && /^[a-f0-9-]{36}$/.test(key);

export default async function handler(req: IncomingMessage & {body: any}, res: ServerResponse) {
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Content-Type','application/json');
  function send(code: number, data: unknown) {
    res.statusCode = code;
    res.end(JSON.stringify(data));
  }
  if (req.method !== 'POST' || !req.headers['content-type']?.startsWith('application/json')) return send(405,{});
  const { action, room, key, invite, version, index, team, names, categories, ids, history } = req.body || {};
  if (!validKey(room) || !validKey(key)) return send(400,{});
  const path = 'referee/' + room + '.json';
  const options = {access:'private' as const, addRandomSuffix:false, contentType:'application/octet-stream'};
  try {
    if (action === 'create') {
      if (!Array.isArray(categories) || categories.length !== categoriesPerGame ||
          new Set(categories).size !== categories.length ||
          categories.some(id => !Number.isInteger(id) || id < 0 || id >= rounds.length)) return send(400,{});
      if (!Array.isArray(names) || names.length !== 2 || names[0] === names[1] ||
          !names.every(n => typeof n === 'string' && n.trim() && n.length <= 22)) return send(400,{});
      if (ids !== undefined && (!Array.isArray(ids) || ids.length !== categories.length ||
          ids.some(n => !Number.isInteger(n) || n < 0 || n >= count))) return send(400,{});
      if (history !== undefined && (!Array.isArray(history) || history.length !== categories.length ||
          history.some(n=>!Number.isSafeInteger(n) || n<0 || n>=2 ** count))) return send(400,{});
      const opening = req.body.openingScores ?? [0,0];
      if (!Array.isArray(opening) || opening.length !== 2 ||
          !opening.every(n=>Number.isSafeInteger(n) && n>=0 && n<=10000000)) return send(400,{});
      const masks = categories.map((_:number,i:number)=>Number(BigInt(history?.[i] ?? 0) | (1n << BigInt(ids?.[i] ?? 0))));
      const initial: Room = {
        host:key, invite:randomUUID(), expires:Date.now()+4*3600000,
        phase:'waiting', carriedScores:[opening[0],opening[1]], bank:2, names, categories, ids, masks, round:0, version:0, deadlines:[0,0], picks:[]
      };
      await put(path,encodeRoom(initial),options);
      return send(200,{invite:initial.invite});
    }
    const current = await get(path,{access:'private',useCache:false});
    if (!current || !current.stream) return send(404,{});
    const state = decodeRoom(await new Response(current.stream).json());
    state.deadlines ??= [0,0];
    // A game saved before automatic turns may have only one clock set.
    if (state.phase === 'playing' && !state.deadlines[1]) {
      const firstEnd = state.deadlines[0] || Date.now() + turnDuration;
      state.deadlines = [firstEnd, firstEnd + turnDuration];
      await put(path,encodeRoom(state),{...options,allowOverwrite:true,ifMatch:current.blob.etag});
      return send(409,{});
    }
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
        state.phase = 'playing';
        state.deadlines = startTurns();
      } else if (judge && state.phase === 'playing') {
        const last = state.picks.at(-1);
        const now = Date.now();
        const active = turnClock(state.deadlines[0], turnDuration, now).team;
        if (action === 'replace') {
          if (!alternatives(state).some(option=>option.id===index)) return send(400,{});
          state.ids ??= state.categories.map(()=>0);
          state.masks ??= state.ids.map(id=>2 ** id);
          const mask = state.masks[state.round];
          const bit = 1n << BigInt(index);
          state.masks[state.round] = mask === 2 ** count - 1 ? Number(bit) : Number(BigInt(mask) | bit);
          state.ids[state.round] = index;
          state.carriedScores = scoresFor(state);
          state.picks = [];
          state.deadlines = startTurns(active);
        } else if (action === 'restartTurn' && (team === 0 || team === 1)) {
          // Starting the first team also schedules the automatic handoff.
          state.deadlines = startTurns(team);
        } else if (action === 'endTurn' && team === active) {
          state.deadlines = startTurns(1 - active);
        } else if (action === 'award' || action === 'trap') {
          if (team !== active) return send(409,{});
          const trap = action === 'trap';
          const size = trap ? deductions.length : questionFor(state).answers.length;
          if (!Number.isInteger(index) || index < 0 || index >= size) return send(400,{});
          if (state.picks.some(p => p.round === state.round && !!p.trap === trap && p.index === index)) return send(409,{});
          state.picks.push({index,team,round:state.round,trap,version:state.version+1});
          state.deadlines = startTurns(1 - active);
        } else if (action === 'undo' && last?.round === state.round) {
          state.picks.pop();
          // Undo the handoff only when the referee hasn't subsequently changed turns.
          if (last.version === state.version && active === 1 - last.team) {
            state.deadlines = startTurns(last.team);
          }
        } else if (action === 'next') {
          if (state.round + 1 === state.categories.length) {
            state.phase = 'finished';
          } else {
            state.carriedScores = scoresFor(state);
            state.picks = [];
            state.round++;
            state.deadlines = startTurns();
          }
        } else return send(400,{});
      } else return send(403,{});
    }
    if (action !== 'read' && !(action === 'join' && judge)) {
      state.version++;
      await put(path,encodeRoom(state),{...options,allowOverwrite:true,ifMatch:current.blob.etag});
    }
    const scores = scoresFor(state);
    const category = state.categories[state.round];
    const question = questionFor(state);
    const shown = host && (state.phase === 'playing' || state.phase === 'finished')
      ? state.categories.slice(0,state.round+1).map((id,i)=>[id,state.ids?.[i] ?? 0]) : undefined;
    const open = state.phase === 'playing';
    const cards = open ? question.answers.map((answer,i) => {
      const pick = state.picks.find(p=>!p.trap && p.round===state.round && p.index===i);
      return {answer:pick || state.judge===key ? answer : null, team:pick?.team ?? null};
    }) : [];
    const traps = open && state.judge === key ? question.traps.map((answer,i) => ({
      answer, penalty:deductions[i],
      team:state.picks.find(p=>p.trap && p.round===state.round && p.index===i)?.team ?? null
    })) : undefined;
    // Return only public scoring events. Never send trap names or unused answers.
    const reveals = host ? state.picks.filter(p => p.version).map(p => ({
      id:p.version, team:p.team, round:p.round,
      points:p.trap ? -deductions[p.index] : (p.index + 1) * 100,
      slot:p.trap ? null : p.index,
      answer:p.trap ? null : questionFor(state,p.round).answers[p.index]
    })) : undefined;
    send(200,{phase:state.phase, shown, masks:shown && state.masks?.slice(0,shown.length),
      options:open && judge ? alternatives(state) : undefined, reveals, traps, turnDuration, deadlines:state.deadlines, serverTime:Date.now(), version:state.version, names:state.names, scores,
      title:open ? question.title : '', round:state.round, category, count:state.categories.length, cards});
  } catch (err) {
    if (err instanceof BlobPreconditionFailedError) return send(409,{reason:'write-conflict'});
    send(503,{});
  }
}
