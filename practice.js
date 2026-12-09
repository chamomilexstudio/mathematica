"use strict";
/* Mathematica practice: generated problems along a foundations path, checked exactly.
   Answers are kept as fractions (numerator/denominator) so 0.5, 1/2 and 2/4 are all accepted.
   No storage, accounts or network. Run `node test-practice.js` to check every generator. */

/* ---------- exact arithmetic ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
function Q(n, d = 1) { if (d === 0) throw new RangeError('zero denominator'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; }
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const eq = (a, b) => a.n === b.n && a.d === b.d;
const fmt = q => q.d === 1 ? String(q.n) : `${q.n}/${q.d}`;
function mixed(q) { if (q.d === 1 || Math.abs(q.n) < q.d) return fmt(q); const s = q.n < 0 ? '-' : '', n = Math.abs(q.n); return `${s}${Math.floor(n / q.d)} ${n % q.d}/${q.d}`; }
const num = x => Number.isInteger(x) ? x.toLocaleString('en-US') : String(x);

/* Parse what a learner types: 7, -3, 2.5, 3/4, 1 1/2, 1,200, 40%, x = 4 */
function parse(text) {
  if (typeof text !== 'string') return null;
  let s = text.trim().toLowerCase().replace(/^[a-z]\s*=\s*/, '').replace(/,/g, '').replace(/\s*%$/, '').replace(/−/g, '-');
  if (!s) return null;
  let m = s.match(/^(-?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (m) { const w = +m[2], n = +m[3], d = +m[4]; if (!d) return null; const q = Q(w * d + n, d); return m[1] ? Q(-q.n, q.d) : q; }
  m = s.match(/^(-?\d+)\s*\/\s*(-?\d+)$/);
  if (m) return +m[2] === 0 ? null : Q(+m[1], +m[2]);
  m = s.match(/^(-?)(\d*)\.(\d+)$/);
  if (m) { const places = m[3].length; if (places > 9) return null; const n = +((m[2] || '0') + m[3]); return Q(m[1] ? -n : n, 10 ** places); }
  m = s.match(/^-?\d+$/);
  if (m) return Q(+s);
  return null;
}

/* A problem's answer is exact (q) or, when rounding is asked for, a number with a tolerance. */
function check(text, problem) {
  const got = parse(text);
  if (!got) return { ok: false, reason: 'unreadable' };
  if (problem.tolerance) return { ok: Math.abs(got.n / got.d - problem.value) <= problem.tolerance + 1e-12 };
  if (!eq(got, problem.answer)) return { ok: false };
  if (problem.exactForm) {
    const m = text.trim().match(/^(-?\d+)\s*\/\s*(\d+)$/);
    if (m && gcd(+m[1], +m[2]) !== 1) return { ok: false, reason: 'not-lowest' };
  }
  return { ok: true };
}

/* ---------- random helpers ---------- */
let rand = Math.random;
const int = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = list => list[int(0, list.length - 1)];
const nonzero = (a, b) => { let x; do x = int(a, b); while (x === 0); return x; };
const signed = n => n < 0 ? `(${n})` : String(n);
const r2 = x => Math.round(x * 100) / 100;

/* ---------- generators: each returns { prompt, answer|value+tolerance, steps, hint?, unit? } ---------- */
const G = {
  operations() {
    const k = pick(['add', 'sub', 'mul', 'div']);
    if (k === 'add') { const a = int(120, 9800), b = int(85, 4900); return { prompt: `${num(a)} + ${num(b)}`, answer: Q(a + b), steps: [`Line up the place values: ones under ones, tens under tens.`, `Add each column from the right, carrying tens: ${num(a)} + ${num(b)} = ${num(a + b)}.`] }; }
    if (k === 'sub') { const b = int(85, 4900), a = b + int(15, 6000); return { prompt: `${num(a)} − ${num(b)}`, answer: Q(a - b), steps: [`Line up the place values and subtract from the right, borrowing where a digit is too small.`, `Check by adding back: ${num(a - b)} + ${num(b)} = ${num(a)}.`] }; }
    if (k === 'mul') { const a = int(12, 98), b = int(11, 79); return { prompt: `${a} × ${b}`, answer: Q(a * b), steps: [`Split one factor: ${b} = ${Math.floor(b / 10) * 10} + ${b % 10}.`, `${a} × ${Math.floor(b / 10) * 10} = ${a * Math.floor(b / 10) * 10}, and ${a} × ${b % 10} = ${a * (b % 10)}.`, `Add the parts: ${a * Math.floor(b / 10) * 10} + ${a * (b % 10)} = ${a * b}.`] }; }
    const d = int(3, 24), q = int(12, 240); return { prompt: `${num(d * q)} ÷ ${d}`, answer: Q(q), steps: [`Ask: how many groups of ${d} make ${num(d * q)}?`, `${d} × ${q} = ${num(d * q)}, so the answer is ${q}.`] };
  },
  order() {
    const a = int(2, 12), b = int(2, 9), c = int(2, 9), d = int(1, 20);
    const forms = [
      [`${d} + ${a} × ${b}`, Q(d + a * b), [`Multiplication comes before addition: ${a} × ${b} = ${a * b}.`, `Then ${d} + ${a * b} = ${d + a * b}.`]],
      [`(${d} + ${a}) × ${b}`, Q((d + a) * b), [`Brackets first: ${d} + ${a} = ${d + a}.`, `Then ${d + a} × ${b} = ${(d + a) * b}.`]],
      [`${a * b * c} ÷ ${b} − ${c}`, Q(a * c - c), [`Division before subtraction: ${a * b * c} ÷ ${b} = ${a * c}.`, `Then ${a * c} − ${c} = ${a * c - c}.`]],
      [`${a}² + ${b} × ${c}`, Q(a * a + b * c), [`Powers first: ${a}² = ${a * a}.`, `Then multiplication: ${b} × ${c} = ${b * c}.`, `Finally ${a * a} + ${b * c} = ${a * a + b * c}.`]],
      [`${d} − ${b} + ${c}`, Q(d - b + c), [`Addition and subtraction are worked left to right: ${d} − ${b} = ${d - b}.`, `Then ${d - b} + ${c} = ${d - b + c}.`]],
    ];
    const [prompt, answer, steps] = pick(forms); return { prompt, answer, steps };
  },
  integers() {
    const a = nonzero(-20, 20), b = nonzero(-20, 20), k = pick(['+', '−', '×', '÷']);
    if (k === '+') return { prompt: `${signed(a)} + ${signed(b)}`, answer: Q(a + b), steps: [`Start at ${a} on the number line and move ${Math.abs(b)} ${b < 0 ? 'left' : 'right'}.`, `You land on ${a + b}.`] };
    if (k === '−') return { prompt: `${signed(a)} − ${signed(b)}`, answer: Q(a - b), steps: [`Subtracting a number is adding its opposite: ${signed(a)} + ${signed(-b)}.`, `That gives ${a - b}.`] };
    if (k === '×') return { prompt: `${signed(a)} × ${signed(b)}`, answer: Q(a * b), steps: [`Multiply the sizes: ${Math.abs(a)} × ${Math.abs(b)} = ${Math.abs(a * b)}.`, `${(a < 0) === (b < 0) ? 'Same signs give a positive product' : 'Different signs give a negative product'}: ${a * b}.`] };
    const q = nonzero(-12, 12), d = nonzero(-9, 9); return { prompt: `${signed(q * d)} ÷ ${signed(d)}`, answer: Q(q), steps: [`Divide the sizes: ${Math.abs(q * d)} ÷ ${Math.abs(d)} = ${Math.abs(q)}.`, `${(q * d < 0) === (d < 0) ? 'Same signs: positive' : 'Different signs: negative'}, so ${q}.`] };
  },
  factors() {
    const g = int(2, 12), a = g * int(2, 9), b = g * int(2, 9);
    if (a === b) return G.factors();
    if (rand() < .5) { const d = gcd(a, b); return { prompt: `The greatest common factor of ${a} and ${b}`, answer: Q(d), steps: [`List or factor: ${a} = ${d} × ${a / d}, ${b} = ${d} × ${b / d}.`, `${a / d} and ${b / d} share no factor but 1, so ${d} is the greatest common factor.`] }; }
    const m = lcm(a, b); return { prompt: `The least common multiple of ${a} and ${b}`, answer: Q(m), steps: [`Their greatest common factor is ${gcd(a, b)}.`, `LCM = ${a} × ${b} ÷ ${gcd(a, b)} = ${m}.`, `Check: ${m} ÷ ${a} = ${m / a}, ${m} ÷ ${b} = ${m / b}.`] };
  },
  simplify() {
    const n = int(1, 11), d = int(n + 1, 16), k = int(2, 9), s = Q(n, d);
    return { prompt: `Write ${n * k}/${d * k} in lowest terms`, answer: s, exactForm: true, steps: [`Find the greatest common factor of ${n * k} and ${d * k}: it is ${gcd(n * k, d * k)}.`, `Divide top and bottom by it: ${fmt(s)}.`] };
  },
  fractionsAdd() {
    const a = Q(int(1, 7), int(2, 9)), b = Q(int(1, 7), int(2, 9)), plus = rand() < .6;
    const r = plus ? add(a, b) : sub(a, b), L = lcm(a.d, b.d);
    return { prompt: `${fmt(a)} ${plus ? '+' : '−'} ${fmt(b)}`, answer: r, steps: [`Use a common denominator, ${L}: ${fmt(a)} = ${a.n * L / a.d}/${L} and ${fmt(b)} = ${b.n * L / b.d}/${L}.`, `${plus ? 'Add' : 'Subtract'} the numerators: ${a.n * L / a.d} ${plus ? '+' : '−'} ${b.n * L / b.d} = ${plus ? a.n * L / a.d + b.n * L / b.d : a.n * L / a.d - b.n * L / b.d}, over ${L}.`, `Simplify: ${fmt(r)}${r.d !== 1 && Math.abs(r.n) > r.d ? ` (= ${mixed(r)})` : ''}.`] };
  },
  fractionsMul() {
    const a = Q(int(1, 9), int(2, 10)), b = Q(int(1, 9), int(2, 10));
    if (rand() < .5) { const r = mul(a, b); return { prompt: `${fmt(a)} × ${fmt(b)}`, answer: r, steps: [`Multiply tops and bottoms: (${a.n} × ${b.n}) / (${a.d} × ${b.d}) = ${a.n * b.n}/${a.d * b.d}.`, `Simplify: ${fmt(r)}.`] }; }
    const r = div(a, b); return { prompt: `${fmt(a)} ÷ ${fmt(b)}`, answer: r, steps: [`Dividing by ${fmt(b)} is multiplying by its reciprocal, ${b.d}/${b.n}.`, `${fmt(a)} × ${b.d}/${b.n} = ${a.n * b.d}/${a.d * b.n}.`, `Simplify: ${fmt(r)}.`] };
  },
  decimals() {
    const k = pick(['toDec', 'add', 'mul']);
    if (k === 'toDec') { const d = pick([2, 4, 5, 8, 10, 20, 25]), n = int(1, d - 1), q = Q(n, d); return { prompt: `Write ${fmt(q)} as a decimal`, answer: q, steps: [`Divide the top by the bottom: ${q.n} ÷ ${q.d}.`, `${q.n} ÷ ${q.d} = ${q.n / q.d}.`] }; }
    if (k === 'add') { const a = int(101, 9999) / 100, b = int(11, 999) / 10; return { prompt: `${a} + ${b}`, answer: add(parse(String(a)), parse(String(b))), steps: [`Line up the decimal points.`, `Add as whole numbers, keeping the point in place: ${r2(a + b)}.`] }; }
    const a = int(11, 99) / 10, b = int(2, 9); return { prompt: `${a} × ${b}`, answer: mul(parse(String(a)), Q(b)), steps: [`Multiply without the point: ${Math.round(a * 10)} × ${b} = ${Math.round(a * 10) * b}.`, `One decimal place in the question, so one in the answer: ${Math.round(a * 10) * b / 10}.`] };
  },
  percent() {
    const k = pick(['of', 'what', 'change']);
    if (k === 'of') { const p = pick([5, 10, 12, 15, 20, 25, 30, 40, 50, 75]), y = int(2, 60) * 20; return { prompt: `${p}% of ${num(y)}`, answer: Q(p * y, 100), steps: [`Percent means per hundred: ${p}% = ${p}/100.`, `${p}/100 × ${num(y)} = ${p * y / 100}.`] }; }
    if (k === 'what') { const y = pick([20, 25, 40, 50, 80, 120, 200]), p = pick([5, 10, 15, 20, 25, 40, 60, 75]), x = p * y / 100; return { prompt: `${x} is what percent of ${y}? (number only)`, answer: Q(p), steps: [`Write it as a fraction of the whole: ${x}/${y}.`, `Multiply by 100: ${x}/${y} × 100 = ${p}%.`] }; }
    const old = int(4, 40) * 10, p = pick([-30, -25, -20, -10, 10, 15, 20, 25, 50]), nw = old * (100 + p) / 100;
    return { prompt: `A value goes from ${old} to ${nw}. What is the percent change? (negative for a decrease)`, answer: Q(p), steps: [`Change = new − old = ${nw} − ${old} = ${r2(nw - old)}.`, `Divide by the original: ${r2(nw - old)}/${old} = ${r2((nw - old) / old)}.`, `Times 100: ${p}%.`] };
  },
  ratio() {
    const a = int(2, 9), b = int(2, 12), k = int(2, 12);
    if (rand() < .5) return { prompt: `${a}/${b} = x/${b * k}. Find x.`, answer: Q(a * k), steps: [`${b} was multiplied by ${k} to make ${b * k}.`, `Do the same to the top: ${a} × ${k} = ${a * k}.`] };
    const serves = pick([2, 4, 6]), want = serves * pick([2, 3]) / pick([1, 2]), cups = int(1, 6);
    const ans = mul(Q(cups), Q(want, serves));
    return { prompt: `A recipe uses ${cups} cups of flour for ${serves} people. How many cups for ${want} people?`, answer: ans, unit: 'cups', steps: [`Flour per person: ${cups}/${serves} cup.`, `For ${want} people: ${cups}/${serves} × ${want} = ${mixed(ans)} cups.`] };
  },
  rates() {
    const k = pick(['speed', 'unit', 'flow']);
    if (k === 'speed') { const v = pick([40, 45, 50, 55, 60, 65]), t = pick([1.5, 2, 2.5, 3, 0.5]); return { prompt: `A car travels at ${v} miles per hour for ${t} hours. How many miles does it go?`, answer: mul(Q(v), parse(String(t))), unit: 'miles', steps: [`Distance = rate × time.`, `${v} × ${t} = ${v * t} miles.`] }; }
    if (k === 'unit') { const n = pick([4, 5, 6, 8, 12]), c = int(3, 30) * n / 4; return { prompt: `${n} identical filters cost $${c.toFixed(2)}. What does one cost, in dollars?`, answer: Q(Math.round(c * 100), n * 100), steps: [`Unit rate = total ÷ count.`, `$${c.toFixed(2)} ÷ ${n} = $${(c / n).toFixed(2)}.`] }; }
    const vol = pick([500, 1000, 250, 100]), hours = pick([2, 4, 5, 8]);
    return { prompt: `${vol} mL flows in evenly over ${hours} hours. What is the rate in mL per hour?`, answer: Q(vol, hours), unit: 'mL/h', steps: [`Rate = amount ÷ time.`, `${vol} ÷ ${hours} = ${vol / hours} mL per hour.`] };
  },
  units() {
    const k = pick(['metric', 'time', 'inch', 'mass']);
    if (k === 'metric') { const L = int(2, 95) / 10; return { prompt: `${L} litres = how many millilitres?`, answer: mul(parse(String(L)), Q(1000)), unit: 'mL', steps: [`1 L = 1000 mL.`, `${L} × 1000 = ${Math.round(L * 1000)} mL.`] }; }
    if (k === 'mass') { const mg = int(1, 40) * 50; return { prompt: `${num(mg)} milligrams = how many grams?`, answer: Q(mg, 1000), unit: 'g', steps: [`1 g = 1000 mg, so divide by 1000.`, `${num(mg)} ÷ 1000 = ${mg / 1000} g.`] }; }
    if (k === 'time') { const min = int(5, 59) + 60 * int(0, 3); return { prompt: `${min} minutes = how many hours? (a fraction or decimal)`, answer: Q(min, 60), unit: 'h', steps: [`1 hour = 60 minutes, so divide by 60.`, `${min}/60 = ${fmt(Q(min, 60))} = ${r2(min / 60)} h (rounded).`] }; }
    const inches = int(2, 40); return { prompt: `${inches} inches = how many centimetres? (1 in = 2.54 cm; round to 2 decimal places)`, value: inches * 2.54, tolerance: 0.005, unit: 'cm', steps: [`Multiply by the conversion factor: ${inches} × 2.54.`, `= ${r2(inches * 2.54)} cm.`] };
  },
  powers() {
    const k = pick(['pow', 'root', 'sci']);
    if (k === 'pow') { const b = int(2, 12), e = b > 5 ? 2 : int(2, 4); return { prompt: `${b}${['', '', '²', '³', '⁴'][e]}`, answer: Q(b ** e), steps: [`${b}${['', '', '²', '³', '⁴'][e]} means ${Array(e).fill(b).join(' × ')}.`, `= ${b ** e}.`] }; }
    if (k === 'root') { const r = int(2, 20); return { prompt: `√${r * r}`, answer: Q(r), steps: [`Which number times itself makes ${r * r}?`, `${r} × ${r} = ${r * r}, so √${r * r} = ${r}.`] }; }
    const big = rand() < .5, digits = int(11, 99), e = int(2, 6), value = big ? digits * 10 ** e : digits / 10 ** (e + 2);
    const n = big ? e + 1 : -(e + 1), shown = big ? num(value) : value.toFixed(e + 3).replace(/0+$/, '');
    return { prompt: `Write ${shown} as a × 10ⁿ with 1 ≤ a < 10. What is n?`, answer: Q(n), steps: [`Move the decimal point until one non-zero digit is left of it: a = ${digits / 10}.`, `It moved ${Math.abs(n)} place${Math.abs(n) > 1 ? 's' : ''} ${big ? 'left, so n is positive' : 'right, so n is negative'}: n = ${n}.`] };
  },
  equations() {
    const x = nonzero(-12, 12), a = nonzero(-9, 9), b = int(-20, 20);
    if (rand() < .55) { const c = a * x + b; return { prompt: `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}. Find x.`, answer: Q(x), steps: [`${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)} on both sides: ${a}x = ${c - b}.`, `Divide both sides by ${a}: x = ${c - b} ÷ ${signed(a)} = ${x}.`, `Check: ${a} × ${signed(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}.`] }; }
    let c; do c = nonzero(-9, 9); while (c === a); const d = (a - c) * x + b;
    return { prompt: `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${c}x ${d < 0 ? '−' : '+'} ${Math.abs(d)}. Find x.`, answer: Q(x), steps: [`Gather x on one side: ${a}x − ${signed(c)}x = ${a - c}x.`, `Gather numbers on the other: ${d} − ${signed(b)} = ${d - b}.`, `So ${a - c}x = ${d - b}, and x = ${x}.`] };
  },
  evaluate() {
    const x = nonzero(-6, 6), a = nonzero(-5, 5), b = int(-9, 9), c = int(-9, 9), form = int(0, 1);
    if (form === 0) return { prompt: `If x = ${x}, what is ${a}(x ${b < 0 ? '−' : '+'} ${Math.abs(b)})?`, answer: Q(a * (x + b)), steps: [`Inside the brackets: ${x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${x + b}.`, `Multiply by ${a}: ${a} × ${signed(x + b)} = ${a * (x + b)}.`, `Or distribute: ${a}x ${a * b < 0 ? '−' : '+'} ${Math.abs(a * b)} gives the same.`] };
    return { prompt: `If x = ${x}, what is x² ${a < 0 ? '−' : '+'} ${Math.abs(a)}x ${c < 0 ? '−' : '+'} ${Math.abs(c)}?`, answer: Q(x * x + a * x + c), steps: [`x² = ${signed(x)}² = ${x * x}.`, `${a}x = ${a} × ${signed(x)} = ${a * x}.`, `Total: ${x * x} + ${signed(a * x)} + ${signed(c)} = ${x * x + a * x + c}.`] };
  },
};

/* ---------- the path ---------- */
const TOPICS = [
  { id: 'operations', stage: 'I · Number', title: 'Whole-number operations', why: 'Our numbers are written by place value: each position is worth ten of the one to its right. Column methods work because they add, subtract or multiply one place at a time and carry the tens into the next place.' },
  { id: 'order', stage: 'I · Number', title: 'Order of operations', why: 'Brackets, powers, then multiplication and division, then addition and subtraction. The order is a convention so that one written expression means one thing; multiplication binds tighter because it is repeated addition.' },
  { id: 'integers', stage: 'I · Number', title: 'Negative numbers', why: 'A negative number is a position to the left of zero, or a debt, or a drop in temperature. Subtracting a number is the same as adding its opposite, and a negative times a negative is positive because reversing a reversal returns you to the original direction.' },
  { id: 'factors', stage: 'I · Number', title: 'Factors and multiples', why: 'Every whole number above 1 is a product of primes in exactly one way. The greatest common factor uses the primes two numbers share; the least common multiple uses every prime either needs. Their product equals the product of the two numbers.' },
  { id: 'simplify', stage: 'I · Number', title: 'Equivalent fractions', why: 'A fraction names a part of a whole. Multiplying or dividing the top and bottom by the same number cuts the whole into finer or coarser equal pieces without changing how much you have.' },
  { id: 'fractionsAdd', stage: 'I · Number', title: 'Adding and subtracting fractions', why: 'You can only add pieces of the same size. A common denominator re-cuts both fractions into pieces of one size; then you count pieces.' },
  { id: 'fractionsMul', stage: 'I · Number', title: 'Multiplying and dividing fractions', why: 'Multiplying by a fraction takes that part of an amount: ½ × ⅓ is half of a third. Dividing asks how many of one amount fit into another, which is the same as multiplying by the reciprocal.' },
  { id: 'decimals', stage: 'I · Number', title: 'Decimals', why: 'Decimals are fractions with denominators of 10, 100, 1000 and so on, written by place value. Lining up the point lines up the places.' },
  { id: 'percent', stage: 'I · Number', title: 'Percentages', why: 'Per cent means per hundred. A percentage is a fraction with denominator 100, which makes different amounts easy to compare. Percent change is always measured against the starting value.' },
  { id: 'ratio', stage: 'II · Quantity', title: 'Ratio and proportion', why: 'Two quantities are in proportion when one is always the same multiple of the other. Scaling both parts of a ratio by the same number keeps the relationship.' },
  { id: 'rates', stage: 'II · Quantity', title: 'Rates', why: 'A rate compares two different kinds of quantity: miles per hour, dollars per item, millilitres per hour. Amount = rate × time, and every rate problem is that one relationship rearranged.' },
  { id: 'units', stage: 'II · Quantity', title: 'Units and conversion', why: 'A conversion factor such as 1000 mL / 1 L equals one, so multiplying by it changes the units without changing the amount. Write the units in every step and cancel them like numbers.' },
  { id: 'powers', stage: 'II · Quantity', title: 'Powers, roots and scientific notation', why: 'A power is repeated multiplication; a square root undoes squaring. Scientific notation writes very large or small numbers as a number between 1 and 10 times a power of ten, so their size can be read at a glance.' },
  { id: 'evaluate', stage: 'III · Algebra', title: 'Expressions', why: 'A letter stands for a number. Evaluating means replacing the letter and following the order of operations. The distributive property, a(b + c) = ab + ac, is why expanding brackets works.' },
  { id: 'equations', stage: 'III · Algebra', title: 'Linear equations', why: 'An equation is a balance. Doing the same thing to both sides keeps it balanced, so you undo operations in reverse order until x stands alone. Always check by substituting back.' },
];

const tidy = t => t.replace(/(^|[\s(=×])(-?)1x/g, '$1$2x');
function generate(id) { const g = G[id]; if (!g) throw new RangeError('unknown topic ' + id); const p = g(); p.prompt = tidy(p.prompt); p.steps = p.steps.map(tidy); return p; }
function answerText(p) { return p.tolerance ? String(r2(p.value)) : fmt(p.answer); }
/* How an answer is shown back: decimals when they end, otherwise a fraction or mixed number. */
function display(p) {
  if (p.tolerance) return String(r2(p.value));
  const q = p.answer; if (q.d === 1 || p.exactForm) return fmt(q);
  let d = q.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
  return d === 1 ? String(q.n / q.d) : mixed(q);
}

if (typeof module !== 'undefined') module.exports = { Q, parse, check, generate, answerText, display, TOPICS, fmt, setRandom: f => { rand = f; } };

/* ---------- page ---------- */
if (typeof document !== 'undefined') {
  const $ = s => document.querySelector(s);
  const list = $('#topic-list'), panel = $('#panel'), tally = { right: 0, tried: 0 };
  let current = null, problem = null, stepIndex = 0, answered = false;

  TOPICS.forEach((t, i) => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = '#' + t.id; a.textContent = t.title; a.dataset.stage = t.stage;
    li.append(a); list.append(li);
    if (i === 0 || TOPICS[i - 1].stage !== t.stage) { const h = document.createElement('li'); h.className = 'stage'; h.textContent = t.stage; h.setAttribute('aria-hidden', 'true'); list.insertBefore(h, li); }
  });

  function open(id) {
    current = TOPICS.find(t => t.id === id) || TOPICS[0];
    list.querySelectorAll('a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + current.id));
    const n = TOPICS.indexOf(current);
    $('#topic-stage').textContent = `${current.stage} · ${n + 1} of ${TOPICS.length}`;
    $('#topic-title').textContent = current.title;
    $('#topic-why').textContent = current.why;
    const prev = TOPICS[n - 1], next = TOPICS[n + 1];
    $('#prev').hidden = !prev; if (prev) { $('#prev').href = '#' + prev.id; $('#prev').textContent = '← ' + prev.title; }
    $('#next').hidden = !next; if (next) { $('#next').href = '#' + next.id; $('#next').textContent = next.title + ' →'; }
    fresh();
  }

  function fresh() {
    problem = generate(current.id); stepIndex = 0; answered = false;
    $('#prompt').textContent = problem.prompt;
    $('#unit').textContent = problem.unit || '';
    $('#answer').value = ''; $('#feedback').textContent = ''; $('#feedback').className = '';
    $('#steps').replaceChildren(); $('#step').disabled = false; $('#step').textContent = 'Show a step';
    $('#answer').focus({ preventScroll: true });
  }

  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const res = check($('#answer').value, problem), fb = $('#feedback');
    if (res.reason === 'unreadable') { fb.textContent = 'Type a number, a fraction like 3/4, a mixed number like 1 1/2, or a decimal.'; fb.className = 'note'; return; }
    if (res.reason === 'not-lowest') { fb.textContent = 'Same value, but not in lowest terms yet. Divide top and bottom by a common factor.'; fb.className = 'note'; return; }
    if (!answered) { tally.tried++; if (res.ok) tally.right++; answered = true; }
    fb.textContent = res.ok ? `Correct: ${display(problem)}${problem.unit ? ' ' + problem.unit : ''}.` : 'Not yet. Try again, or show a step.';
    fb.className = res.ok ? 'right' : 'wrong';
    $('#tally').textContent = `This session: ${tally.right} of ${tally.tried} correct on the first try.`;
  });

  $('#step').addEventListener('click', () => {
    if (stepIndex >= problem.steps.length) return;
    const li = document.createElement('li'); li.textContent = problem.steps[stepIndex++]; $('#steps').append(li);
    if (stepIndex >= problem.steps.length) { $('#step').disabled = true; $('#step').textContent = 'All steps shown'; }
  });
  $('#new').addEventListener('click', fresh);
  window.addEventListener('hashchange', () => open(location.hash.slice(1)));
  open(location.hash.slice(1));
  panel.hidden = false;
}
