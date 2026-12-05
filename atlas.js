"use strict";
(() => {
  const id = value => document.getElementById(value);
  const data = JSON.parse(id('atlas-data').textContent);
  const cards = [...document.querySelectorAll('.concept')];
  const filters = id('atlas-filters'), query = id('query'), domain = id('domain'), stage = id('stage');
  const graphSelect = id('graph-select');
  function renderGraph() {
    const key = graphSelect.value, concept = data[key];
    if (!concept) return;
    function updateList(element, keys, empty) {
      element.replaceChildren();
      for (const k of keys) {
        const li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + k; a.textContent = data[k].title; li.append(a); element.append(li);
      }
      if (!keys.length) { const li = document.createElement('li');li.className='empty';li.textContent=empty;element.append(li); }
    }
    updateList(id('graph-before'), concept.before, 'No prerequisites in this atlas.');
    updateList(id('graph-after'), concept.after, 'Current end point.');
    id('graph-current').textContent = concept.title; id('graph-current').href = '#' + key;
    id('graph-status').textContent = `${concept.before.length} direct prerequisite${concept.before.length === 1 ? '' : 's'} · ${concept.after.length} direct next concept${concept.after.length === 1 ? '' : 's'}`;
  }
  const normalize = text => text.normalize('NFC').toLocaleLowerCase().trim();
  function applyFilters() {
    const terms = normalize(query.value).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const card of cards) {
      const text = normalize(card.textContent);
      const matched = (!domain.value || card.dataset.domain === domain.value) && (!stage.value || card.dataset.stage === stage.value) && terms.every(t => text.includes(t));
      card.hidden = !matched; if (matched) count++;
    }
    id('result-count').textContent = `${count} of ${cards.length} concepts`;
    id('no-results').hidden = count !== 0;
  }
  function clearFilters() { query.value = ''; domain.value = ''; stage.value = ''; applyFilters(); }
  function revealTarget(hash) {
    if (!hash || !hash.startsWith('#')) return null;
    let key; try { key = decodeURIComponent(hash.slice(1)); } catch { return null; }
    const card = id(key);
    if (card && card.classList.contains('concept') && card.hidden) { clearFilters(); return card; }
    return null;
  }
  const requested = new URLSearchParams(location.search).get('domain');
  if ([...domain.options].some(option => option.value === requested)) domain.value = requested;
  filters.hidden = false; graphSelect.disabled = false;
  graphSelect.addEventListener('change', renderGraph); query.addEventListener('input', applyFilters);
  domain.addEventListener('change', applyFilters); stage.addEventListener('change', applyFilters);
  filters.addEventListener('submit', event => event.preventDefault()); id('clear').addEventListener('click', clearFilters);
  // A relationship/path link always reveals its destination, even when a filter would hide it.
  document.addEventListener('click', event => { const anchor = event.target.closest('a[href^="#"]'); if (anchor) revealTarget(anchor.getAttribute('href')); });
  window.addEventListener('hashchange', () => { const card = revealTarget(location.hash); if (card) card.scrollIntoView(); });
  applyFilters(); const initial = revealTarget(location.hash); if (initial) initial.scrollIntoView(); renderGraph();
})();
