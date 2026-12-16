'use strict';

const el = (id) => document.getElementById(id);

function setPressed(selector, selected) {
  document.querySelectorAll(selector).forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn === selected));
  });
}

/* ==========================================================================
   1. Sticky nav scroll-spy
   ========================================================================== */
const menuLinks = [...document.querySelectorAll('.nav nav a')];
function markSection() {
  const current = menuLinks
    .filter((a) => {
      const target = document.querySelector(a.hash);
      return target && target.getBoundingClientRect().top <= innerHeight * 0.35;
    })
    .pop();
  for (const a of menuLinks) {
    if (a === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
let navFrame = 0;
window.addEventListener(
  'scroll',
  () => {
    if (!navFrame) {
      navFrame = requestAnimationFrame(() => {
        navFrame = 0;
        markSection();
      });
    }
  },
  { passive: true }
);
markSection();

/* ==========================================================================
   2. Zoom lightbox dialog
   ========================================================================== */
const dialog = el('zoom');
const viewport = dialog.querySelector('.zoomviewport');

function openZoom(src, title, alt) {
  el('zoom-image').src = src;
  el('zoom-image').alt = alt || title || 'Enlarged figure';
  el('zoom-title').textContent = title || 'Enlarged view';
  viewport.classList.remove('actual');
  el('zoom-size').setAttribute('aria-pressed', 'false');
  el('zoom-size').textContent = 'Actual size';
  dialog.showModal();
  viewport.scrollTo(0, 0);
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-enlarge]');
  if (!btn) return;
  const img = btn.querySelector('img');
  const raw = btn.dataset.enlarge;
  const src = raw === 'self' && img ? img.src : raw;
  const title = btn.dataset.title || btn.getAttribute('aria-label')?.replace(/^Enlarge (the )?/i, '') || 'Enlarged figure';
  openZoom(src, title, img?.alt || title);
});

el('zoom-size').addEventListener('click', () => {
  const actual = viewport.classList.toggle('actual');
  el('zoom-size').setAttribute('aria-pressed', String(actual));
  el('zoom-size').textContent = actual ? 'Fit to screen' : 'Actual size';
});
el('close-zoom').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});

/* ==========================================================================
   3. Pipeline Figure Tabs & 24-App Strip (#benchmark)
   ========================================================================== */
function setPipelineFig(key, btn) {
  const fig = PIPELINE_FIGURES[key];
  if (!fig) return;
  if (btn) setPressed('[data-pipe-fig]', btn);
  el('pipe-title').textContent = fig.title;
  el('pipe-img').src = fig.src;
  el('pipe-img').alt = fig.title;
  el('pipe-zoom').dataset.enlarge = fig.full;
  el('pipe-zoom').dataset.title = fig.title;
  el('pipe-caption').textContent = fig.caption;
}

document.querySelectorAll('[data-pipe-fig]').forEach((btn) => {
  btn.addEventListener('click', () => setPipelineFig(btn.dataset.pipeFig, btn));
});

el('apps-grid').innerHTML = ENVIRONMENT_APPS.map(
  (a) =>
    `<div class="app-pill"><img src="assets/icons/${a.id}.webp" alt="" loading="lazy" width="30" height="30"><div><strong>${a.name}</strong><span>${a.cat}</span></div></div>`
).join('');

/* ==========================================================================
   5. Interactive Leaderboard (#benchmarks)
   ========================================================================== */
let activeSplit = 'all';
let activeMetricMode = 'main';

function rankStats(models, split, key) {
  const vals = [...new Set(models.map((m) => m[split][key]))].sort((a, b) => b - a);
  return { best: vals[0], second: vals[1] };
}

function fmtCell(val, rank) {
  const s = val.toFixed(1);
  if (val > 0 && val === rank.best) return `<strong>${s}</strong>`;
  if (val > 0 && val === rank.second) return `<u>${s}</u>`;
  return s;
}

function renderLeaderboard() {
  const allModels = LEADERBOARD_TIERS.flatMap((t) => t.models);
  const splitLabels = {
    all: 'All (373 episodes · 472 needs)',
    gui: 'GUI-Only (122 episodes · 102 needs)',
    active: 'Active (183 episodes · 204 needs)',
    longterm: 'Long-Term (68 episodes · 166 needs)'
  };
  el('bench-summary').textContent = `${splitLabels[activeSplit]} · ${activeMetricMode === 'full' ? 'Precision, Recall & F1' : 'Recall & F1 (Main Paper)'}`;

  const keys = activeMetricMode === 'full'
    ? ['nP', 'nR', 'nF', 'tP', 'tR', 'tF', 'eP', 'eR', 'eF']
    : ['nR', 'nF', 'tR', 'tF', 'eR', 'eF'];
  const ranks = Object.fromEntries(keys.map((k) => [k, rankStats(allModels, activeSplit, k)]));

  const head = activeMetricMode === 'full'
    ? `<thead>
        <tr>
          <th rowspan="2" scope="col">Model</th>
          <th colspan="3" scope="colgroup">Need (%)</th>
          <th colspan="3" scope="colgroup">Time (%)</th>
          <th colspan="3" scope="colgroup">Evidence (%)</th>
          <th rowspan="2" scope="col">Step</th>
          <th rowspan="2" scope="col">No-Need<br>False</th>
        </tr>
        <tr>
          <th scope="col">P</th><th scope="col">R</th><th scope="col">F1</th>
          <th scope="col">P</th><th scope="col">R</th><th scope="col">F1</th>
          <th scope="col">P</th><th scope="col">R</th><th scope="col">F1</th>
        </tr>
      </thead>`
    : `<thead>
        <tr>
          <th rowspan="2" scope="col">Model</th>
          <th colspan="2" scope="colgroup">Need (%)</th>
          <th colspan="2" scope="colgroup">Time (%)</th>
          <th colspan="2" scope="colgroup">Evidence (%)</th>
          <th rowspan="2" scope="col">Step</th>
          <th rowspan="2" scope="col">No-Need<br>False</th>
        </tr>
        <tr>
          <th scope="col">Recall</th><th scope="col">F1</th>
          <th scope="col">Recall</th><th scope="col">F1</th>
          <th scope="col">Recall</th><th scope="col">F1</th>
        </tr>
      </thead>`;

  const colCount = activeMetricMode === 'full' ? 12 : 9;
  const bodies = LEADERBOARD_TIERS.map((group) => {
    const rows = group.models
      .map((m) => {
        const d = m[activeSplit];
        const cells = keys.map((k) => `<td>${fmtCell(d[k], ranks[k])}</td>`).join('');
        return `<tr class="${m.highlight ? 'highlight-row' : ''}">
          <th scope="row">${m.name}</th>
          ${cells}
          <td>${d.step.toFixed(2)}</td>
          <td>${m.falseAlarms}</td>
        </tr>`;
      })
      .join('');
    return `<tbody><tr class="tier-row"><th scope="rowgroup" colspan="${colCount}">${group.tier}</th></tr>${rows}</tbody>`;
  }).join('');

  el('leaderboard-table').innerHTML = head + bodies;
}

document.querySelectorAll('[data-split]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeSplit = btn.dataset.split;
    setPressed('[data-split]', btn);
    renderLeaderboard();
  });
});

el('metric-mode-select').addEventListener('change', (e) => {
  activeMetricMode = e.target.value;
  renderLeaderboard();
});
renderLeaderboard();

/* ==========================================================================
   6. Interactive Ablation Table (#ablations)
   ========================================================================== */
let activeAblModel = 'all';

function renderAblationTable() {
  const subset = activeAblModel === 'all' ? ABLATION_DATA : ABLATION_DATA.filter((g) => g.id === activeAblModel);
  el('ablation-summary').textContent =
    activeAblModel === 'all' ? 'All 4 ablated models · N / T / E F1 (%)' : `${subset[0].model} · Full vs. w/o Search / State / Memory`;

  const bodies = subset
    .map((group) => {
      // Find best and second-best per column within this model
      const splitKeys = ['gui', 'active', 'longterm', 'all'];
      const colRanks = {};
      for (const sk of splitKeys) {
        colRanks[sk] = [0, 1, 2].map((idx) => {
          const vals = [...new Set(group.rows.map((r) => r[sk][idx]))].sort((a, b) => b - a);
          return { best: vals[0], second: vals[1] };
        });
      }
      const rowsHtml = group.rows
        .map((r) => {
          const cells = splitKeys
            .map((sk) => {
              const nums = [0, 1, 2]
                .map((idx) => `<td>${fmtCell(r[sk][idx], colRanks[sk][idx])}</td>`)
                .join('');
              return nums + `<td>${r[sk][3].toFixed(2)}</td>`;
            })
            .join('');
          const cls = r.isFull ? 'highlight-row' : 'sub-row';
          const label = r.isFull ? `${group.model} (Full)` : r.variant;
          return `<tr class="${cls}"><th scope="row">${label}</th>${cells}</tr>`;
        })
        .join('');
      return `<tbody>${rowsHtml}</tbody>`;
    })
    .join('');

  el('ablation-tbody-wrap').innerHTML = `
    <thead>
      <tr>
        <th rowspan="2" scope="col">Model / Setting</th>
        <th colspan="4" scope="colgroup">GUI-Only (122)</th>
        <th colspan="4" scope="colgroup">Active (183)</th>
        <th colspan="4" scope="colgroup">Long-Term (68)</th>
        <th colspan="4" scope="colgroup">All (373)</th>
      </tr>
      <tr>
        <th>N</th><th>T</th><th>E</th><th>Step</th>
        <th>N</th><th>T</th><th>E</th><th>Step</th>
        <th>N</th><th>T</th><th>E</th><th>Step</th>
        <th>N</th><th>T</th><th>E</th><th>Step</th>
      </tr>
    </thead>
    ${bodies}`;
}

document.querySelectorAll('[data-abl-model]').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeAblModel = btn.dataset.ablModel;
    setPressed('[data-abl-model]', btn);
    renderAblationTable();
  });
});
renderAblationTable();

/* ==========================================================================
   7. Diagnostics Plot Switcher (#diagnostics)
   ========================================================================== */
function setDiagnosticPlot(key, btn) {
  const item = DIAGNOSTIC_PLOTS[key];
  if (!item) return;
  if (btn) setPressed('[data-diag-plot]', btn);
  el('diag-caption').textContent = item.caption;
  el('diag-note').textContent = item.note;

  if (item.type === 'judge') {
    el('diag-visual').innerHTML = `
      <div class="benchmark-scroll compact">
        <table aria-label="Cross-judge sensitivity results">
          <thead>
            <tr>
              <th scope="col">Generator</th>
              <th scope="col">Judge</th>
              <th scope="col">Need F1</th>
              <th scope="col">Time F1</th>
              <th scope="col">Evidence F1</th>
            </tr>
          </thead>
          <tbody>
            <tr class="highlight-row"><th scope="row">GPT-6.1 Sol</th><td>Qwen3.7-Plus (primary)</td><td>61.0</td><td>50.9</td><td><strong>42.6</strong></td></tr>
            <tr><th scope="row">GPT-6.1 Sol</th><td>DeepSeek-V4.1-Flash</td><td>63.5</td><td>52.4</td><td><strong>36.4</strong></td></tr>
            <tr><th scope="row">GPT-6.1 Sol</th><td>GLM-5.3</td><td>67.4</td><td>56.0</td><td><strong>44.5</strong></td></tr>
            <tr class="highlight-row"><th scope="row">Qwen3.8-Flash</th><td>Qwen3.7-Plus (primary)</td><td>39.8</td><td>30.6</td><td>20.8</td></tr>
            <tr><th scope="row">Qwen3.8-Flash</th><td>DeepSeek-V4.1-Flash</td><td>39.3</td><td>30.1</td><td>15.4</td></tr>
            <tr><th scope="row">Qwen3.8-Flash</th><td>GLM-5.3</td><td>45.3</td><td>35.2</td><td>24.5</td></tr>
          </tbody>
        </table>
      </div>`;
    el('diag-enlarge-btn').hidden = true;
  } else {
    el('diag-visual').innerHTML = `
      <button class="zoomable" type="button" data-enlarge="${item.full}" data-title="${item.title}" aria-label="Enlarge ${item.title}">
        <img src="${item.src}" alt="${item.title}" loading="lazy">
      </button>`;
    el('diag-enlarge-btn').hidden = false;
    el('diag-enlarge-btn').dataset.enlarge = item.full;
    el('diag-enlarge-btn').dataset.title = item.title;
  }
}

document.querySelectorAll('[data-diag-plot]').forEach((btn) => {
  btn.addEventListener('click', () => setDiagnosticPlot(btn.dataset.diagPlot, btn));
});
setDiagnosticPlot('errors', document.querySelector('[data-diag-plot="errors"]'));

/* ==========================================================================
   8. Qualitative Case Studies Explorer (#cases)
   ========================================================================== */
function setCaseStudy(key, btn) {
  const c = CASE_STUDIES[key];
  if (!c) return;
  if (btn) setPressed('[data-case-tab]', btn);
  el('case-title').textContent = c.title;
  el('case-chips').innerHTML = c.chips.map((ch) => `<span class="chip">${ch}</span>`).join('');
  el('case-takeaway').innerHTML = c.takeaway;

  if (c.mode === 'pair') {
    el('case-stage').innerHTML = `<div class="case-pair">${c.images
      .map(
        (im) =>
          `<button class="zoomable" type="button" data-enlarge="${im.full}" data-title="${im.title}" aria-label="Enlarge ${im.title}"><img src="${im.src}" alt="${im.title}" loading="lazy"></button>`
      )
      .join('')}</div>`;
  } else {
    el('case-stage').innerHTML = `<div class="case-single"><button class="zoomable" type="button" data-enlarge="${c.full}" data-title="${c.title}" aria-label="Enlarge ${c.title}"><img src="${c.src}" alt="${c.title}" loading="lazy"></button></div>`;
  }
}

document.querySelectorAll('[data-case-tab]').forEach((btn) => {
  btn.addEventListener('click', () => setCaseStudy(btn.dataset.caseTab, btn));
});
setCaseStudy('ablation_pair', document.querySelector('[data-case-tab="ablation_pair"]'));

/* ==========================================================================
   9. Copy BibTeX button
   ========================================================================== */
el('copy-bib').addEventListener('click', async () => {
  const text = el('bibtex-code').textContent.trim();
  const btn = el('copy-bib');
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Copied ✓';
    setTimeout(() => {
      btn.textContent = 'Copy BibTeX';
    }, 1800);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(el('bibtex-code'));
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    btn.textContent = 'Selected — press Ctrl/Cmd+C';
    setTimeout(() => {
      btn.textContent = 'Copy BibTeX';
    }, 2200);
  }
});
