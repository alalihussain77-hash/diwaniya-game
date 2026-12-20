import assert from 'node:assert/strict';
import {additions,clipIds,photoIndex,extraPools} from '../src/data/quizExpansion';
import {INITIAL_CATEGORIES} from '../src/data/categories';
import {get100CategoryQuestions} from '../src/data/hundredQuestionsBank';
const all=new Set<string>();
assert.equal(new Set(INITIAL_CATEGORIES.map(c=>c.id)).size,INITIAL_CATEGORIES.length);
assert.equal(extraPools.size,75);
for(const cat of additions){
 const pool=get100CategoryQuestions(cat.id,cat.name);
 assert.equal(pool.length,50,cat.name);
 assert.equal(new Set(pool.map(q=>[q.question,q.imageUrl,clipIds.get(q.id),photoIndex.get(q.id)].join('|'))).size,50,cat.name);
 for(const points of [200,400,600])assert.ok(pool.filter(q=>q.points===points).length>=16);
 for(const q of pool){
 assert.ok(q.id&&!all.has(q.id));all.add(q.id);
 assert.ok(q.question.trim()&&q.correctAnswer.trim()&&!q.question.includes('undefined'));
 const v=clipIds.get(q.id);
 if(v)assert.match(v,/^[\w-]{11}$/);
 const photo=photoIndex.get(q.id);
 if(photo)assert.equal(new URL(photo).protocol,'https:');
 }
}
console.log('categories',additions.length,'general',additions.filter(c=>c.type==='general').length,'questions',all.size,'photos',new Set(photoIndex.values()).size,'videos',new Set(clipIds.values()).size);
