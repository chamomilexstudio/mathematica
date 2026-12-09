# Mathematica

An independent mathematical atlas and problem-solving notebook. Prototype **0.4** retains the two-path approach: explore disciplines from above, and build competence from below through concepts, explanations and problems.

Open `index.html` directly in a browser, or run `python3 -m http.server 8000` in this directory. It is a plain static site with no dependencies, account, tracking or external model calls. Published at https://chamomile.studio/mathematica/ with `./deploy.sh` (commit and push first).

## Concept atlas

`atlas.html` contains 22 introductory concepts across six fields, with 36 directed prerequisite links and three suggested learning stages. Each entry has an original definition, motivation, worked example, self-check, hint, explained answer, and a link to a related workshop problem. The relationship explorer shows direct prerequisites and next ideas; the local filter works by field, stage and text. Without JavaScript, the concept entries and links are still readable. This is a deliberately introductory, editorially designed path, not a complete taxonomy, textbook or measurement of mastery.

`concepts.json` is the editable source of truth. Generate the static page with `python3 tools/build_atlas.py`. The builder verifies unique ids, known domain and stage names, valid problem links, and the topological prerequisite order. `--check` verifies the published HTML is up to date.

## Workshop

The six original guided problems connect number, structure, space, change, uncertainty and reasoning. Each links back to a relevant concept. The original odd-number square diagram and exact Euclidean-algorithm / coin-outcome experiments remain in place.

## Practice

`practice.html` is a path through the foundations in fifteen topics: whole-number operations, order of operations, negative numbers, factors and multiples, fractions, decimals, percentages, ratio and proportion, rates, units and conversion, powers and scientific notation, expressions and linear equations. Each topic opens with a short explanation of why it works, then generates unlimited problems. Answers are checked exactly as fractions, so 0.5, 1/2 and 2/4 are all accepted (except where lowest terms are asked for); each problem can reveal its solution one step at a time. Nothing is stored or sent. Generators and the checker live in `practice.js`; `node test-practice.js` checks 400 problems per topic.

## Validate locally

```sh
python3 tools/build_atlas.py --check
python3 -m unittest discover -s tests -v
node test-workshop.js
node test-practice.js
```

## Next stages

Expand the foundations with sets, algebra, geometry and functions through original problem families and visual arguments. Then add more rigorous source notes, historical context, and small learning-usability trials (with participant consent). Use solving, explanation and transfer—not time spent or checkmarks—to assess understanding. Avoid copying textbook material or implying a completed comprehensive curriculum.

## Educational purpose

Mathematica exists to cultivate curiosity, foundational aptitude and intellectual independence. A learner should understand why a result holds, explain it in their own words, test it against examples and apply it in unfamiliar situations. The atlas is a guide, not a ranking system or a substitute for careful instruction. Avoid fixed labels of ability, competitive pressure and misleading mastery claims. Keep the core learning experience accessible without accounts, tracking, AI or permanent network access. Use original problems, clear prerequisites, meaningful hints, worked explanations and multiple ways of representing ideas. Invite voluntary feedback and measure progress by understanding rather than engagement metrics. Preserve the independent educational identity of the project; any collaboration with Koliada is prospective.
