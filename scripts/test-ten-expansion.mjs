import assert from 'node:assert/strict';
import banks from '../lib/extraTen.js';
import { topics } from '../lib/topics.js';
import { count } from '../lib/questionCycle.js';
assert.equal(banks.length,12);
const titles=new Set();
for (const [index,bank] of banks.entries()) {
  assert.equal(bank.length,count);
  assert.equal(topics[index+11].length,count);
  for (const {title,answers,traps} of bank) {
    assert(!titles.has(title),title);
    titles.add(title);
    assert.equal(answers.length,10,title);
    assert.equal(traps.length,4,title);
    const words=[...answers,...traps];
    assert(words.every(word=>word.trim() && !word.includes('_')),title);
    assert.equal(new Set(words).size,14,title);
    const match=title.match(/(ما فيها|فيها) حرف «(.)»/);
    if (match) {
      const accepts=word=>word.includes(match[2])===(match[1]==='فيها');
      assert(answers.every(accepts) && !traps.some(accepts),title);
    }
  }
}
console.log(titles.size,'unique boards verified');
