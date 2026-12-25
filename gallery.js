/* Standalone interactive controller for the 54-state Licy Agent Orb gallery.
 * Zero dependencies; runs directly via file:// or local HTTP.
 */
(function () {
  'use strict';

  const { GROUPS, STATES, STATE_MAP } = window.OpOrbStates;
  const OpOrb = window.LicyAgentOrb;

  const groupLabelMap = Object.create(null);
  for (const g of GROUPS) groupLabelMap[g.id] = g.zh;

  const state = {
    selected: 'idle',
    group: 'all',
    query: '',
    cardSize: 96,
    paused: false,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    followPointer: true,
    autoTransition: false,
    darkTheme: false,
    progress: 0.65,
    chainTimer: null,
  };

  // DOM refs
  const els = {
    brandMark: document.getElementById('brand-mark'),
    heroMain: document.getElementById('hero-orb-main'),
    heroTrigger: document.getElementById('hero-orb-trigger'),
    cmp32: document.getElementById('cmp-32'),
    cmp48: document.getElementById('cmp-48'),
    cmp96: document.getElementById('cmp-96'),
    mockOrb32: document.getElementById('mock-orb-32'),
    inspGroup: document.getElementById('insp-group'),
    inspId: document.getElementById('insp-id'),
    inspZh: document.getElementById('insp-zh'),
    inspSummary: document.getElementById('insp-summary'),
    inspScene: document.getElementById('insp-scene'),
    inspMeta: document.getElementById('insp-meta'),
    btnPoke: document.getElementById('btn-poke'),
    btnReplay: document.getElementById('btn-replay'),
    btnChain: document.getElementById('btn-chain'),
    btnAuto: document.getElementById('btn-auto'),
    btnPause: document.getElementById('btn-pause'),
    btnReduced: document.getElementById('btn-reduced'),
    btnFollow: document.getElementById('btn-follow'),
    btnTheme: document.getElementById('btn-theme'),
    progressRange: document.getElementById('progress-range'),
    progressVal: document.getElementById('progress-val'),
    btnProgressNull: document.getElementById('btn-progress-null'),
    tabs: document.getElementById('group-tabs'),
    search: document.getElementById('search-input'),
    grid: document.getElementById('gallery-grid'),
    emptyMsg: document.getElementById('empty-msg'),
  };

  // Header brand emblem orb.
  const brandOrb = new OpOrb(els.brandMark, {
    size: 40,
    state: 'logo',
    label: 'Licy Agent Orb 标志',
    seed: 'brand-mark',
    followPointer: false,
  });

  // Hero stage synchronized orbs (main 144px + 32 / 48 / 96 + 32px composer mock).
  const heroOrbs = [
    new OpOrb(els.heroMain, { size: 144, compact: false, state: 'idle', label: '主预览球', seed: 'hero-main', followPointer: true, loopOneShot: true }),
    new OpOrb(els.cmp32, { size: 32, state: 'idle', label: '32px 对照球', seed: 'hero-cmp-32', followPointer: true, loopOneShot: true }),
    new OpOrb(els.cmp48, { size: 48, state: 'idle', label: '48px 对照球', seed: 'hero-cmp-48', followPointer: true, loopOneShot: true }),
    new OpOrb(els.cmp96, { size: 96, state: 'idle', label: '96px 对照球', seed: 'hero-cmp-96', followPointer: true, loopOneShot: true }),
    new OpOrb(els.mockOrb32, { size: 32, state: 'idle', label: '发送位模拟球', seed: 'hero-mock-32', followPointer: true, loopOneShot: true }),
  ];

  const cardEntries = [];

  function allOrbs() {
    return [brandOrb, ...heroOrbs, ...cardEntries.map((c) => c.orb)];
  }

  function clearChain() {
    if (state.chainTimer !== null) {
      window.clearTimeout(state.chainTimer);
      state.chainTimer = null;
    }
  }

  function renderInspector(id) {
    const def = STATE_MAP[id];
    if (!def) return;
    els.inspGroup.textContent = groupLabelMap[def.group] || def.group;
    els.inspId.textContent = def.id;
    els.inspZh.textContent = def.zh;
    els.inspSummary.textContent = def.summary;
    els.inspScene.textContent = def.opScene;

    const tags = [];
    if (def.expression) tags.push(`表情 ${def.expression}`);
    if (def.decor) tags.push(`装饰 ${def.decor}`);
    if (def.autoNext) {
      tags.push(`自动 → ${def.autoNext}${def.holdSeconds ? ` (${def.holdSeconds}s)` : ''}`);
    }
    if (def.oneShot) tags.push('一次性动作');

    els.inspMeta.replaceChildren();
    for (const text of tags) {
      const span = document.createElement('span');
      span.className = 'meta-tag';
      span.textContent = text;
      els.inspMeta.appendChild(span);
    }
  }

  function selectState(id, opts) {
    if (!STATE_MAP[id]) return;
    if (!(opts && opts.keepChain)) clearChain();
    state.selected = id;
    const restart = Boolean(opts && opts.restart);
    for (const orb of heroOrbs) {
      orb.setState(id, { restart });
      if (id === 'progress' || id === 'loading') orb.setProgress(state.progress);
    }
    renderInspector(id);
    for (const entry of cardEntries) {
      entry.card.setAttribute('data-active', entry.id === id ? 'true' : 'false');
    }
    if (state.autoTransition && !(opts && opts.keepChain)) scheduleAuto();
  }

  function scheduleAuto() {
    clearChain();
    const def = STATE_MAP[state.selected];
    if (!state.autoTransition || !def.autoNext || !STATE_MAP[def.autoNext]) return;
    state.chainTimer = window.setTimeout(() => selectState(def.autoNext, {restart:true}), (def.holdSeconds || 2) * 1000);
  }

  function applyFilter() {
    const q = state.query.trim().toLowerCase();
    let shown = 0;
    for (const entry of cardEntries) {
      const matchGroup = state.group === 'all' || entry.def.group === state.group;
      const matchText =
        !q ||
        entry.def.id.toLowerCase().includes(q) ||
        entry.def.zh.toLowerCase().includes(q) ||
        entry.def.summary.toLowerCase().includes(q) ||
        entry.def.opScene.toLowerCase().includes(q);
      const visible = matchGroup && matchText;
      entry.card.hidden = !visible;
      if (visible) shown++;
    }
    els.emptyMsg.hidden = shown > 0;
  }

  function buildTabs() {
    const defs = [
      { id: 'all', label: `全部 ${STATES.length}` },
      ...GROUPS.map((g) => ({ id: g.id, label: `${g.zh} ${g.count}` })),
    ];
    const buttons = [];
    for (let i = 0; i < defs.length; i++) {
      const item = defs[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab-btn';
      btn.textContent = item.label;
      btn.setAttribute('data-group', item.id);
      btn.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
      btn.addEventListener('click', () => {
        state.group = item.id;
        for (const b of buttons) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        }
        applyFilter();
      });
      els.tabs.appendChild(btn);
      buttons.push(btn);
    }
  }

  function tagLine(def) {
    const parts = [];
    if (def.expression) parts.push(`表情 ${def.expression}`);
    if (def.decor) parts.push(`装饰 ${def.decor}`);
    if (def.autoNext) parts.push(`→ ${def.autoNext}${def.holdSeconds ? ` ${def.holdSeconds}s` : ''}`);
    return parts.join(' · ');
  }

  function buildGrid() {
    const frag = document.createDocumentFragment();
    for (const def of STATES) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'g-card';
      card.setAttribute('data-group', def.group);
      card.setAttribute('data-state-id', def.id);
      card.setAttribute('data-active', def.id === state.selected ? 'true' : 'false');

      const stage = document.createElement('div');
      stage.className = 'g-stage';

      const title = document.createElement('div');
      title.className = 'g-title';
      const zh = document.createElement('span');
      zh.className = 'g-zh';
      zh.textContent = def.zh;
      const idEl = document.createElement('span');
      idEl.className = 'g-id';
      idEl.textContent = def.id;
      title.append(zh, idEl);

      const tagText = tagLine(def);
      const tags = document.createElement('div');
      tags.className = 'g-tags';
      if (tagText) {
        tags.textContent = tagText;
      } else {
        tags.hidden = true;
      }

      const scene = document.createElement('div');
      scene.className = 'g-scene';
      const sceneKey = document.createElement('span');
      sceneKey.className = 'g-scene-k';
      sceneKey.textContent = '触发';
      const sceneVal = document.createElement('span');
      sceneVal.className = 'g-scene-v';
      sceneVal.textContent = def.opScene;
      scene.append(sceneKey, sceneVal);

      card.append(stage, title, tags, scene);
      frag.appendChild(card);

      const orb = new OpOrb(stage, {
        size: state.cardSize,
        state: def.id,
        label: def.zh,
        seed: 'card-' + def.id,
        followPointer: false,
        loopOneShot: true,
        progress: def.id === 'progress' ? state.progress : null,
      });

      card.addEventListener('click', () => {
        orb.setState(def.id, { restart: true });
        orb.poke('bounce');
        selectState(def.id, { restart: true });
      });

      cardEntries.push({ id: def.id, def, card, orb });
    }
    els.grid.appendChild(frag);
  }

  function applyCardSize(px) {
    state.cardSize = px;
    els.grid.setAttribute('data-card-size', String(px));
    for (const entry of cardEntries) entry.orb.setSize(px);
    for (const btn of document.querySelectorAll('.seg-btn[data-size]')) {
      btn.setAttribute('aria-pressed', Number(btn.getAttribute('data-size')) === px ? 'true' : 'false');
    }
  }

  function runWorkflowChain() {
    clearChain();
    const seq = ['idle', 'listening', 'thinking', 'coding', 'running', 'finished', 'idle'];
    let idx = 0;
    const step = () => {
      const target = seq[idx++];
      selectState(target, { restart: true, keepChain: true });
      if (idx < seq.length) {
        state.chainTimer = window.setTimeout(step, 1700);
      } else {
        state.chainTimer = null;
      }
    };
    step();
  }

  // Bind global controls
  for (const btn of document.querySelectorAll('.seg-btn[data-size]')) {
    btn.addEventListener('click', () => applyCardSize(Number(btn.getAttribute('data-size'))));
  }

  for (const btn of document.querySelectorAll('[data-quick]')) {
    btn.addEventListener('click', () => selectState(btn.getAttribute('data-quick'), { restart: true }));
  }

  els.heroTrigger.addEventListener('click', () => {
    for (const orb of heroOrbs) orb.poke('bounce');
  });

  els.btnPoke.addEventListener('click', () => {
    for (const orb of heroOrbs) orb.poke('bounce');
  });

  els.btnReplay.addEventListener('click', () => {
    selectState(state.selected, { restart: true });
  });

  els.btnChain.addEventListener('click', runWorkflowChain);

  els.btnAuto.addEventListener('click', () => {
    state.autoTransition = !state.autoTransition;
    els.btnAuto.setAttribute('aria-pressed', String(state.autoTransition));
    clearChain();
    if (state.autoTransition) scheduleAuto();
  });

  els.btnPause.addEventListener('click', () => {
    state.paused = !state.paused;
    els.btnPause.textContent = state.paused ? '继续播放' : '暂停全部';
    for (const orb of allOrbs()) orb.setPaused(state.paused);
  });

  els.btnReduced.addEventListener('click', () => {
    state.reducedMotion = !state.reducedMotion;
    els.btnReduced.setAttribute('aria-pressed', String(state.reducedMotion));
    for (const orb of allOrbs()) orb.setReducedMotion(state.reducedMotion);
  });

  els.btnFollow.addEventListener('click', () => {
    state.followPointer = !state.followPointer;
    els.btnFollow.setAttribute('aria-pressed', String(state.followPointer));
    for (const orb of heroOrbs) orb.setFollowPointer(state.followPointer);
  });

  els.btnTheme.addEventListener('click', () => {
    state.darkTheme = !state.darkTheme;
    document.documentElement.setAttribute('data-theme', state.darkTheme ? 'dark' : 'light');
    els.btnTheme.setAttribute('aria-pressed', String(state.darkTheme));
    els.btnTheme.textContent = state.darkTheme ? '浅色底' : '深色底';
  });

  els.progressRange.addEventListener('input', () => {
    const val = Number(els.progressRange.value) / 100;
    state.progress = val;
    els.progressVal.textContent = `${Math.round(val * 100)}%`;
    for (const orb of heroOrbs) orb.setProgress(val);
    const progCard = cardEntries.find((c) => c.id === 'progress');
    if (progCard) progCard.orb.setProgress(val);
    const loadCard = cardEntries.find((c) => c.id === 'loading');
    if (loadCard) loadCard.orb.setProgress(val);
  });

  els.btnProgressNull.addEventListener('click', () => {
    state.progress = null;
    els.progressVal.textContent = '未知';
    for (const orb of heroOrbs) orb.setProgress(null);
    const loadCard = cardEntries.find((c) => c.id === 'loading');
    if (loadCard) loadCard.orb.setProgress(null);
    const progCard = cardEntries.find((c) => c.id === 'progress');
    if (progCard) progCard.orb.setProgress(null);
  });

  els.search.addEventListener('input', () => {
    state.query = els.search.value;
    applyFilter();
  });

  // Expose lightweight debug handle for automated browser verification.
  window.__opOrbGallery = {
    getState: () => ({ ...state }),
    selectState,
    applyCardSize,
    getHeroSnapshots: () => heroOrbs.map((o) => o.snapshot()),
    getCardCount: () => cardEntries.length,
    getCardSnapshots: () => cardEntries.map((c) => c.orb.snapshot()),
  };

  buildTabs();
  buildGrid();
  renderInspector(state.selected);
  els.btnReduced.setAttribute("aria-pressed", String(state.reducedMotion));
  for (const orb of allOrbs()) orb.setReducedMotion(state.reducedMotion);
})();
