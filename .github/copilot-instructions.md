# Copilot instructions: Mathematica

A mathematical atlas and practice notebook that Roman is working through himself, published at chamomile.studio/mathematica/. Read `README.md` first.

- Static site, no dependencies: `atlas.html` + `concepts.json`, `practice.html` + `practice.js`, `problems.html`, `workshop.*`.
- Content is original: definitions, worked examples and problems written for this site. Check every answer and explanation; never copy textbook problems.
- Teaching order goes from foundations upward, with many practice problems and explained answers. Exact answers stay exact (fractions in lowest terms).
- Tests: `node test-practice.js` and `node test-workshop.js`, plus anything in `tests/`.
- Publish with `./deploy.sh` after commit and push (Roman runs it).

## How Roman works (applies to every repository)

- Plain HTML, CSS and vanilla JavaScript. No frameworks, build steps, package managers, trackers or remote databases unless he asks for one. Files must stay easy to edit by hand.
- Prefer the simplest change that does the job. Keep edits small and focused, follow the conventions already in the file, and do not restyle or rewrite unrelated parts.
- Accessibility: semantic HTML, keyboard access, visible focus, 44 px touch targets, WCAG 2.2 AA contrast, and respect `prefers-reduced-motion`.
- Privacy: nothing from the private repositories (florilegium, koliada, studio-templates) or from any `Personal/` folder goes into a public repository. Do not add analytics or third-party requests.
- Honesty: never invent testimonials, clients, metrics, members, partners, funding, citations, quotations or etymologies. Clinical, fire-service and other operational content is study material, not protocol.
- Writing: Roman writes his own prose. When you draft wording, keep it plain, mark it as a draft in an HTML comment, and do not overwrite text he has written.
- Never push, deploy or delete files on the server. He runs `git push` and `./deploy.sh` himself after reviewing.
