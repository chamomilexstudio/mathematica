#!/usr/bin/env python3
"""Build the plain-HTML concept atlas from the versioned, human-readable concept data."""
import argparse
import json
from collections import Counter, defaultdict
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]

class IdCollector(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids = set()
    def handle_starttag(self, tag, attrs):
        if ident := dict(attrs).get('id'): self.ids.add(ident)


def validate(data):
    domains, stages, concepts = (data[key] for key in ('domains', 'stages', 'concepts'))
    def unique(items):
        ids = [item['id'] for item in items]
        assert len(ids) == len(set(ids)) and all(re.fullmatch('[a-z][a-z0-9-]*', x) for x in ids)
        return ids
    dom, study, ids = unique(domains), unique(stages), unique(concepts)
    assert set(c['domain'] for c in concepts) == set(dom)
    assert set(c['stage'] for c in concepts) == set(study)
    by_id = {c['id']: c for c in concepts}; order = {ident: i for i, ident in enumerate(ids)}
    problem_ids = IdCollector(); problem_ids.feed((ROOT / 'problems.html').read_text())
    for c in concepts:
        assert c['domain'] in dom and c['stage'] in study
        assert all(isinstance(c[field], str) and c[field].strip() for field in ('title','definition','why','example','question','hint','answer','practice'))
        assert len(c['prerequisites']) == len(set(c['prerequisites']))
        for pre in c['prerequisites']:
            assert pre in by_id and order[pre] < order[c['id']], (c['id'], pre, 'prerequisite must precede node')
            assert study.index(by_id[pre]['stage']) <= study.index(c['stage'])
        assert c['practice'].startswith('problems.html#') and c['practice'].split('#')[1] in problem_ids.ids
    return by_id


def build(data):
    by_id = validate(data); concepts = data['concepts']; domains = {i['id']:i['name'] for i in data['domains']}; stages = {i['id']:i['name'] for i in data['stages']}; follow = defaultdict(list)
    for c in concepts:
        for pre in c['prerequisites']: follow[pre].append(c['id'])
    def e(value): return escape(str(value), quote=True)
    def link(ident): return f'<a href="#{e(ident)}">{e(by_id[ident]["title"])}</a>'
    def links(ids): return ' · '.join(link(i) for i in ids)
    def graph_items(ids, empty): return ''.join(f'<li>{link(ident)}</li>' for ident in ids) or f'<li class="empty">{empty}</li>'
    cards=[]
    for i,c in enumerate(concepts,1):
        ident=c['id']; title=e(c['title']); prerequisite=links(c['prerequisites']) if c['prerequisites'] else 'No prerequisites in this atlas.'; after=links(follow[ident]) if follow[ident] else 'A current end point; return to a related concept or practice.'
        cards.append(f'''<article class="concept" id="{e(ident)}" data-domain="{e(c['domain'])}" data-stage="{e(c['stage'])}" aria-labelledby="{e(ident)}-title">
  <p class="meta">{i:02d} / {e(domains[c['domain']])} · {e(stages[c['stage']])}</p>
  <h3 id="{e(ident)}-title">{title}</h3>
  <p class="definition">{e(c['definition'])}</p><p class="why"><strong>Why it matters.</strong> {e(c['why'])}</p>
  <dl class="relations"><div><dt>Before</dt><dd>{prerequisite}</dd></div><div><dt>Leads to</dt><dd>{after}</dd></div></dl>
  <details><summary>Worked example</summary><p>{e(c['example'])}</p></details>
  <details><summary>Try it</summary><p class="question">{e(c['question'])}</p><details><summary>Hint</summary><p>{e(c['hint'])}</p></details><details><summary>Answer &amp; explanation</summary><p>{e(c['answer'])}</p></details></details>
  <p class="practice-link"><a href="{e(c['practice'])}">Related workshop problem →</a></p>
</article>''')
    stages_html=[]
    for j,stage in enumerate(data['stages']):
        entries=[c['id'] for c in concepts if c['stage']==stage['id']]
        stages_html.append(f'<details{" open" if j==0 else ""}><summary>{e(stage["name"])} <span class="stage-count">{len(entries)} concepts</span></summary><p>{e(stage["description"])}</p><ol>{"".join(f"<li>{link(i)}</li>" for i in entries)}</ol></details>')
    options=lambda items: ''.join(f'<option value="{e(i["id"])}">{e(i["name"])}</option>' for i in items)
    concept_options=''.join(f'<option value="{e(c["id"])}"{" selected" if c["id"]=="fractions" else ""}>{e(c["title"])}</option>' for c in concepts)
    graph_data={c['id']:{'title':c['title'],'before':c['prerequisites'],'after':follow[c['id']]} for c in concepts}; graph_json=json.dumps(graph_data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    selected='fractions'; c=by_id[selected]
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="A foundational concept atlas with nineteen original examples and exercises, prerequisites and learning paths."><title>Mathematica — Concept atlas</title><link rel="stylesheet" href="atlas.css"><script src="atlas.js" defer></script></head>
<body><a class="skip" href="#main">Skip to atlas</a><header class="site-header"><a href="index.html" class="wordmark">Mathematica</a><nav aria-label="Main navigation"><a href="index.html">Overview</a><a href="atlas.html" aria-current="page">Atlas</a><a href="problems.html">Problems</a><a href="practice.html">Practice</a><a href="index.html#library">Library</a></nav></header>
<main id="main"><div class="intro-block"><p class="meta">{len(concepts)} concepts · {len(domains)} fields · {sum(len(c['prerequisites']) for c in concepts)} prerequisite links</p><h1>Concept atlas</h1><p class="intro">Explore mathematics by field or follow a path from its foundations. Each entry explains a concept, its connections, a worked example and a question of your own.</p><nav class="jump-links" aria-label="Atlas sections"><a href="#concepts">Browse concepts ↓</a><a href="#path">Study route ↓</a></nav></div>
<div class="orientation"><section class="relationship" aria-labelledby="rel-title"><h2 id="rel-title">Trace a relationship</h2><p>What do I need to understand first? What becomes possible afterwards?</p><label class="select-label" for="graph-select">Concept <select id="graph-select" disabled>{concept_options}</select></label><div class="graph" aria-label="Prerequisite relationship">
<div class="graph-column"><h3>Before</h3><ul id="graph-before">{graph_items(c['prerequisites'],'No prerequisites in this atlas.')}</ul></div><span class="graph-arrow" aria-hidden="true">→</span><div class="graph-current"><span class="meta">Concept</span><a id="graph-current" href="#{selected}">{e(c['title'])}</a></div><span class="graph-arrow" aria-hidden="true">→</span><div class="graph-column"><h3>Leads to</h3><ul id="graph-after">{graph_items(follow[selected],'Current end point.')}</ul></div></div><p class="note" id="graph-status" role="status">Direct links, not a complete map of mathematics.</p></section>
<section class="route" id="path" aria-labelledby="path-title"><h2 id="path-title">Study from foundations</h2><p>One suggested learning order, not the only possible route.</p>{''.join(stages_html)}</section></div>
<section class="index" id="concepts" aria-labelledby="concepts-title"><h2 id="concepts-title">Concepts</h2><form id="atlas-filters" class="filters" hidden><label>Search <input type="search" id="query" placeholder="Word or idea" autocomplete="off"></label><label>Field <select id="domain"><option value="">All fields</option>{options(data['domains'])}</select></label><label>Stage <select id="stage"><option value="">All stages</option>{options(data['stages'])}</select></label><button type="button" id="clear">Clear</button></form><p id="result-count" class="meta" role="status">{len(concepts)} concepts</p><p id="no-results" hidden>No matches. Try a broader search or clear the filters.</p><div class="concept-grid">{''.join(cards)}</div></section><section class="closing"><h2>Put an idea to work</h2><p>Try an example before opening its answer. Explain which assumption or definition makes the result work. Then compare with the longer <a href="problems.html">problem notebook</a>.</p><p class="note">The prerequisite paths are an introductory editorial model, not an exhaustive classification or assessment of mastery.</p></section></main>
<footer><a href="index.html">Overview</a> · <a href="problems.html">Problem notebook</a> · Prototype {e(data['version'])}</footer><script type="application/json" id="atlas-data">{graph_json}</script></body></html>\n'''


def main():
    cli=argparse.ArgumentParser(description=__doc__); cli.add_argument('--check',action='store_true'); args=cli.parse_args(); data=json.loads((ROOT/'concepts.json').read_text()); markup=build(data); target=ROOT/'atlas.html'
    if args.check:
        if not target.exists() or target.read_text()!=markup: raise SystemExit('atlas.html is not up to date. Run tools/build_atlas.py.')
        print(f"Atlas verified: {len(data['concepts'])} concepts, {sum(len(c['prerequisites']) for c in data['concepts'])} prerequisite links; all links target existing problems.")
    else: target.write_text(markup); print(f'Built {target.name} from concepts.json.')

if __name__=='__main__': main()
