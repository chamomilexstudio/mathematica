# Mathematica

An independent mathematical atlas and problem-solving notebook. Prototype **0.3** retains the two-path approach: explore disciplines from above, and build competence from below through concepts, explanations and problems.

Open `index.html` directly in a browser, or run `python3 -m http.server 8000` in this directory. It is a plain static site with no dependencies, account, tracking or external model calls. No hosting deployment is configured.

## Concept atlas

`atlas.html` contains 19 introductory concepts across six fields, with 30 directed prerequisite links and three suggested learning stages. Each entry has an original definition, motivation, worked example, self-check, hint, explained answer, and a link to a related workshop problem. The relationship explorer shows direct prerequisites and next ideas; the local filter works by field, stage and text. Without JavaScript, the concept entries and links are still readable. This is a deliberately introductory, editorially designed path, not a complete taxonomy, textbook or measurement of mastery.

`concepts.json` is the editable source of truth. Generate the static page with `python3 tools/build_atlas.py`. The builder verifies unique ids, known domain and stage names, valid problem links, and the topological prerequisite order. `--check` verifies the published HTML is up to date.

## Workshop

The six original guided problems connect number, structure, space, change, uncertainty and reasoning. Each links back to a relevant concept. The original odd-number square diagram and exact Euclidean-algorithm / coin-outcome experiments remain in place.

## Validate locally

```sh
python3 tools/build_atlas.py --check
python3 -m unittest discover -s tests -v
node test-workshop.js
```

## Next stages

Expand the foundations with sets, algebra, geometry and functions through original problem families and visual arguments. Then add more rigorous source notes, historical context, and small learning-usability trials (with participant consent). Use solving, explanation and transfer—not time spent or checkmarks—to assess understanding. Avoid copying textbook material or implying a completed comprehensive curriculum.
