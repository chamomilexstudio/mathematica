const assert = require('node:assert/strict');
const P = require('./practice.js');
// Parser accepts the forms a learner types and agrees on their value.
const same = (a, b) => assert.deepEqual(P.parse(a), P.parse(b), `${a} vs ${b}`);
same('1/2', '0.5'); same('2/4', '0.5'); same('1 1/2', '3/2'); same('-1 1/2', '-3/2'); same('1,200', '1200'); same('40%', '40'); same('x = 4', '4'); same('−3', '-3'); same('.25', '1/4');
for (const bad of ['', 'abc', '1/0', '3/', '1..2']) assert.equal(P.parse(bad), null, bad);
// Every generator, many times: its own answer is accepted, a nearby wrong answer is not, and there are steps.
let seed = 7; P.setRandom(() => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646);
for (const t of P.TOPICS) {
  for (let i = 0; i < 400; i++) {
    const p = P.generate(t.id);
    assert.ok(p.prompt && p.steps.length >= 2, `${t.id}: prompt and steps`);
    assert.ok(!/NaN|undefined|Infinity/.test(p.prompt + p.steps.join(' ')), `${t.id}: clean text: ${p.prompt} ${p.steps.join(' ')}`);
    assert.equal(P.check(P.answerText(p), p).ok, true, `${t.id}: own answer ${P.answerText(p)} for ${p.prompt}`);
    const wrong = p.tolerance ? String(p.value + 1) : P.fmt(P.Q(p.answer.n + p.answer.d, p.answer.d));
    assert.equal(P.check(wrong, p).ok, false, `${t.id}: wrong answer rejected`);
  }
}
// Displayed answers are accepted too (decimals, mixed numbers).
for (const t of P.TOPICS) for (let i = 0; i < 200; i++) { const p = P.generate(t.id); assert.equal(P.check(P.display(p), p).ok, true, `${t.id}: display ${P.display(p)}`); }
// Lowest terms are required where the question asks for them.
P.setRandom(() => 0.3); const s = P.generate('simplify');
const [n, d] = P.answerText(s).split('/').map(Number);
assert.equal(P.check(`${n * 2}/${d * 2}`, s).reason, 'not-lowest');
// Independent spot checks of arithmetic the generators rely on.
assert.deepEqual(P.Q(6, -8), { n: -3, d: 4 });
console.log(`Practice: ${P.TOPICS.length} topics × 400 generated problems checked; parser and lowest-terms rule passed.`);
