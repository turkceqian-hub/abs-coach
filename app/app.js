import {
  PROFILE,
  DAY_LABELS,
  ANKLE_RULES,
  ANKLE_WARMUP,
  PHASES,
  RAINY_DAY_OPTIONS,
  DIET_OUTSIDE,
  DIET_HOME,
  WEEKLY_SHOPPING,
  getDayPlan,
  resolveDayPlanForRecord
} from './data.js';
import {
  getTodayKey,
  getMondayBasedDayIndex,
  getMondayBasedDayIndexFromKey,
  parseDateKey,
  shiftDateKey,
  inferWeekForDateKey,
  createEmptyState,
  createEmptyDay,
  loadState,
  saveState,
  loadSyncConfig,
  saveSyncConfig,
  clearSyncToken,
  loadGfPin,
  saveGfPin,
  clearGfPin,
  shouldApplyRemoteState,
  isDayCheckedIn,
  getDaySetCompletion,
  getDayExerciseBreakdown,
  computeActivityRings,
  computeStats,
  computeAbsCharge,
  getGirlfriendCoachSignal,
  encodeSnapshot,
  decodeSnapshot,
  fetchGistData,
  pushGistData,
  buildLineReport
} from './sync.js';
import { initClickSpark } from './motion.js';

const params = new URLSearchParams(window.location.search);
const paramMode = (params.get('mode') || '').trim();
const paramGist = (params.get('gist') || '').trim();
const paramSnap = (params.get('snap') || '').trim();
const paramTab = (params.get('tab') || '').trim();

// Resolve Girlfriend Mode (URL ?mode=gf OR pinned full-screen Pixel PWA)
let gfPin = loadGfPin();
if (paramMode === 'gf' && paramGist) {
  gfPin = saveGfPin(paramGist);
} else if (!paramMode && !paramSnap && paramGist) {
  // Owner device quick-import link (?gist=<id>, never includes token)
  const existingCfg = loadSyncConfig();
  saveSyncConfig({
    gistId: paramGist,
    token: existingCfg.token,
    autoPush: existingCfg.token ? existingCfg.autoPush : true
  });
  if (gfPin.gfPinned) {
    gfPin = clearGfPin();
  }
}

const isPinnedGfSession = !paramMode && !paramSnap && !paramGist && gfPin.gfPinned && Boolean(gfPin.gistId);
const isGfMode = paramMode === 'gf' || isPinnedGfSession;
const activeGfGistId = isGfMode ? (paramGist || gfPin.gistId || '') : '';

const HERO_RING_OUTER_C = 351.86; // 2 * PI * 56
const HERO_RING_MID_C = 279.60; // 2 * PI * 44.5
const HERO_RING_INNER_C = 207.35; // 2 * PI * 33
const PULL_THROTTLE_MS = 15000;

let state = loadState();
let gfRemoteState = null;
let gfLoadError = '';
let gfLoading = false;

let activeTab = isGfMode ? 'gf' : ['today', 'plan', 'diet', 'stats', 'gf', 'sync'].includes(paramTab) ? paramTab : 'today';
let activeDateKey = getTodayKey();
let gfSelectedDateKey = getTodayKey();
let selectedWeek = state.currentWeek || 1;
let selectedDayIndex = getMondayBasedDayIndex();
let activeDietView = 'outside';

// Cloud sync runtime state
let autoPushTimeout = null;
let lastPullAt = 0;
let isSyncBusy = false;

// Micro-animation transient state
let lastJustCheckedSetKey = '';
let lastDisplayedHeroPct = null;
let lastHeroWas100 = false;
let shouldRollStatsNumbers = true;
let shouldRollGfNumbers = true;
let shouldAnimateGfWall = true;

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function animateNumber(el, fromVal, toVal, formatter, duration = 380) {
  if (!el) return;
  if (prefersReducedMotion() || fromVal === toVal || !Number.isFinite(fromVal) || !Number.isFinite(toVal)) {
    el.textContent = formatter(toVal);
    return;
  }
  const start = performance.now();
  function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(fromVal + (toVal - fromVal) * eased);
    el.textContent = formatter(val);
    if (t < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = formatter(toVal);
    }
  }
  requestAnimationFrame(step);
}

function buildAbsBadgeHtml(charge, variant = 'compact') {
  const cells = [
    { x: 14, y: 14 },
    { x: 48, y: 14 },
    { x: 14, y: 42 },
    { x: 48, y: 42 },
    { x: 14, y: 70 },
    { x: 48, y: 70 }
  ];
  const rects = cells
    .map(
      (c, i) =>
        `<rect class="abs-badge__cell ${i < charge.unlocked ? 'abs-badge__cell--on' : 'abs-badge__cell--idle'}" style="--cell-i: ${i}" x="${c.x}" y="${c.y}" width="26" height="22" rx="3"></rect>`
    )
    .join('');
  const cls = variant === 'panel' ? 'abs-badge abs-badge--panel' : 'abs-badge';
  return `
    <div class="${cls}">
      <svg class="abs-badge-svg" viewBox="0 0 88 106" role="img" aria-label="六塊腹肌充能進度徽章，已點亮 ${charge.unlocked} / ${charge.total} 格">
        <rect class="abs-badge__frame" x="4" y="4" width="80" height="98" rx="6"></rect>
        ${rects}
      </svg>
      <div class="abs-badge__info">
        <div class="abs-badge__head">
          <span class="abs-badge__title">六塊腹肌充能</span>
          <span class="abs-badge__count">${charge.unlocked} / ${charge.total} 格</span>
        </div>
        <p class="abs-badge__desc">${esc(charge.nextRuleText)}</p>
      </div>
    </div>
  `;
}

function pulseElement(el, className) {
  if (!el || prefersReducedMotion()) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function safeVibrate(pattern) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    if (!navigator.userActivation || navigator.userActivation.hasBeenActive) {
      navigator.vibrate(pattern);
    }
  }
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatShortTime(isoOrDate = new Date()) {
  const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

function setSyncBadge(text, variant = 'default') {
  const btn = document.getElementById('btn-topbar-sync');
  const lbl = document.getElementById('topbar-sync-label');
  if (lbl) lbl.textContent = text;
  if (btn) {
    btn.classList.remove('sync-chip--synced', 'sync-chip--error');
    if (variant === 'synced') btn.classList.add('sync-chip--synced');
    if (variant === 'error') btn.classList.add('sync-chip--error');
  }
}

function updateIdleSyncBadge() {
  if (isGfMode) {
    if (activeGfGistId) {
      const ts = gfRemoteState && gfRemoteState.updatedAt ? formatShortTime(gfRemoteState.updatedAt) : '';
      setSyncBadge(ts ? `已同步 ${ts}` : '雲端關注', ts ? 'synced' : 'default');
    } else if (paramSnap) {
      setSyncBadge('快照檢視', 'default');
    } else {
      setSyncBadge('本機預覽', 'default');
    }
    return;
  }
  const cfg = loadSyncConfig();
  if (!cfg.gistId) {
    setSyncBadge('本機模式', 'default');
  } else if (state.updatedAt) {
    setSyncBadge(`已同步 ${formatShortTime(state.updatedAt)}`, 'synced');
  } else {
    setSyncBadge('雲端待同步', 'default');
  }
}

function isRetroactiveMode() {
  return !isGfMode && activeDateKey !== getTodayKey();
}

function getRetroDateShortLabel(dateKey = activeDateKey) {
  return dateKey.slice(5);
}

function syncSelectionForActiveDate() {
  const todayKey = getTodayKey();
  const existing = state.days && state.days[activeDateKey];
  if (existing) {
    selectedWeek =
      Number(existing.week) >= 1 && Number(existing.week) <= 12
        ? Number(existing.week)
        : inferWeekForDateKey(activeDateKey, state.startDate, state.currentWeek);
    selectedDayIndex =
      typeof existing.dayIndex === 'number' && existing.dayIndex >= 0 && existing.dayIndex <= 6
        ? existing.dayIndex
        : getMondayBasedDayIndexFromKey(activeDateKey);
    return;
  }
  if (activeDateKey === todayKey) {
    selectedWeek =
      Number(state.currentWeek) >= 1 && Number(state.currentWeek) <= 12 ? Number(state.currentWeek) : 1;
    selectedDayIndex = getMondayBasedDayIndex();
  } else {
    selectedWeek = inferWeekForDateKey(activeDateKey, state.startDate, state.currentWeek);
    selectedDayIndex = getMondayBasedDayIndexFromKey(activeDateKey);
  }
}

// Read-only view helper: NEVER mutates state.days when simply browsing a date
function getViewDayRecord(dateKey = activeDateKey) {
  const existing = state.days && state.days[dateKey];
  if (existing) return existing;
  return createEmptyDay(selectedWeek, selectedDayIndex);
}

// Write helper: ONLY called when the user actually edits/checks/inputs on that date
function getOrCreateDayRecord(dateKey = activeDateKey) {
  if (!state.days[dateKey]) {
    const inferredWeek =
      dateKey === activeDateKey
        ? selectedWeek
        : inferWeekForDateKey(dateKey, state.startDate, state.currentWeek);
    const inferredDay =
      dateKey === activeDateKey ? selectedDayIndex : getMondayBasedDayIndexFromKey(dateKey);
    state.days[dateKey] = createEmptyDay(inferredWeek, inferredDay);
  }
  const rec = state.days[dateKey];
  if (!rec.warmupDone || typeof rec.warmupDone !== 'object') rec.warmupDone = {};
  if (!rec.setsDone || typeof rec.setsDone !== 'object') rec.setsDone = {};
  if (!rec.skippedEx || typeof rec.skippedEx !== 'object') rec.skippedEx = {};
  return rec;
}

function setRetroHint(msg = '') {
  const hintEl = document.getElementById('retro-date-hint');
  if (!hintEl) return;
  hintEl.textContent = msg;
  hintEl.hidden = !msg;
}

function setActiveDate(nextDateKey, { showHint = false } = {}) {
  if (isGfMode) return false;
  const todayKey = getTodayKey();
  if (!parseDateKey(nextDateKey)) {
    if (showHint) setRetroHint('日期格式不正確，請重新選擇。');
    renderRetroControls();
    return false;
  }
  if (nextDateKey > todayKey) {
    if (showHint) setRetroHint('不可選擇未來日期，僅支援今日與過去日期補打卡。');
    renderRetroControls();
    return false;
  }

  activeDateKey = nextDateKey;
  setRetroHint('');
  syncSelectionForActiveDate();
  lastDisplayedHeroPct = null;
  lastHeroWas100 = false;
  const savedEl = document.getElementById('checkin-saved-state');
  if (savedEl) {
    savedEl.textContent =
      activeDateKey === todayKey
        ? '自動儲存'
        : state.days && state.days[activeDateKey]
          ? '已載入既有紀錄'
          : '尚無紀錄';
  }
  renderActiveTab();
  return true;
}

function renderRetroControls() {
  const todayKey = getTodayKey();
  const yesterdayKey = shiftDateKey(todayKey, -1);
  const retro = isRetroactiveMode();

  const banner = document.getElementById('retro-mode-banner');
  const bannerTitle = document.getElementById('retro-banner-title');
  const bannerSub = document.getElementById('retro-banner-sub');
  if (banner) {
    banner.hidden = !retro;
    if (retro) {
      const weekdayLabel = DAY_LABELS[getMondayBasedDayIndexFromKey(activeDateKey)];
      if (bannerTitle) bannerTitle.textContent = `補打卡模式：${activeDateKey}（${weekdayLabel}）`;
      if (bannerSub) {
        const hasExisting = Boolean(state.days && state.days[activeDateKey]);
        bannerSub.textContent = hasExisting
          ? '已載入該日既有紀錄；所有修改只會寫入此日期，不影響今日資料。'
          : '該日尚無紀錄；僅在你勾選或輸入內容後才會寫入此日期，純瀏覽不會建立空紀錄。';
      }
    }
  }

  const retroBar = document.getElementById('retro-bar');
  if (retroBar) {
    retroBar.hidden = isGfMode;
    retroBar.classList.toggle('retro-bar--active', retro);
  }

  const btnToday = document.getElementById('btn-retro-today');
  const btnYesterday = document.getElementById('btn-retro-yesterday');
  if (btnToday) btnToday.setAttribute('aria-pressed', String(activeDateKey === todayKey));
  if (btnYesterday) btnYesterday.setAttribute('aria-pressed', String(activeDateKey === yesterdayKey));

  const dateInput = document.getElementById('input-retro-date');
  if (dateInput) {
    const oneYearAgo = shiftDateKey(todayKey, -365);
    const beforeStart = state.startDate && parseDateKey(state.startDate) ? shiftDateKey(state.startDate, -90) : oneYearAgo;
    const minKey = beforeStart < oneYearAgo ? beforeStart : oneYearAgo;
    dateInput.min = minKey;
    dateInput.max = todayKey;
    if (dateInput.value !== activeDateKey) dateInput.value = activeDateKey;
  }

  const recentSelect = document.getElementById('select-retro-recent');
  if (recentSelect) {
    const options = [];
    let hasActiveInRecent = false;
    for (let i = 0; i < 14; i += 1) {
      const k = shiftDateKey(todayKey, -i);
      if (k === activeDateKey) hasActiveInRecent = true;
      const dayLbl = DAY_LABELS[getMondayBasedDayIndexFromKey(k)];
      const rec = (state.days && state.days[k]) || null;
      const comp = rec ? getDaySetCompletion(rec) : { done: 0, total: 0, pct: 0 };
      const status =
        rec && (rec.workoutComplete || comp.pct >= 80)
          ? '已完訓'
          : isDayCheckedIn(rec)
            ? '已打卡'
            : '未填';
      const prefix = i === 0 ? '今日・' : i === 1 ? '昨天・' : '';
      options.push(
        `<option value="${esc(k)}"${k === activeDateKey ? ' selected' : ''}>${esc(
          `${k.slice(5)} (${prefix}${dayLbl}) · ${status}`
        )}</option>`
      );
    }
    if (!hasActiveInRecent) {
      const dayLbl = DAY_LABELS[getMondayBasedDayIndexFromKey(activeDateKey)];
      const rec = (state.days && state.days[activeDateKey]) || null;
      const status = isDayCheckedIn(rec) ? '已有紀錄' : '補打卡日期';
      options.push(
        `<option value="${esc(activeDateKey)}" selected>${esc(
          `${activeDateKey} (${dayLbl}) · ${status}`
        )}</option>`
      );
    }
    recentSelect.innerHTML = options.join('');
    recentSelect.value = activeDateKey;
  }
}

function renderActiveTab() {
  renderRetroControls();
  if (activeTab === 'today') renderToday();
  if (activeTab === 'plan') renderPlan();
  if (activeTab === 'diet') renderDiet();
  if (activeTab === 'stats') renderStats();
  if (activeTab === 'gf') renderGirlfriendPanel();
  if (activeTab === 'sync') renderSyncPanel();
}

function persistAndMaybeSync(feedbackText = '') {
  saveState(state);
  const el = document.getElementById('checkin-saved-state');
  if (el) el.textContent = feedbackText || '已儲存';

  const cfg = loadSyncConfig();
  if (cfg.autoPush && cfg.gistId && cfg.token && !isGfMode) {
    setSyncBadge('同步中...', 'default');
    if (autoPushTimeout) clearTimeout(autoPushTimeout);
    autoPushTimeout = setTimeout(async () => {
      autoPushTimeout = null;
      try {
        const ts = await pushGistData(cfg.gistId, cfg.token, state);
        const hm = formatShortTime(ts);
        setSyncBadge(`已同步 ${hm}`, 'synced');
        const lastEl = document.getElementById('sync-last-push');
        if (lastEl) lastEl.textContent = `已同步 ${new Date(ts).toLocaleTimeString('zh-TW', { hour12: false })}`;
      } catch {
        setSyncBadge('推送失敗', 'error');
      }
    }, 1500);
  } else if (cfg.gistId && !cfg.token && !isGfMode) {
    setSyncBadge('僅讀取 (缺Token)', 'default');
  }
}

async function pullFromCloudIfNewer({ force = false, pushIfLocalNewer = false } = {}) {
  const now = Date.now();
  if (!force && now - lastPullAt < PULL_THROTTLE_MS) return;
  if (isSyncBusy) return;

  if (isGfMode) {
    if (!activeGfGistId) return;
    isSyncBusy = true;
    lastPullAt = now;
    setSyncBadge('更新中...', 'default');
    try {
      gfRemoteState = await fetchGistData(activeGfGistId);
      gfLoadError = '';
      gfLoading = false;
      const badge = document.getElementById('header-week-badge');
      if (badge) badge.textContent = `W${pad2(gfRemoteState.currentWeek || 1)} / 12`;
      setSyncBadge(`已同步 ${formatShortTime(new Date())}`, 'synced');
      renderGirlfriendPanel();
    } catch (err) {
      gfLoading = false;
      gfLoadError = err.message || '無法讀取雲端資料';
      setSyncBadge('讀取失敗', 'error');
      renderGirlfriendPanel();
    } finally {
      isSyncBusy = false;
    }
    return;
  }

  const cfg = loadSyncConfig();
  if (!cfg.gistId) {
    if (force) setTab('sync');
    return;
  }
  if (!force && autoPushTimeout) return;

  isSyncBusy = true;
  lastPullAt = now;
  setSyncBadge('同步中...', 'default');
  try {
    let remote = null;
    try {
      remote = await fetchGistData(cfg.gistId);
    } catch (readErr) {
      // Allow manual push when remote gist is still uninitialized {}
      if (pushIfLocalNewer && cfg.token && Object.keys(state.days || {}).length > 0) {
        const ts = await pushGistData(cfg.gistId, cfg.token, state);
        setSyncBadge(`已同步 ${formatShortTime(ts)}`, 'synced');
        const lastEl = document.getElementById('sync-last-push');
        if (lastEl) lastEl.textContent = `已同步 ${new Date(ts).toLocaleTimeString('zh-TW', { hour12: false })}`;
        return;
      }
      throw readErr;
    }

    if (shouldApplyRemoteState(state, remote, Boolean(autoPushTimeout))) {
      state = {
        version: 1,
        updatedAt: remote.updatedAt || new Date().toISOString(),
        currentWeek: Number(remote.currentWeek) >= 1 && Number(remote.currentWeek) <= 12 ? Number(remote.currentWeek) : 1,
        startDate: typeof remote.startDate === 'string' ? remote.startDate : getTodayKey(),
        days: remote.days && typeof remote.days === 'object' ? remote.days : {}
      };
      syncSelectionForActiveDate();
      saveState(state, { preserveUpdatedAt: true });
      renderActiveTab();
      const savedEl = document.getElementById('checkin-saved-state');
      if (savedEl) savedEl.textContent = `已從雲端更新 ${formatShortTime(new Date())}`;
    } else if (pushIfLocalNewer && cfg.token) {
      if (autoPushTimeout) {
        clearTimeout(autoPushTimeout);
        autoPushTimeout = null;
      }
      await pushGistData(cfg.gistId, cfg.token, state);
    }

    const hm = formatShortTime(new Date());
    setSyncBadge(`已同步 ${hm}`, 'synced');
    const lastEl = document.getElementById('sync-last-push');
    if (lastEl) lastEl.textContent = `已同步 ${new Date().toLocaleTimeString('zh-TW', { hour12: false })}`;
    return 'synced';
  } catch {
    setSyncBadge('同步失敗', 'error');
    return 'error';
  } finally {
    isSyncBusy = false;
  }
}

function bindPullToSync() {
  const indicator = document.getElementById('ptr-indicator');
  const label = document.getElementById('ptr-label');
  if (!indicator || !label) return;

  const THRESHOLD = 64;
  let tracking = false;
  let startY = 0;
  let currentDy = 0;
  let hideTimer = null;

  function resetIndicator() {
    indicator.hidden = true;
    indicator.dataset.ready = 'false';
    indicator.style.transform = 'translate3d(-50%, 0, 0)';
  }

  document.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1 || window.scrollY > 0 || isSyncBusy) {
        tracking = false;
        return;
      }
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        tracking = false;
        return;
      }
      tracking = true;
      startY = e.touches[0].clientY;
      currentDy = 0;
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    },
    { passive: true }
  );

  document.addEventListener(
    'touchmove',
    (e) => {
      if (!tracking || e.touches.length !== 1) return;
      const dy = e.touches[0].clientY - startY;
      if (dy <= 14 || window.scrollY > 0) {
        if (dy <= 0) {
          currentDy = 0;
          resetIndicator();
        }
        return;
      }
      currentDy = dy;
      const shiftY = Math.min(36, Math.round((dy - 14) * 0.42));
      indicator.hidden = false;
      indicator.style.transform = `translate3d(-50%, ${shiftY}px, 0)`;
      if (dy >= THRESHOLD) {
        indicator.dataset.ready = 'true';
        label.textContent = '放開立即同步';
      } else {
        indicator.dataset.ready = 'false';
        label.textContent = '下拉重新同步';
      }
    },
    { passive: true }
  );

  async function finishPull() {
    if (!tracking) return;
    tracking = false;
    if (currentDy < THRESHOLD) {
      resetIndicator();
      return;
    }

    indicator.hidden = false;
    indicator.dataset.ready = 'true';
    indicator.style.transform = 'translate3d(-50%, 16px, 0)';
    label.textContent = '同步中...';

    try {
      if (isGfMode) {
        if (activeGfGistId) {
          await loadGfRemoteSource();
          label.textContent = gfLoadError ? '同步失敗，請稍後再試' : '已同步最新資料';
        } else {
          renderGirlfriendPanel();
          label.textContent = '已重新整理本機畫面';
        }
      } else {
        const cfg = loadSyncConfig();
        if (cfg.gistId) {
          const outcome = await pullFromCloudIfNewer({ force: true, pushIfLocalNewer: true });
          label.textContent = outcome === 'error' ? '同步失敗，請稍後再試' : '已同步最新資料';
        } else {
          renderActiveTab();
          label.textContent = '已重新整理本機畫面';
        }
      }
    } catch {
      label.textContent = '同步失敗，請稍後再試';
    }

    hideTimer = setTimeout(() => {
      resetIndicator();
    }, 1100);
  }

  document.addEventListener('touchend', finishPull, { passive: true });
  document.addEventListener('touchcancel', () => {
    tracking = false;
    resetIndicator();
  }, { passive: true });
}

function setTab(tabName) {
  if (tabName === 'stats' && activeTab !== 'stats') shouldRollStatsNumbers = true;
  if (tabName === 'gf' && activeTab !== 'gf') {
    shouldRollGfNumbers = true;
    shouldAnimateGfWall = true;
  }
  activeTab = tabName;
  const panels = ['today', 'plan', 'diet', 'stats', 'gf', 'sync'];
  for (const name of panels) {
    const panel = document.getElementById(`panel-${name}`);
    if (panel) panel.hidden = name !== tabName;
  }
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.tab === tabName));
  });

  if (!isGfMode) {
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set('tab', tabName);
    nextUrl.searchParams.delete('gist');
    window.history.replaceState({}, '', nextUrl.toString());
  }

  renderActiveTab();
}

function renderAnkleGuard(ankleLevel) {
  const box = document.getElementById('ankle-guard-box');
  const heading = document.getElementById('ankle-status-heading');
  const guidance = document.getElementById('ankle-status-guidance');
  if (!box || !heading || !guidance) return;

  box.classList.remove('ankle-guard--yellow', 'ankle-guard--red');
  if (ankleLevel === 'yellow') box.classList.add('ankle-guard--yellow');
  if (ankleLevel === 'red') box.classList.add('ankle-guard--red');

  const rule = ANKLE_RULES.find((r) => r.level === ankleLevel) || ANKLE_RULES[0];
  heading.textContent = `腳踝內側舊傷狀態：${rule.name}`;
  guidance.textContent = rule.action;

  document.querySelectorAll('[data-ankle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.ankle === ankleLevel));
  });
}

function renderToday() {
  const rec = getViewDayRecord(activeDateKey);
  const retro = isRetroactiveMode();
  const shortDate = getRetroDateShortLabel(activeDateKey);
  const isRainy = Boolean(rec.rainyMode);
  const plan = resolveDayPlanForRecord(rec, selectedWeek, selectedDayIndex, {
    rainyMode: isRainy,
    useExplicitSelection: true
  });
  const stats = computeStats(state);

  renderRetroControls();

  const badge = document.getElementById('header-week-badge');
  if (badge) badge.textContent = `W${pad2(selectedWeek)} / 12`;

  const heroBox = document.getElementById('today-mission-hero');
  if (heroBox) heroBox.classList.toggle('mission-hero--retro', retro);

  const heading = document.getElementById('today-heading');
  const sub = document.getElementById('today-sub');
  const dateLabel = document.getElementById('today-date-label');
  const heroWeekCode = document.getElementById('hero-week-code');
  const heroWeightGap = document.getElementById('hero-weight-gap');
  const heroWeightLabel = document.getElementById('hero-weight-label');

  if (heading) heading.textContent = `第 ${selectedWeek} 週 ${DAY_LABELS[selectedDayIndex]}：${plan.title}`;
  if (sub) sub.textContent = `${plan.summary} 預估 ${plan.duration}。`;
  if (dateLabel) {
    const dayLbl = DAY_LABELS[getMondayBasedDayIndexFromKey(activeDateKey)];
    const legacyTag = plan.isLegacyPlan ? ' | 舊版課表紀錄' : '';
    dateLabel.textContent = retro
      ? `補打卡 ${activeDateKey} (${dayLbl}) | Phase ${plan.phase}${legacyTag}`
      : `${activeDateKey} | Phase ${plan.phase}${legacyTag}`;
    dateLabel.classList.toggle('poster-phase--retro', retro);
  }
  if (heroWeekCode) heroWeekCode.textContent = `W${pad2(selectedWeek)} / D${pad2(selectedDayIndex + 1)}`;

  if (heroWeightGap && heroWeightLabel) {
    if (stats.latestWeight !== null) {
      heroWeightGap.textContent = `-${stats.remainingTo12w.toFixed(1)} KG`;
      heroWeightLabel.textContent = `目前 ${stats.latestWeight.toFixed(1)} kg (目標 76.0)`;
    } else {
      heroWeightGap.textContent = `-${(PROFILE.startWeightKg - PROFILE.target12wKg).toFixed(1)} KG`;
      heroWeightLabel.textContent = '起始 83.0 kg (目標 76.0)';
    }
  }

  const weekSelect = document.getElementById('select-week');
  if (weekSelect) weekSelect.value = String(selectedWeek);

  document.querySelectorAll('[data-day]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.day) === selectedDayIndex));
  });

  renderAnkleGuard(rec.ankle || 'green');

  // Rainy-day mode switcher (Tue / Sat cardio days only)
  const rainyBox = document.getElementById('rainy-mode-box');
  const rainyPanel = document.getElementById('rainy-options-panel');
  const btnRainyOff = document.getElementById('btn-rainy-off');
  const btnRainyOn = document.getElementById('btn-rainy-on');
  if (rainyBox) {
    rainyBox.hidden = !plan.supportsRainyMode;
    if (plan.supportsRainyMode) {
      if (btnRainyOff) btnRainyOff.setAttribute('aria-pressed', String(!isRainy));
      if (btnRainyOn) btnRainyOn.setAttribute('aria-pressed', String(isRainy));
      if (rainyPanel) {
        rainyPanel.hidden = !isRainy;
        if (isRainy) {
          rainyPanel.innerHTML = RAINY_DAY_OPTIONS.map(
            (opt) => `
            <div class="rainy-option-item">
              <div class="rainy-option-title">${esc(opt.title)}</div>
              <p class="rainy-option-desc">${esc(opt.detail)}</p>
            </div>
          `
          ).join('');
        }
      }
    }
  }

  // Warmup section
  const wuSection = document.getElementById('warmup-section');
  const wuList = document.getElementById('warmup-list');
  const wuText = document.getElementById('warmup-progress-text');
  if (wuSection && wuList && wuText) {
    wuSection.hidden = !plan.needsWarmup;
    if (plan.needsWarmup) {
      let wuDoneCount = 0;
      wuList.innerHTML = ANKLE_WARMUP.map((wu, idx) => {
        const checked = Boolean(rec.warmupDone && rec.warmupDone[wu.id]);
        if (checked) wuDoneCount += 1;
        return `
          <li class="ex-row ${checked ? 'ex-row--done' : ''}">
            <div class="ex-num" aria-hidden="true">W${idx + 1}</div>
            <div class="ex-body">
              <div class="ex-row__top">
                <h3 class="ex-name">${esc(wu.name)}</h3>
                <div class="action-row">
                  <button class="set-check" type="button" data-wu-id="${esc(wu.id)}" aria-pressed="${checked}">${checked ? '已完成' : '完成熱身'}</button>
                </div>
              </div>
              <div class="ex-specs">
                <span class="ex-spec-item">份量 <span class="ex-spec-val">${esc(wu.reps)}</span></span>
                <span class="ex-spec-item">節奏 <span class="ex-spec-val">${esc(wu.tempo)}</span></span>
              </div>
              <details class="ex-details">
                <summary>動作要點與護踝提醒</summary>
                <div class="ex-details__body">
                  <p><strong>執行重點：</strong>${esc(wu.cues)}</p>
                  <p><strong>常見錯誤：</strong>${esc(wu.mistakes)}</p>
                  <p><strong>腳踝保護：</strong>${esc(wu.ankleTip)}</p>
                </div>
              </details>
            </div>
          </li>
        `;
      }).join('');
      wuText.textContent = `${wuDoneCount} / ${ANKLE_WARMUP.length} 完成`;
    }
  }

  // Main exercises
  const exList = document.getElementById('exercise-list');
  const listTitle = document.getElementById('workout-list-title');
  if (listTitle) {
    const legacySuffix = plan.isLegacyPlan ? ' · 舊版課表還原' : '';
    listTitle.textContent = retro
      ? `補打卡課表 ${activeDateKey} (${plan.title}${legacySuffix})`
      : `今日課表 (${plan.title}${legacySuffix})`;
  }

  if (exList) {
    const skippedMap = rec.skippedEx && typeof rec.skippedEx === 'object' ? rec.skippedEx : {};
    let firstActiveFound = false;
    exList.innerHTML = plan.exercises
      .map((ex) => {
        const isSkipped = Boolean(skippedMap[ex.id]);
        if (isSkipped) {
          return `
            <li class="ex-row ex-row--skipped">
              <div class="ex-num" aria-hidden="true">${esc(ex.code)}</div>
              <div class="ex-body">
                <div class="ex-row__top">
                  <div class="ex-title-group">
                    <h3 class="ex-name">${esc(ex.name)}</h3>
                    <span class="ex-skipped-tag">已跳過</span>
                  </div>
                  <div class="action-row">
                    <button class="btn btn--quiet btn--sm" type="button" data-toggle-skip="${esc(ex.id)}">恢復訓練</button>
                  </div>
                </div>
              </div>
            </li>
          `;
        }

        let exDoneSets = 0;
        const setBtns = [];
        for (let s = 1; s <= ex.sets; s += 1) {
          const key = `${ex.id}_${s}`;
          const isDone = Boolean(rec.setsDone && rec.setsDone[key]);
          if (isDone) exDoneSets += 1;
          const popCls = isDone && lastJustCheckedSetKey === key ? ' set-check--pop' : '';
          const checkIcon = isDone
            ? '<svg class="set-check__icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>'
            : '';
          setBtns.push(
            `<button class="set-check${popCls}" type="button" data-set-key="${esc(key)}" aria-pressed="${isDone}">${checkIcon}<span>SET ${s}</span></button>`
          );
        }
        const allDone = exDoneSets === ex.sets;
        const isNextUp = !rec.workoutComplete && !allDone && !firstActiveFound;
        if (isNextUp) {
          firstActiveFound = true;
        }
        const rowCls = allDone ? 'ex-row--done' : isNextUp ? 'ex-row--active' : '';
        const activeTag = isNextUp ? '<span class="ex-active-tag">進行中</span>' : '';
        const restSpec = ex.restSec
          ? `<span class="ex-spec-item">建議組休 <span class="ex-spec-val">${ex.restSec} 秒</span></span>`
          : '';
        const videoBlock = ex.videoUrl
          ? `<div class="ex-video-row">
              <a class="btn btn--secondary btn--sm ex-video-link" href="${esc(ex.videoUrl)}" target="_blank" rel="noopener noreferrer">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
                <span>觀看標準動作示範</span>
              </a>
              <span class="ex-video-meta">${esc(ex.videoTitle || '')}</span>
            </div>`
          : '';
        return `
          <li class="ex-row ${rowCls}">
            <div class="ex-num" aria-hidden="true">${esc(ex.code)}</div>
            <div class="ex-body">
              <div class="ex-row__top">
                <div class="ex-title-group">
                  <h3 class="ex-name">${esc(ex.name)}</h3>
                  ${activeTag}
                </div>
                <div class="action-row">
                  <button class="btn btn--quiet btn--sm" type="button" data-toggle-skip="${esc(ex.id)}">跳過</button>
                </div>
              </div>
              <div class="ex-specs">
                <span class="ex-spec-item">負荷 <span class="ex-spec-val">${esc(ex.load)}</span></span>
                <span class="ex-spec-item">目標 <span class="ex-spec-val">${ex.sets} 組 x ${esc(ex.reps)}</span></span>
                <span class="ex-spec-item">節奏 <span class="ex-spec-val">${esc(ex.tempo)}</span></span>
                ${restSpec}
              </div>
              <div class="set-row" role="group" aria-label="${esc(ex.name)} 逐組打勾">
                ${setBtns.join('')}
              </div>
              <details class="ex-details">
                <summary>動作細節、三大錯誤與護踝替代</summary>
                <div class="ex-details__body">
                  <p><strong>發力與姿勢：</strong>${esc(ex.cues)}</p>
                  <p><strong>三大常見錯誤：</strong>${esc(ex.mistakes)}</p>
                  <p><strong>腳踝舊傷提醒：</strong>${esc(ex.ankleTip)}</p>
                  ${videoBlock}
                </div>
              </details>
            </div>
          </li>
        `;
      })
      .join('');
  }

  // Update completion bar, Apple Fitness+ triple activity rings, 100% energy pulse & abs badge
  const comp = getDaySetCompletion(rec);
  const rings = computeActivityRings(rec);
  const effectivePct = rings.trainPct;
  const setsText = document.getElementById('sets-progress-text');
  const setsMeter = document.getElementById('sets-meter');
  const setsFill = document.getElementById('sets-meter-fill');
  const heroRing = document.getElementById('hero-ring-progress');
  const heroRingDiet = document.getElementById('hero-ring-diet');
  const heroRingWater = document.getElementById('hero-ring-water');
  const heroRingWrap = document.getElementById('hero-ring-wrap');
  const heroPct = document.getElementById('hero-ring-pct');
  const legTrain = document.getElementById('ring-legend-train');
  const legDiet = document.getElementById('ring-legend-diet');
  const legWater = document.getElementById('ring-legend-water');
  const heroCompleteBanner = document.getElementById('hero-complete-banner');

  if (setsText) {
    const skipSuffix = comp.skippedCount > 0 ? `，已跳過 ${comp.skippedCount} 項` : '';
    setsText.textContent = `${comp.done} / ${comp.total} 組 (${comp.pct}%${skipSuffix})`;
  }
  if (setsMeter) setsMeter.setAttribute('aria-valuenow', String(comp.pct));
  if (setsFill) setsFill.style.transform = `scaleX(${comp.pct / 100})`;
  if (heroPct) {
    const startPct = lastDisplayedHeroPct === null ? 0 : lastDisplayedHeroPct;
    animateNumber(heroPct, startPct, effectivePct, (v) => `${v}%`, 360);
    lastDisplayedHeroPct = effectivePct;
  }
  if (legTrain) legTrain.textContent = `${rings.trainPct}%`;
  if (legDiet) legDiet.textContent = `${rings.dietPct}%`;
  if (legWater) legWater.textContent = `${rings.waterPct}%`;

  const applyTripleRings = () => {
    if (heroRing) {
      heroRing.setAttribute('stroke-dashoffset', (HERO_RING_OUTER_C * (1 - rings.trainPct / 100)).toFixed(2));
    }
    if (heroRingDiet) {
      heroRingDiet.setAttribute('stroke-dashoffset', (HERO_RING_MID_C * (1 - rings.dietPct / 100)).toFixed(2));
    }
    if (heroRingWater) {
      heroRingWater.setAttribute('stroke-dashoffset', (HERO_RING_INNER_C * (1 - rings.waterPct / 100)).toFixed(2));
    }
  };
  if (prefersReducedMotion()) applyTripleRings();
  else requestAnimationFrame(applyTripleRings);
  if (heroCompleteBanner) {
    heroCompleteBanner.hidden = effectivePct < 100;
    heroCompleteBanner.textContent = retro
      ? `${activeDateKey} 補打卡課表全數擊破！`
      : '今日課表全數擊破，距離腹肌更近一步';
  }
  if (effectivePct === 100 && !lastHeroWas100) {
    pulseElement(heroRingWrap, 'ring-wrap--pulse');
    if (lastJustCheckedSetKey) safeVibrate([20, 40, 30]);
  }
  lastHeroWas100 = effectivePct === 100;
  lastJustCheckedSetKey = '';

  const doneBtn = document.getElementById('btn-mark-workout-done');
  if (doneBtn) {
    if (retro) {
      doneBtn.textContent = rec.workoutComplete ? `${shortDate} 已完訓 (點擊取消)` : `標記 ${shortDate} 完訓`;
    } else {
      doneBtn.textContent = rec.workoutComplete ? '今日已完訓 (點擊取消)' : '標記今日完訓';
    }
  }

  // Contextual check-in card labels
  const checkinTitle = document.getElementById('checkin-card-title');
  const waterFieldLabel = document.getElementById('water-field-label');
  const noteFieldLabel = document.getElementById('note-field-label');
  const quickCopyLineBtn = document.getElementById('btn-quick-copy-line');
  if (checkinTitle) checkinTitle.textContent = retro ? `補打卡紀錄 (${activeDateKey})` : '每日打卡紀錄';
  if (waterFieldLabel) {
    waterFieldLabel.textContent = retro
      ? `${activeDateKey} 飲水 (目標 2,500 至 3,000 ml)`
      : '今日飲水 (目標 2,500 至 3,000 ml)';
  }
  if (noteFieldLabel) {
    noteFieldLabel.textContent = retro ? `${activeDateKey} 訓練或飲食備註` : '今日訓練或飲食備註';
  }
  if (quickCopyLineBtn) {
    quickCopyLineBtn.textContent = retro ? `複製 ${shortDate} LINE 戰報` : '複製今日 LINE 戰報';
  }

  // Hydrate check-in form & dynamic vertical water gauge
  const wInput = document.getElementById('input-weight');
  const wsInput = document.getElementById('input-waist');
  const kcalInput = document.getElementById('input-kcal');
  const proInput = document.getElementById('input-protein');
  const waterEl = document.getElementById('water-display');
  const waterFill = document.getElementById('water-meter-fill');
  const waterGauge = document.getElementById('water-gauge');
  const waterGaugeFill = document.getElementById('water-gauge-fill');
  const waterGoalTag = document.getElementById('water-goal-tag');
  const calChk = document.getElementById('chk-diet-cal');
  const proChk = document.getElementById('chk-diet-protein');
  const nsChk = document.getElementById('chk-diet-nosugar');
  const noteInput = document.getElementById('input-note');

  const waterMl = rec.waterMl || 0;
  const waterRatio = Math.min(1, waterMl / PROFILE.dailyTargets.waterGoalMl);
  const waterFull = waterMl >= PROFILE.dailyTargets.waterGoalMl;

  if (wInput && document.activeElement !== wInput) wInput.value = rec.weight !== null ? String(rec.weight) : '';
  if (wsInput && document.activeElement !== wsInput) wsInput.value = rec.waist !== null ? String(rec.waist) : '';
  if (kcalInput && document.activeElement !== kcalInput) {
    kcalInput.value = rec.kcalLogged > 0 ? String(rec.kcalLogged) : '';
  }
  if (proInput && document.activeElement !== proInput) {
    proInput.value = rec.proteinLogged > 0 ? String(rec.proteinLogged) : '';
  }
  if (waterEl) waterEl.textContent = `${waterMl} / ${PROFILE.dailyTargets.waterGoalMl} ml`;
  if (waterFill) waterFill.style.transform = `scaleX(${waterRatio})`;
  if (waterGaugeFill) waterGaugeFill.style.transform = `scaleY(${waterRatio})`;
  if (waterGauge) waterGauge.classList.toggle('water-gauge--full', waterFull);
  if (waterGoalTag) waterGoalTag.hidden = !waterFull;
  if (calChk) calChk.checked = Boolean(rec.dietCalOk);
  if (proChk) proChk.checked = Boolean(rec.dietProteinOk);
  if (nsChk) nsChk.checked = Boolean(rec.dietNoSugar);
  if (noteInput && document.activeElement !== noteInput) noteInput.value = rec.note || '';

  const todayBadgeSlot = document.getElementById('today-abs-badge-slot');
  if (todayBadgeSlot) {
    todayBadgeSlot.innerHTML = buildAbsBadgeHtml(computeAbsCharge(state), 'compact');
  }
}

function renderPlan() {
  const phaseBody = document.getElementById('phase-table-body');
  if (phaseBody) {
    phaseBody.innerHTML = PHASES.map(
      (p) => `
      <tr>
        <td><strong>${esc(p.title)}</strong></td>
        <td>${esc(p.goal)}</td>
        <td>${esc(p.restGuide)}。${esc(p.overload)}</td>
      </tr>
    `
    ).join('');
  }

  const weekBody = document.getElementById('weekly-schedule-body');
  if (weekBody) {
    weekBody.innerHTML = DAY_LABELS.map((label, idx) => {
      const plan = getDayPlan(selectedWeek, idx);
      return `
        <tr>
          <td class="num"><strong>${label}</strong></td>
          <td>${esc(plan.title)}</td>
          <td class="num">${esc(plan.duration)}</td>
          <td><button class="btn btn--quiet btn--sm" type="button" data-jump-day="${idx}">開啟當日課表</button></td>
        </tr>
      `;
    }).join('');
  }

  const rainyBody = document.getElementById('rainy-plan-body');
  if (rainyBody) {
    const rainySample = getDayPlan(selectedWeek, 1, { rainyMode: true }).exercises.filter((e) => e.code.startsWith('RB'));
    const optRows = RAINY_DAY_OPTIONS.map(
      (o) => `
      <tr>
        <td><strong>${esc(o.title.split('：')[0])}</strong></td>
        <td>${esc(o.title.split('：')[1] || o.title)}</td>
        <td>${esc(o.detail)}</td>
      </tr>
    `
    ).join('');
    const exRows = rainySample
      .map(
        (ex) => `
      <tr>
        <td class="num"><strong>${esc(ex.code)}</strong></td>
        <td>${esc(ex.name)} (${esc(ex.load)} / ${ex.sets} 輪 x ${esc(ex.reps)})</td>
        <td>${esc(ex.ankleTip)}</td>
      </tr>
    `
      )
      .join('');
    rainyBody.innerHTML = optRows + exRows;
  }

  const ankleBody = document.getElementById('ankle-rules-body');
  if (ankleBody) {
    ankleBody.innerHTML = ANKLE_RULES.map(
      (r) => `
      <tr>
        <td><span class="tag tag--${r.level}">${esc(r.name)}</span></td>
        <td>${esc(r.symptom)}</td>
        <td>${esc(r.action)}</td>
      </tr>
    `
    ).join('');
  }
}

function renderDiet() {
  const rec = getViewDayRecord(activeDateKey);
  const retro = isRetroactiveMode();
  const shortDate = getRetroDateShortLabel(activeDateKey);
  const kcal = rec.kcalLogged || 0;
  const protein = rec.proteinLogged || 0;

  renderRetroControls();

  const trackerHeading = document.getElementById('macro-tracker-heading');
  const btnAddMacro = document.getElementById('btn-add-macro');
  const btnResetMacro = document.getElementById('btn-reset-macro');
  if (trackerHeading) {
    trackerHeading.textContent = retro
      ? `補打卡熱量與蛋白質累加器 (${activeDateKey})`
      : '今日熱量與蛋白質累加器';
  }
  if (btnAddMacro) btnAddMacro.textContent = retro ? `累加至 ${shortDate}` : '累加至今日';
  if (btnResetMacro) btnResetMacro.textContent = retro ? `歸零 ${shortDate} 紀錄` : '歸零今日紀錄';

  const summary = document.getElementById('macro-tracker-summary');
  const kFill = document.getElementById('kcal-meter-fill');
  const pFill = document.getElementById('protein-meter-fill');
  if (summary) summary.textContent = `${kcal} / ${PROFILE.dailyTargets.kcalGoal} kcal | ${protein} / ${PROFILE.dailyTargets.proteinGoal} g 蛋白`;
  if (kFill) kFill.style.transform = `scaleX(${Math.min(1, kcal / PROFILE.dailyTargets.kcalGoal)})`;
  if (pFill) pFill.style.transform = `scaleX(${Math.min(1, protein / PROFILE.dailyTargets.proteinGoal)})`;

  const outView = document.getElementById('diet-outside-view');
  const homeView = document.getElementById('diet-home-view');
  const outTab = document.getElementById('diet-tab-outside');
  const homeTab = document.getElementById('diet-tab-home');

  if (outView) outView.hidden = activeDietView !== 'outside';
  if (homeView) homeView.hidden = activeDietView !== 'home';
  if (outTab) outTab.setAttribute('aria-selected', String(activeDietView === 'outside'));
  if (homeTab) homeTab.setAttribute('aria-selected', String(activeDietView === 'home'));

  const addTargetLabel = retro ? `${shortDate} 統計` : '今日統計';

  if (outView) {
    outView.innerHTML = DIET_OUTSIDE.map(
      (cat) => `
      <article class="ruled-block">
        <div class="section-bar">
          <h3>${esc(cat.category)}</h3>
        </div>
        <p class="diet-item__desc space-bottom-sm">${esc(cat.rule)}</p>
        ${cat.items
          .map(
            (it) => `
          <div class="diet-item">
            <div class="diet-item__head">
              <span class="diet-item__title">${esc(it.name)}</span>
              ${
                it.kcal > 0
                  ? `<span class="diet-item__macros">${it.kcal} kcal / ${it.protein}g P</span>`
                  : `<span class="diet-item__macros">原則</span>`
              }
            </div>
            <p class="diet-item__desc">${esc(it.note)}</p>
            ${
              it.kcal > 0
                ? `<div><button class="btn btn--quiet btn--sm" type="button" data-quick-macro-kcal="${it.kcal}" data-quick-macro-protein="${it.protein}">加入${esc(addTargetLabel)} (+${it.kcal} kcal)</button></div>`
                : ''
            }
          </div>
        `
          )
          .join('')}
      </article>
    `
    ).join('');
  }

  const recGrid = document.getElementById('diet-recipes-grid');
  if (recGrid) {
    recGrid.innerHTML = DIET_HOME.map(
      (r) => `
      <article class="ruled-block">
        <div class="section-bar">
          <h3>${esc(r.name)}</h3>
          <span class="section-bar__meta">${esc(r.time)}</span>
        </div>
        <div class="ex-specs space-bottom-sm">
          <span class="ex-spec-item">熱量 <span class="ex-spec-val">${r.kcal} kcal</span></span>
          <span class="ex-spec-item">蛋白 <span class="ex-spec-val">${r.protein} g</span></span>
          <span class="ex-spec-item">碳水 <span class="ex-spec-val">${r.carbs} g</span></span>
          <span class="ex-spec-item">脂肪 <span class="ex-spec-val">${r.fat} g</span></span>
        </div>
        <p class="diet-item__desc"><strong>材料：</strong>${esc(r.ingredients)}</p>
        <p class="diet-item__desc space-top-sm"><strong>做法：</strong>${esc(r.steps)}</p>
        <div class="space-top-sm">
          <button class="btn btn--quiet btn--sm" type="button" data-quick-macro-kcal="${r.kcal}" data-quick-macro-protein="${r.protein}">加入${esc(addTargetLabel)} (+${r.kcal} kcal)</button>
        </div>
      </article>
    `
    ).join('');
  }

  const shopList = document.getElementById('shopping-list');
  if (shopList) {
    shopList.innerHTML = WEEKLY_SHOPPING.map(
      (item) => `<li class="shopping-row">${esc(item)}</li>`
    ).join('');
  }
}

function buildWeightSvg(weightSeries, chartId = 'wt-grad') {
  if (!weightSeries || weightSeries.length < 2) {
    return `
      <div class="empty-state">
        <p class="empty-state__title">尚無足夠體重折線資料 (目前 ${weightSeries ? weightSeries.length : 0} 筆)</p>
        <p class="empty-state__desc">至少記錄 2 天空腹體重後，這裡會自動繪製從起始 83.0 kg 邁向 12 週目標 76.0 kg 的真實變化曲線。</p>
      </div>
    `;
  }

  const W = 680;
  const H = 250;
  const padL = 54;
  const padR = 28;
  const padT = 24;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const vals = weightSeries.map((d) => d.weight).concat([PROFILE.startWeightKg, PROFILE.target12wKg]);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const yMin = Math.floor(rawMin - 1);
  const yMax = Math.ceil(rawMax + 1);
  const ySpan = Math.max(2, yMax - yMin);

  const mapX = (i) => padL + (i / (weightSeries.length - 1)) * plotW;
  const mapY = (v) => padT + ((yMax - v) / ySpan) * plotH;

  const gridLines = [];
  const ticks = 4;
  for (let i = 0; i <= ticks; i += 1) {
    const val = yMin + (ySpan * i) / ticks;
    const y = mapY(val);
    gridLines.push(
      `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="var(--color-rule)" stroke-width="1"></line>`
    );
    gridLines.push(
      `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--color-muted)" font-size="11" font-family="var(--font-outlier)">${val.toFixed(1)}</text>`
    );
  }

  const baseY = mapY(PROFILE.startWeightKg);
  const targetY = mapY(PROFILE.target12wKg);
  const pts = weightSeries.map((d, i) => ({ x: mapX(i), y: mapY(d.weight), weight: d.weight, dateKey: d.dateKey }));
  const linePts = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `M ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const dots = pts
    .map((p, i) => {
      const isLast = i === pts.length - 1;
      if (isLast) {
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="var(--color-accent)" stroke="var(--color-paper-2)" stroke-width="2"></circle>
                <text x="${(p.x - 6).toFixed(1)}" y="${(p.y - 11).toFixed(1)}" text-anchor="end" fill="var(--color-ink)" font-size="11" font-weight="700" font-family="var(--font-outlier)">${p.weight.toFixed(1)} kg</text>`;
      }
      return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="var(--color-accent)"></circle>`;
    })
    .join('');

  const xLabels = [0, Math.floor((pts.length - 1) / 2), pts.length - 1]
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .map((idx) => {
      const p = pts[idx];
      return `<text x="${p.x.toFixed(1)}" y="${H - 10}" text-anchor="middle" fill="var(--color-muted)" font-size="11" font-family="var(--font-outlier)">${esc(p.dateKey.slice(5))}</text>`;
    })
    .join('');

  return `
    <svg class="trend-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="體重變化趨勢折線圖，座標軸範圍 ${yMin} kg 至 ${yMax} kg">
      <defs>
        <linearGradient id="${esc(chartId)}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--color-accent)" stop-opacity="0.16"></stop>
          <stop offset="100%" stop-color="var(--color-accent)" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      ${gridLines.join('')}
      <line x1="${padL}" y1="${baseY.toFixed(1)}" x2="${W - padR}" y2="${baseY.toFixed(1)}" stroke="var(--color-muted)" stroke-width="1" stroke-dasharray="4 4"></line>
      <text x="${W - padR}" y="${(baseY - 5).toFixed(1)}" text-anchor="end" fill="var(--color-muted)" font-size="11" font-family="var(--font-body)">起始 83.0 kg</text>
      <line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${W - padR}" y2="${targetY.toFixed(1)}" stroke="var(--color-accent-deep)" stroke-width="1.2" stroke-dasharray="6 4"></line>
      <text x="${W - padR}" y="${(targetY - 5).toFixed(1)}" text-anchor="end" fill="var(--color-accent-deep)" font-size="11" font-family="var(--font-body)">12 週目標 76.0 kg</text>
      <path d="${areaPath}" fill="url(#${esc(chartId)})"></path>
      <polyline fill="none" stroke="var(--color-ink)" stroke-width="2.5" points="${linePts}"></polyline>
      ${dots}
      ${xLabels}
    </svg>
  `;
}

function renderStats() {
  const stats = computeStats(state);
  const sStreak = document.getElementById('stat-streak');
  const sWeek = document.getElementById('stat-week-rate');
  const sTotal = document.getElementById('stat-total-workouts');
  const sDelta = document.getElementById('stat-weight-delta');
  const sSub = document.getElementById('stat-weight-sub');

  const roll = shouldRollStatsNumbers;
  shouldRollStatsNumbers = false;
  animateNumber(sStreak, roll ? 0 : stats.streak, stats.streak, (v) => `${v} 天`, 380);
  animateNumber(sWeek, roll ? 0 : stats.weekRatePct, stats.weekRatePct, (v) => `${v}%`, 380);
  animateNumber(sTotal, roll ? 0 : stats.totalWorkouts, stats.totalWorkouts, (v) => `${v} 次`, 380);

  if (sDelta) {
    if (stats.latestWeight !== null) {
      const sign = stats.weightDelta > 0 ? '+' : '';
      sDelta.textContent = `${stats.latestWeight.toFixed(1)} KG`;
      if (sSub) sSub.textContent = `較起始 ${sign}${stats.weightDelta.toFixed(1)} kg (目標 76.0)`;
    } else {
      sDelta.textContent = '尚未紀錄';
      if (sSub) sSub.textContent = '起始基準 83.0 kg';
    }
  }

  const badgeSlot = document.getElementById('stats-abs-badge-slot');
  if (badgeSlot) {
    badgeSlot.innerHTML = buildAbsBadgeHtml(computeAbsCharge(state), 'panel');
  }

  const chartEl = document.getElementById('weight-chart-container');
  if (chartEl) chartEl.innerHTML = buildWeightSvg(stats.weightSeries, 'stats-wt-grad');

  const histEl = document.getElementById('history-table-container');
  const countMeta = document.getElementById('history-count-meta');
  const keys = Object.keys(state.days || {}).sort().reverse();
  if (countMeta) countMeta.textContent = `${keys.length} 筆紀錄`;

  if (histEl) {
    if (keys.length === 0) {
      histEl.innerHTML = `
        <div class="empty-state">
          <p class="empty-state__title">目前還沒有打卡紀錄</p>
          <p class="empty-state__desc">回到「今日訓練」勾選任一組動作、記錄體重或飲水，系統就會自動建立你的第一筆真實紀錄。</p>
          <button class="btn btn--secondary btn--sm" type="button" data-go-today="1">前往今日訓練</button>
        </div>
      `;
    } else {
      const rows = keys
        .slice(0, 30)
        .map((k) => {
          const r = state.days[k];
          const comp = getDaySetCompletion(r);
          const dietCount =
            Number(Boolean(r.dietCalOk)) + Number(Boolean(r.dietProteinOk)) + Number(Boolean(r.dietNoSugar));
          const ankleLabel = r.ankle === 'red' ? '紅燈' : r.ankle === 'yellow' ? '黃燈' : '綠燈';
          return `
            <tr>
              <td class="num">${esc(k)}</td>
              <td class="num">${r.weight !== null ? `${r.weight.toFixed(1)} kg` : '未量'}</td>
              <td class="num">${r.waist !== null ? `${r.waist.toFixed(1)} cm` : '未量'}</td>
              <td class="num">${r.waterMl || 0} ml</td>
              <td class="num">${r.workoutComplete ? '完訓' : `${comp.pct}%`}</td>
              <td class="num">${dietCount} / 3</td>
              <td><span class="tag tag--${r.ankle || 'green'}">${ankleLabel}</span></td>
            </tr>
          `;
        })
        .join('');
      histEl.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>日期</th>
                <th class="num">體重</th>
                <th class="num">腰圍</th>
                <th class="num">飲水</th>
                <th class="num">訓練</th>
                <th class="num">飲食達標</th>
                <th>腳踝</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    }
  }
}

function getActiveGfState() {
  return isGfMode && gfRemoteState ? gfRemoteState : state;
}

function getGfDateMeta(targetState, stats) {
  const days = targetState.days || {};
  const recordedKeys = Object.keys(days)
    .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && isDayCheckedIn(days[k]))
    .sort()
    .reverse();

  const navSet = new Set(recordedKeys);
  navSet.add(stats.todayKey);
  const navKeys = Array.from(navSet).sort().reverse();

  const wallKeysDesc = stats.wall14.map((d) => d.dateKey).reverse();
  const wallUnloggedKeys = wallKeysDesc.filter((k) => !navSet.has(k));

  const oldestWallKey = stats.wall14.length > 0 ? stats.wall14[0].dateKey : stats.todayKey;
  const olderRecordedCount = recordedKeys.filter((k) => k < oldestWallKey).length;

  return {
    recordedKeys,
    navKeys,
    wallUnloggedKeys,
    olderRecordedCount
  };
}

function buildGfDateOptionLabel(dateKey, targetState, todayKey) {
  const rec = (targetState.days && targetState.days[dateKey]) || null;
  const dayIdx =
    rec && typeof rec.dayIndex === 'number' && rec.dayIndex >= 0 && rec.dayIndex <= 6
      ? rec.dayIndex
      : getMondayBasedDayIndexFromKey(dateKey);
  const isToday = dateKey === todayKey;
  const dayText = `${isToday ? '今日・' : ''}${DAY_LABELS[dayIdx]}`;
  if (!rec || !isDayCheckedIn(rec)) {
    return `${dateKey} (${dayText}) · ${isToday ? '今日待打卡' : '無紀錄'}`;
  }
  const comp = getDaySetCompletion(rec);
  const trainDone = Boolean(rec.workoutComplete || comp.pct >= 80);
  const status = trainDone ? '已完訓' : comp.done > 0 ? `進行中 ${comp.pct}%` : '已打卡';
  return `${dateKey} (${dayText}) · ${status}`;
}

function buildGfDateNavigatorHtml(targetState, stats, selectedKey, dateMeta) {
  const isToday = selectedKey === stats.todayKey;
  const earlierKey = dateMeta.navKeys.find((k) => k < selectedKey) || '';
  const newerKey = [...dateMeta.navKeys].reverse().find((k) => k > selectedKey) || '';

  const navOptions = dateMeta.navKeys
    .map(
      (k) =>
        `<option value="${esc(k)}"${k === selectedKey ? ' selected' : ''}>${esc(
          buildGfDateOptionLabel(k, targetState, stats.todayKey)
        )}</option>`
    )
    .join('');

  const unloggedOptions = dateMeta.wallUnloggedKeys
    .map(
      (k) =>
        `<option value="${esc(k)}"${k === selectedKey ? ' selected' : ''}>${esc(
          buildGfDateOptionLabel(k, targetState, stats.todayKey)
        )}</option>`
    )
    .join('');

  const hasSelectedInGroups =
    dateMeta.navKeys.includes(selectedKey) || dateMeta.wallUnloggedKeys.includes(selectedKey);
  const extraSelectedOpt = !hasSelectedInGroups
    ? `<option value="${esc(selectedKey)}" selected>${esc(
        buildGfDateOptionLabel(selectedKey, targetState, stats.todayKey)
      )}</option>`
    : '';

  const countText =
    dateMeta.recordedKeys.length > 0
      ? `共 ${dateMeta.recordedKeys.length} 天有紀錄${
          dateMeta.olderRecordedCount > 0 ? ` (含 ${dateMeta.olderRecordedCount} 天 14 天前紀錄)` : ''
        }`
      : '尚無歷史打卡紀錄';

  const todayActionHtml = isToday
    ? '<span class="gf-day-pill gf-day-pill--today">目前檢視：今日</span>'
    : `<button class="btn btn--primary btn--sm" type="button" data-gf-date="${esc(stats.todayKey)}">回到今日 (${esc(stats.todayKey.slice(5))})</button>`;

  return `
    <div class="gf-date-nav">
      <div class="gf-date-nav__top">
        <div class="gf-date-nav__heading">
          <h2>練習日詳細數據</h2>
          <span class="section-bar__meta">${esc(countText)}</span>
        </div>
        ${todayActionHtml}
      </div>
      <div class="gf-date-nav__controls">
        <button class="btn btn--quiet btn--sm gf-date-step" type="button" id="btn-gf-prev-date" ${
          earlierKey ? `data-gf-date="${esc(earlierKey)}"` : 'disabled'
        } aria-label="查看較早一筆練習日紀錄">◀ 上一筆</button>
        <select class="select gf-date-select" id="gf-date-select" aria-label="選擇要查看的練習日期">
          ${extraSelectedOpt}
          <optgroup label="今日與已有紀錄的練習日">
            ${navOptions}
          </optgroup>
          ${
            unloggedOptions
              ? `<optgroup label="近 14 天其他日期 (無紀錄)">${unloggedOptions}</optgroup>`
              : ''
          }
        </select>
        <button class="btn btn--quiet btn--sm gf-date-step" type="button" id="btn-gf-next-date" ${
          newerKey ? `data-gf-date="${esc(newerKey)}"` : 'disabled'
        } aria-label="查看較新一筆練習日紀錄">下一筆 ▶</button>
      </div>
    </div>
  `;
}

function buildGfDayDetailHtml(targetState, stats, selectedKey, dateMeta) {
  const isToday = selectedKey === stats.todayKey;
  const rec = (targetState.days && targetState.days[selectedKey]) || null;
  const checkedIn = isDayCheckedIn(rec);
  const fallbackWeek = targetState.currentWeek || 1;
  const fallbackDayIndex = getMondayBasedDayIndexFromKey(selectedKey);
  const breakdown = getDayExerciseBreakdown(rec, fallbackWeek, fallbackDayIndex);
  const plan = breakdown.plan;
  const comp = breakdown.completion;
  const trainDone = Boolean(rec && (rec.workoutComplete || comp.pct >= 80));

  const dayBadgeHtml = isToday
    ? '<span class="gf-day-pill gf-day-pill--today">今日</span>'
    : '<span class="gf-day-pill gf-day-pill--history">歷史練習日</span>';
  const rainyBadgeHtml =
    rec && rec.rainyMode ? '<span class="gf-day-pill gf-day-pill--rainy">雨天室內備案</span>' : '';
  const legacyBadgeHtml =
    plan.isLegacyPlan ? '<span class="gf-day-pill gf-day-pill--history">舊版課表紀錄</span>' : '';
  const statusTagHtml = trainDone
    ? '<span class="tag tag--green">已完訓</span>'
    : comp.done > 0
      ? `<span class="tag tag--yellow">進行中 ${comp.pct}%</span>`
      : checkedIn
        ? '<span class="tag tag--neutral">已打卡</span>'
        : '<span class="tag tag--muted">當日無紀錄</span>';

  const headerHtml = `
    <div class="gf-day-detail__head">
      <div class="gf-day-detail__title-col">
        <div class="gf-day-detail__badges">
          ${dayBadgeHtml}
          <span class="poster-phase">第 ${breakdown.week} 週 · Phase ${plan.phase}</span>
          ${rainyBadgeHtml}
          ${legacyBadgeHtml}
          ${statusTagHtml}
        </div>
        <h3 class="gf-day-detail__title">${esc(selectedKey)} (${DAY_LABELS[breakdown.dayIndex]})：${esc(plan.title)}</h3>
      </div>
      ${
        !isToday
          ? `<button class="btn btn--quiet btn--sm" type="button" data-gf-date="${esc(stats.todayKey)}">切回今日</button>`
          : ''
      }
    </div>
  `;

  if (!rec && !checkedIn) {
    const latestRecordedKey = dateMeta.recordedKeys.length > 0 ? dateMeta.recordedKeys[0] : '';
    const scheduledRows = breakdown.exercises
      .map(
        (ex) => `
        <li class="gf-ex-item gf-ex-item--todo">
          <div class="gf-ex-code">${esc(ex.code)}</div>
          <div class="gf-ex-body">
            <div class="gf-ex-top">
              <span class="gf-ex-name">${esc(ex.name)}</span>
              <span class="gf-ex-badge gf-ex-badge--todo">${ex.sets} 組</span>
            </div>
            <div class="gf-ex-meta">${esc(ex.load)} · ${esc(ex.reps)}</div>
          </div>
        </li>
      `
      )
      .join('');

    return `
      <div class="gf-day-detail">
        ${headerHtml}
        <div class="gf-empty-day">
          <p class="empty-state__title">${esc(selectedKey)} (${DAY_LABELS[breakdown.dayIndex]}) 尚無訓練或飲食打卡紀錄</p>
          <p class="empty-state__desc">空腹體重：未填寫 · 肚臍腰圍：未填寫 · 飲水：0 ml · 腳踝狀態：未紀錄</p>
          <div class="action-row">
            ${
              !isToday
                ? `<button class="btn btn--primary btn--sm" type="button" data-gf-date="${esc(stats.todayKey)}">回到今日</button>`
                : ''
            }
            ${
              latestRecordedKey && latestRecordedKey !== selectedKey
                ? `<button class="btn btn--secondary btn--sm" type="button" data-gf-date="${esc(latestRecordedKey)}">查看最近一筆紀錄 (${esc(latestRecordedKey)})</button>`
                : ''
            }
          </div>
          <details class="ex-details">
            <summary>檢視當日原訂課表動作 (${breakdown.exercises.length} 項)</summary>
            <ul class="gf-ex-list space-top-sm">${scheduledRows}</ul>
          </details>
        </div>
      </div>
    `;
  }

  const dietCalOk = Boolean(rec && rec.dietCalOk);
  const dietProteinOk = Boolean(rec && rec.dietProteinOk);
  const dietNoSugar = Boolean(rec && rec.dietNoSugar);
  const dietCount = Number(dietCalOk) + Number(dietProteinOk) + Number(dietNoSugar);
  const kcal = rec ? Math.max(0, Number(rec.kcalLogged) || 0) : 0;
  const protein = rec ? Math.max(0, Number(rec.proteinLogged) || 0) : 0;
  const hasMacroLog = kcal > 0 || protein > 0;
  const macroSubText = hasMacroLog
    ? `${kcal.toLocaleString('en-US')} kcal / ${protein} g 蛋白`
    : '熱量／蛋白數值未填寫';

  const waterMl = rec ? Math.max(0, Number(rec.waterMl) || 0) : 0;
  const waterGoal = PROFILE.dailyTargets.waterGoalMl;
  const waterRatio = Math.min(1, waterMl / waterGoal);
  const waterOk = waterMl >= 2500;
  const waterSubText = waterOk
    ? '已達標 (目標 2,500 至 3,000 ml)'
    : `距離 2,500 ml 還差 ${(2500 - waterMl).toLocaleString('en-US')} ml`;

  const ankleState = rec && rec.ankle ? rec.ankle : 'green';
  const ankleText =
    ankleState === 'green' ? '綠燈無痛' : ankleState === 'yellow' ? '黃燈微緊 (降階)' : '紅燈不適 (停訓)';
  const ankleClass =
    ankleState === 'green' ? 'gf-metric--ok' : ankleState === 'yellow' ? 'gf-metric--warn' : 'gf-metric--err';

  const trainVal = trainDone ? '已完訓' : comp.done > 0 ? `進行中 ${comp.pct}%` : '尚未完成組數';
  const trainSubParts = [`${comp.done} / ${comp.total} 組`];
  if (comp.skippedCount > 0) trainSubParts.push(`跳過 ${comp.skippedCount} 項`);
  if (rec && rec.rainyMode) trainSubParts.push('雨天模式');

  const weightText = rec && typeof rec.weight === 'number' ? `${rec.weight.toFixed(1)} kg` : '未填寫';
  const waistText = rec && typeof rec.waist === 'number' ? `${rec.waist.toFixed(1)} cm` : '未填寫';
  const noteText = rec && typeof rec.note === 'string' && rec.note.trim() ? rec.note.trim() : '';

  const buildFlagItem = (label, ok) => `
    <li class="gf-flag-item ${ok ? 'gf-flag-item--ok' : ''}">
      <span class="gf-flag-dot" aria-hidden="true">${ok ? '✓' : '·'}</span>
      <span class="gf-flag-label">${esc(label)}</span>
      <span class="gf-flag-state">${ok ? '達標' : '未勾選'}</span>
    </li>
  `;

  const warmupStripHtml = breakdown.warmup.needed
    ? `
      <div class="gf-warmup-strip">
        <div class="gf-warmup-strip__head">
          <span class="gf-warmup-strip__title">必做 3 分鐘護踝熱身</span>
          <span class="section-bar__meta">${breakdown.warmup.done} / ${breakdown.warmup.total} 完成</span>
        </div>
        <div class="gf-warmup-pills">
          ${breakdown.warmup.items
            .map(
              (wu) =>
                `<span class="gf-warmup-pill ${wu.done ? 'gf-warmup-pill--done' : ''}">${
                  wu.done ? '✓ ' : ''
                }${esc(wu.name)}</span>`
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  const approxNoticeHtml =
    rec && rec.snapshotApprox
      ? '<p class="gf-approx-note">提示：此為舊版快照摘要連結，組數依當日總完成率推算；新版快照與雲端即時連結皆顯示逐項真實明細。</p>'
      : '';

  const exerciseItemsHtml = breakdown.exercises
    .map((ex) => {
      if (ex.skipped) {
        return `
          <li class="gf-ex-item gf-ex-item--skipped">
            <div class="gf-ex-code">${esc(ex.code)}</div>
            <div class="gf-ex-body">
              <div class="gf-ex-top">
                <span class="gf-ex-name">${esc(ex.name)}</span>
                <span class="gf-ex-badge gf-ex-badge--skipped">已跳過</span>
              </div>
              <div class="gf-ex-meta">${esc(ex.load)} · 原訂 ${ex.sets} 組 × ${esc(ex.reps)}</div>
            </div>
          </li>
        `;
      }

      const badgeText =
        ex.status === 'done'
          ? `已完成 ${ex.doneSets}/${ex.sets} 組`
          : ex.status === 'partial'
            ? `部分完成 ${ex.doneSets}/${ex.sets} 組`
            : `未完成 0/${ex.sets} 組`;

      const setDotsHtml = ex.setStates
        .map(
          (done, sIdx) =>
            `<span class="gf-set-dot ${done ? 'gf-set-dot--done' : ''}">${done ? '✓ ' : ''}S${sIdx + 1}</span>`
        )
        .join('');

      return `
        <li class="gf-ex-item gf-ex-item--${ex.status}">
          <div class="gf-ex-code">${esc(ex.code)}</div>
          <div class="gf-ex-body">
            <div class="gf-ex-top">
              <span class="gf-ex-name">${esc(ex.name)}</span>
              <span class="gf-ex-badge gf-ex-badge--${ex.status}">${esc(badgeText)}</span>
            </div>
            <div class="gf-ex-meta">${esc(ex.load)} · ${ex.sets} 組 × ${esc(ex.reps)}</div>
            <div class="gf-set-dots" aria-label="${esc(ex.name)} 各組完成狀態">${setDotsHtml}</div>
          </div>
        </li>
      `;
    })
    .join('');

  return `
    <div class="gf-day-detail">
      ${headerHtml}

      <div class="gf-today-grid">
        <div class="gf-metric ${trainDone ? 'gf-metric--ok' : ''}">
          <div class="gf-metric__head">
            <span>${isToday ? '今日訓練' : '當日訓練'}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
          </div>
          <div class="gf-metric__val">${esc(trainVal)}</div>
          <div class="gf-metric__sub">${esc(trainSubParts.join(' · '))}</div>
        </div>
        <div class="gf-metric ${dietCount === 3 ? 'gf-metric--ok' : ''}">
          <div class="gf-metric__head">
            <span>飲食與營養</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path></svg>
          </div>
          <div class="gf-metric__val">${esc(`${dietCount} / 3 項達標`)}</div>
          <div class="gf-metric__sub">${esc(macroSubText)}</div>
        </div>
        <div class="gf-metric ${waterOk ? 'gf-metric--ok' : ''}">
          <div class="gf-metric__head">
            <span>飲水量</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0L12 2.7z"></path></svg>
          </div>
          <div class="gf-metric__val">${esc(`${waterMl.toLocaleString('en-US')} / ${waterGoal.toLocaleString('en-US')} ml`)}</div>
          <div class="meter" aria-hidden="true">
            <div class="meter__fill meter__fill--volt" style="transform: scaleX(${waterRatio.toFixed(3)});"></div>
          </div>
          <div class="gf-metric__sub">${esc(waterSubText)}</div>
        </div>
        <div class="gf-metric ${ankleClass}">
          <div class="gf-metric__head">
            <span>腳踝護踝燈號</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3l8 4v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"></path></svg>
          </div>
          <div class="gf-metric__val">${esc(ankleText)}</div>
          <div class="gf-metric__sub">三角韌帶護踝管控</div>
        </div>
      </div>

      <div class="gf-detail-grid">
        <div class="gf-subcard">
          <div class="section-bar">
            <h3>飲食數據與達標燈號</h3>
            <span class="section-bar__meta">${dietCount} / 3 達標</span>
          </div>
          <div class="gf-kv-grid">
            <div class="gf-kv">
              <span class="gf-kv__label">記錄熱量 (目標 1,850-1,950)</span>
              <span class="gf-kv__val ${kcal > 0 ? '' : 'gf-kv__val--empty'}">${
                kcal > 0 ? `${kcal.toLocaleString('en-US')} kcal` : '未填寫'
              }</span>
            </div>
            <div class="gf-kv">
              <span class="gf-kv__label">記錄蛋白質 (目標 130-145 g)</span>
              <span class="gf-kv__val ${protein > 0 ? '' : 'gf-kv__val--empty'}">${
                protein > 0 ? `${protein} g` : '未填寫'
              }</span>
            </div>
          </div>
          <ul class="gf-flag-list">
            ${buildFlagItem('總熱量控制 (1,850 至 1,950 kcal)', dietCalOk)}
            ${buildFlagItem('蛋白質達標 (130 至 145 g)', dietProteinOk)}
            ${buildFlagItem('零含糖飲料與零酒精', dietNoSugar)}
          </ul>
        </div>

        <div class="gf-subcard">
          <div class="section-bar">
            <h3>身體量測與備註</h3>
            <span class="section-bar__meta">${esc(selectedKey)}</span>
          </div>
          <div class="gf-kv-grid">
            <div class="gf-kv">
              <span class="gf-kv__label">空腹體重</span>
              <span class="gf-kv__val ${rec && typeof rec.weight === 'number' ? '' : 'gf-kv__val--empty'}">${esc(weightText)}</span>
            </div>
            <div class="gf-kv">
              <span class="gf-kv__label">肚臍腰圍</span>
              <span class="gf-kv__val ${rec && typeof rec.waist === 'number' ? '' : 'gf-kv__val--empty'}">${esc(waistText)}</span>
            </div>
          </div>
          <div class="gf-note-box">
            <span class="gf-kv__label">當日備註</span>
            <p class="gf-note-box__text ${noteText ? '' : 'gf-note-box__text--empty'}">${esc(noteText || '未填寫')}</p>
          </div>
        </div>
      </div>

      <div class="gf-ex-section">
        <div class="section-bar">
          <h3>當日訓練動作與組數明細</h3>
          <span class="section-bar__meta">${comp.done} / ${comp.total} 組 (${comp.pct}%${
            comp.skippedCount > 0 ? ` · 已跳過 ${comp.skippedCount} 項` : ''
          })</span>
        </div>
        ${approxNoticeHtml}
        ${warmupStripHtml}
        <ul class="gf-ex-list">${exerciseItemsHtml}</ul>
      </div>
    </div>
  `;
}

function updateGfSelectedDate(nextDateKey) {
  if (!nextDateKey || !/^\d{4}-\d{2}-\d{2}$/.test(nextDateKey)) return;
  gfSelectedDateKey = nextDateKey;

  const targetState = getActiveGfState();
  const stats = computeStats(targetState);
  const dateMeta = getGfDateMeta(targetState, stats);

  const navSlot = document.getElementById('gf-date-nav-slot');
  const detailSlot = document.getElementById('gf-day-detail-slot');
  if (!navSlot || !detailSlot) {
    renderGirlfriendPanel();
    return;
  }

  navSlot.innerHTML = buildGfDateNavigatorHtml(targetState, stats, gfSelectedDateKey, dateMeta);
  detailSlot.innerHTML = buildGfDayDetailHtml(targetState, stats, gfSelectedDateKey, dateMeta);

  document.querySelectorAll('#gf-dashboard-root .wall-cell[data-gf-date]').forEach((btn) => {
    const isSelected = btn.dataset.gfDate === gfSelectedDateKey;
    btn.classList.toggle('wall-cell--selected', isSelected);
    btn.setAttribute('aria-pressed', String(isSelected));
  });
}

function renderGirlfriendPanel() {
  const root = document.getElementById('gf-dashboard-root');
  const shareBox = document.getElementById('gf-share-box');
  if (shareBox) shareBox.hidden = isGfMode;

  if (!root) return;

  if (isGfMode && gfLoading) {
    root.innerHTML = `
      <div class="empty-state">
        <p class="empty-state__title">正在讀取男友的最新雲端打卡進度...</p>
        <p class="empty-state__desc">請稍候片刻，系統正在連線 GitHub Gist 取得最新資料。</p>
      </div>
    `;
    return;
  }

  if (isGfMode && gfLoadError) {
    root.innerHTML = `
      <div class="empty-state">
        <p class="empty-state__title">無法載入進度資料</p>
        <p class="empty-state__desc">${esc(gfLoadError)}</p>
        <button class="btn btn--secondary btn--sm" type="button" id="btn-gf-retry">重新嘗試載入</button>
      </div>
    `;
    return;
  }

  const targetState = getActiveGfState();
  const stats = computeStats(targetState);
  if (!gfSelectedDateKey || !/^\d{4}-\d{2}-\d{2}$/.test(gfSelectedDateKey)) {
    gfSelectedDateKey = stats.todayKey;
  }
  const dateMeta = getGfDateMeta(targetState, stats);

  const todayRec = (targetState.days && targetState.days[stats.todayKey]) || null;
  const comp = todayRec ? getDaySetCompletion(todayRec) : { done: 0, total: 0, pct: 0 };
  const trainDone = Boolean(todayRec && (todayRec.workoutComplete || comp.pct >= 80));

  const headlineMsg = trainDone
    ? '今日訓練已完成，自律打卡中'
    : comp.done > 0
      ? `今日訓練進行中 (已完成 ${comp.pct}%)`
      : '今日進度等待男友更新中';

  const weightStatusText =
    stats.latestWeight !== null
      ? `目前 ${stats.latestWeight.toFixed(1)} kg (距離 12 週目標 76.0 kg 剩 ${stats.remainingTo12w.toFixed(1)} kg)`
      : '尚未輸入體重紀錄 (起始基準 83.0 kg，12 週目標 76.0 kg)';

  const updatedText = targetState.updatedAt
    ? `最後更新 ${new Date(targetState.updatedAt).toLocaleString('zh-TW', { hour12: false })}`
    : '尚無同步時間紀錄';

  const gfRings = computeActivityRings(todayRec);
  const gfOuterOffset = HERO_RING_OUTER_C * (1 - gfRings.trainPct / 100);
  const gfMidOffset = HERO_RING_MID_C * (1 - gfRings.dietPct / 100);
  const gfInnerOffset = HERO_RING_INNER_C * (1 - gfRings.waterPct / 100);
  const gfSignal = getGirlfriendCoachSignal(todayRec, comp, new Date());
  const gfSignalIcon =
    gfSignal.level === 'ok'
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
      : gfSignal.level === 'nudge'
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 15"></polyline></svg>';
  const absCharge = computeAbsCharge(targetState);

  const animateWall = shouldAnimateGfWall;
  shouldAnimateGfWall = false;

  const wallHtml = stats.wall14
    .map((day, idx) => {
      const isTodayCell = day.dateKey === stats.todayKey;
      const isSelectedCell = day.dateKey === gfSelectedDateKey;
      const dayIdx = getMondayBasedDayIndexFromKey(day.dateKey);
      const clsParts = ['wall-cell', 'wall-cell--interactive'];
      if (day.workoutComplete) clsParts.push('wall-cell--done');
      else if (day.checked) clsParts.push('wall-cell--partial');
      if (isTodayCell) clsParts.push('wall-cell--today');
      if (isSelectedCell) clsParts.push('wall-cell--selected');
      if (animateWall) clsParts.push('wall-cell--enter');
      const txt = day.workoutComplete ? '完訓' : day.checked ? '打卡' : '未填';
      const subTxt = day.weight !== null ? `${day.weight.toFixed(1)}` : day.workoutPct > 0 ? `${day.workoutPct}%` : '';
      return `
        <button class="${clsParts.join(' ')}" type="button" style="--i: ${idx}" data-gf-date="${esc(day.dateKey)}" aria-pressed="${String(isSelectedCell)}" aria-label="${esc(`${day.dateKey} ${DAY_LABELS[dayIdx]}${isTodayCell ? ' 今日' : ''} ${txt}，點擊查看當日詳情`)}">
          <span class="wall-cell__head">
            <span class="wall-cell__date">${esc(day.shortLabel)}</span>
            ${isTodayCell ? '<span class="wall-cell__today-tag">今</span>' : ''}
          </span>
          <span class="wall-cell__status">${txt}</span>
          <span class="wall-cell__sub">${esc(subTxt)}</span>
        </button>
      `;
    })
    .join('');

  const gfFooterHtml = isGfMode
    ? `
      <div class="gf-footer-bar">
        <span>已鎖定為女友專屬關注視角 (回到前景會自動同步最新進度)</span>
        <button class="btn btn--quiet btn--sm" type="button" id="btn-gf-footer-exit">切換回本人模式</button>
      </div>
    `
    : '';

  root.innerHTML = `
    <div class="gf-postcard">
      <div class="mission-hero__lead">
        <div class="hero-status-strip">
          <span class="poster-phase">LIVE TELEMETRY</span>
          <svg class="telemetry-ecg" width="112" height="18" viewBox="0 0 112 18" aria-hidden="true">
            <path class="telemetry-ecg__base" d="M 0 10 L 22 10 L 28 10 L 32 4 L 36 16 L 41 2 L 46 13 L 50 10 L 76 10 L 82 10 L 86 5 L 90 14 L 94 4 L 98 10 L 112 10"></path>
            <path class="telemetry-ecg__pulse" d="M 0 10 L 22 10 L 28 10 L 32 4 L 36 16 L 41 2 L 46 13 L 50 10 L 76 10 L 82 10 L 86 5 L 90 14 L 94 4 L 98 10 L 112 10"></path>
          </svg>
        </div>
        <h2>${esc(headlineMsg)}</h2>
        <div class="gf-signal-bar gf-signal-bar--${esc(gfSignal.level)}" id="gf-signal-bar">
          ${gfSignalIcon}
          <span>${esc(gfSignal.message)}</span>
        </div>
        <p class="gf-postcard__meta">${esc(stats.todayKey)} | 第 ${targetState.currentWeek || 1} 週 / 共 12 週 | ${esc(updatedText)}</p>
        ${todayRec && todayRec.note ? `<p class="gf-postcard__note">男友今日留言：${esc(todayRec.note)}</p>` : ''}
      </div>
      <div class="mission-hero__telemetry">
        <div class="ring-cluster">
          <div class="ring-wrap" aria-hidden="true">
            <svg class="ring-svg" viewBox="0 0 132 132" aria-hidden="true">
              <circle class="ring-track ring-track--volt" cx="66" cy="66" r="56"></circle>
              <circle class="ring-track ring-track--amber" cx="66" cy="66" r="44.5"></circle>
              <circle class="ring-track ring-track--cyan" cx="66" cy="66" r="33"></circle>
              <circle class="ring-arc ring-arc--volt" id="gf-ring-arc" cx="66" cy="66" r="56" stroke-dasharray="351.86" stroke-dashoffset="${HERO_RING_OUTER_C.toFixed(2)}"></circle>
              <circle class="ring-arc ring-arc--amber" id="gf-ring-diet" cx="66" cy="66" r="44.5" stroke-dasharray="279.60" stroke-dashoffset="${HERO_RING_MID_C.toFixed(2)}"></circle>
              <circle class="ring-arc ring-arc--cyan" id="gf-ring-water" cx="66" cy="66" r="33" stroke-dasharray="207.35" stroke-dashoffset="${HERO_RING_INNER_C.toFixed(2)}"></circle>
            </svg>
            <div class="ring-center">
              <span class="ring-pct" id="gf-ring-pct">${gfRings.trainPct}%</span>
              <span class="ring-caption">訓練</span>
            </div>
          </div>
          <div class="ring-legend" aria-label="男友今日三環達成率">
            <div class="ring-legend__row">
              <span class="ring-legend__bar ring-legend__bar--volt" aria-hidden="true"></span>
              <span class="ring-legend__name">訓練</span>
              <span class="ring-legend__val">${gfRings.trainPct}%</span>
            </div>
            <div class="ring-legend__row">
              <span class="ring-legend__bar ring-legend__bar--amber" aria-hidden="true"></span>
              <span class="ring-legend__name">飲食</span>
              <span class="ring-legend__val">${gfRings.dietPct}%</span>
            </div>
            <div class="ring-legend__row">
              <span class="ring-legend__bar ring-legend__bar--cyan" aria-hidden="true"></span>
              <span class="ring-legend__name">飲水</span>
              <span class="ring-legend__val">${gfRings.waterPct}%</span>
            </div>
          </div>
        </div>
        <div class="telemetry-stack">
          <div class="telemetry-item">
            <span class="telemetry-item__val" id="gf-streak-val">${pad2(stats.streak)} 天</span>
            <span class="telemetry-item__label">連續自律天數</span>
          </div>
          <div class="telemetry-item">
            <span class="telemetry-item__val">${stats.latestWeight !== null ? `${stats.latestWeight.toFixed(1)} KG` : '83.0 KG'}</span>
            <span class="telemetry-item__label">目前體重 (目標 76.0)</span>
          </div>
        </div>
      </div>
    </div>

    <div class="ruled-block">
      <div class="section-bar">
        <h2>最近 14 天打卡矩陣牆</h2>
        <span class="section-bar__meta">點擊任一天查看明細 · 螢光綠=完訓 / 灰=已打卡</span>
      </div>
      <div class="wall-grid" role="group" aria-label="最近 14 天打卡紀錄牆，點擊日期查看詳情">${wallHtml}</div>
    </div>

    <div class="ruled-block gf-explorer">
      <div id="gf-date-nav-slot">${buildGfDateNavigatorHtml(targetState, stats, gfSelectedDateKey, dateMeta)}</div>
      <div id="gf-day-detail-slot">${buildGfDayDetailHtml(targetState, stats, gfSelectedDateKey, dateMeta)}</div>
    </div>

    ${buildAbsBadgeHtml(absCharge, 'panel')}

    <div class="well">
      <div class="section-bar">
        <h2>12 週體重目標進度 (83.0 kg 至 76.0 kg)</h2>
        <span class="section-bar__meta">${stats.goal12wProgressPct}%</span>
      </div>
      <div class="meter">
        <div class="meter__fill meter__fill--volt" style="transform: scaleX(${stats.goal12wProgressPct / 100});"></div>
      </div>
      <p class="diet-item__desc space-top-sm">${esc(weightStatusText)}</p>
    </div>

    <div class="chart-box">
      <div class="section-bar">
        <h2>體重變化趨勢折線圖</h2>
        <span class="section-bar__meta">起始 83.0 kg / 12 週目標 76.0 kg</span>
      </div>
      ${buildWeightSvg(stats.weightSeries, 'gf-wt-grad')}
    </div>

    ${gfFooterHtml}
  `;

  document.getElementById('btn-gf-retry')?.addEventListener('click', () => loadGfRemoteSource());
  document.getElementById('btn-gf-footer-exit')?.addEventListener('click', () => {
    clearGfPin();
    window.location.href = buildShareBaseUrl();
  });

  // Smoothly draw GF triple activity rings & roll telemetry numbers on entry
  const gfArc = document.getElementById('gf-ring-arc');
  const gfDietArc = document.getElementById('gf-ring-diet');
  const gfWaterArc = document.getElementById('gf-ring-water');
  const gfPctEl = document.getElementById('gf-ring-pct');
  const gfStreakEl = document.getElementById('gf-streak-val');
  const rollGf = shouldRollGfNumbers;
  shouldRollGfNumbers = false;
  const applyGfRings = () => {
    if (gfArc) gfArc.setAttribute('stroke-dashoffset', gfOuterOffset.toFixed(2));
    if (gfDietArc) gfDietArc.setAttribute('stroke-dashoffset', gfMidOffset.toFixed(2));
    if (gfWaterArc) gfWaterArc.setAttribute('stroke-dashoffset', gfInnerOffset.toFixed(2));
  };
  if (prefersReducedMotion()) {
    applyGfRings();
  } else {
    requestAnimationFrame(applyGfRings);
  }
  animateNumber(gfPctEl, rollGf ? 0 : gfRings.trainPct, gfRings.trainPct, (v) => `${v}%`, 380);
  animateNumber(gfStreakEl, rollGf ? 0 : stats.streak, stats.streak, (v) => `${pad2(v)} 天`, 380);
}

function renderSyncPanel() {
  const cfg = loadSyncConfig();
  const idInput = document.getElementById('input-gist-id');
  const tokInput = document.getElementById('input-gist-token');
  const autoChk = document.getElementById('chk-auto-push');
  if (idInput) idInput.value = cfg.gistId;
  if (tokInput) tokInput.value = cfg.token;
  if (autoChk) autoChk.checked = cfg.autoPush;
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  return ok;
}

function buildShareBaseUrl() {
  const u = new URL(window.location.href);
  u.pathname = u.pathname.replace(/\/index\.html$/, '/');
  u.search = '';
  u.hash = '';
  return u.toString();
}

async function handleCopySnapshotLink(statusTargetId) {
  const el = document.getElementById(statusTargetId);
  try {
    const snap = encodeSnapshot(state);
    const link = `${buildShareBaseUrl()}?mode=gf&snap=${encodeURIComponent(snap)}`;
    await copyTextToClipboard(link);
    if (el) {
      el.className = 'status-line status-line--success';
      el.textContent = '已複製女友快照關注連結，直接貼到 LINE 給女友點開即可看到最新進度。';
    }
  } catch (err) {
    if (el) {
      el.className = 'status-line status-line--error';
      el.textContent = `產生快照連結失敗：${err.message}`;
    }
  }
}

async function handleCopyGistLink(statusTargetId) {
  const el = document.getElementById(statusTargetId);
  const cfg = loadSyncConfig();
  if (!cfg.gistId) {
    if (el) {
      el.className = 'status-line status-line--error';
      el.textContent = '尚未設定 Gist ID，請先到「同步設定」分頁完成 GitHub Gist 綁定，或改用免設定快照連結。';
    }
    return;
  }
  const link = `${buildShareBaseUrl()}?mode=gf&gist=${encodeURIComponent(cfg.gistId)}`;
  try {
    await copyTextToClipboard(link);
    if (el) {
      el.className = 'status-line status-line--success';
      el.textContent = '已複製女友即時雲端連結 (不含 Token)，女友在 Pixel 點開並安裝主畫面後會自動維持女友關注模式。';
    }
  } catch (err) {
    if (el) {
      el.className = 'status-line status-line--error';
      el.textContent = `複製失敗：${err.message}`;
    }
  }
}

async function handleCopyDeviceImportLink(statusTargetId) {
  const el = document.getElementById(statusTargetId);
  const cfg = loadSyncConfig();
  if (!cfg.gistId) {
    if (el) {
      el.className = 'status-line status-line--error';
      el.textContent = '請先輸入並儲存 Gist ID，才能產生跨裝置同步設定連結。';
    }
    return;
  }
  const link = `${buildShareBaseUrl()}?gist=${encodeURIComponent(cfg.gistId)}`;
  try {
    await copyTextToClipboard(link);
    if (el) {
      el.className = 'status-line status-line--success';
      el.textContent = '已複製本機同步設定連結 (僅含 Gist ID、不含 Token)，在另一支手機或電腦點開即可自動填入 Gist ID 並同步資料。';
    }
  } catch (err) {
    if (el) {
      el.className = 'status-line status-line--error';
      el.textContent = `複製失敗：${err.message}`;
    }
  }
}

async function handleCopyLineReport(statusTargetId, targetDateKey = activeDateKey) {
  const el = document.getElementById(statusTargetId);
  try {
    const report = buildLineReport(state, targetDateKey);
    await copyTextToClipboard(report);
    if (el) {
      const isRetro = targetDateKey !== getTodayKey();
      el.className = 'status-line status-line--success';
      el.textContent = isRetro
        ? `已複製 ${targetDateKey} 補打卡 LINE 戰報文字，可以直接貼上送出。`
        : '已複製今日 LINE 戰報文字，可以直接貼上送出。';
    }
  } catch (err) {
    if (el) {
      el.className = 'status-line status-line--error';
      el.textContent = `複製戰報失敗：${err.message}`;
    }
  }
}

async function loadGfRemoteSource() {
  const banner = document.getElementById('gf-mode-banner');
  const sourceText = document.getElementById('gf-banner-source');
  const refreshBtn = document.getElementById('btn-gf-refresh');
  if (banner) banner.hidden = false;

  if (activeGfGistId) {
    if (refreshBtn) refreshBtn.hidden = false;
    if (sourceText) sourceText.textContent = '女友即時關注模式 (雲端 Gist 唯讀同步，免登入、無 Token，切回前景自動更新)。';
    gfLoading = true;
    gfLoadError = '';
    renderGirlfriendPanel();
    await pullFromCloudIfNewer({ force: true });
    return;
  }

  if (paramSnap) {
    if (refreshBtn) refreshBtn.hidden = true;
    if (sourceText) sourceText.textContent = '女友快照關注模式 (直接從分享連結還原最新打卡進度)。';
    try {
      gfRemoteState = decodeSnapshot(paramSnap);
      gfLoadError = '';
      const badge = document.getElementById('header-week-badge');
      if (badge) badge.textContent = `W${pad2(gfRemoteState.currentWeek || 1)} / 12`;
      renderGirlfriendPanel();
    } catch (err) {
      gfLoadError = `快照連結資料損毀或不完整：${err.message}`;
      renderGirlfriendPanel();
    }
    return;
  }

  if (sourceText) sourceText.textContent = '女友視角本機預覽模式 (顯示目前這支手機的打卡資料)。';
  gfRemoteState = state;
  renderGirlfriendPanel();
}

function bindEvents() {
  // Topbar quick sync button
  document.getElementById('btn-topbar-sync')?.addEventListener('click', () => {
    pullFromCloudIfNewer({ force: true, pushIfLocalNewer: true });
  });

  // Top banner exit GF link clears Pixel PWA pin
  document.getElementById('link-exit-gf')?.addEventListener('click', (e) => {
    e.preventDefault();
    clearGfPin();
    window.location.href = buildShareBaseUrl();
  });

  // Auto-pull when returning to foreground or focusing window (15s throttle)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      pullFromCloudIfNewer({ force: false });
    }
  });
  window.addEventListener('focus', () => {
    pullFromCloudIfNewer({ force: false });
  });

  // Navigation tabs
  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isGfMode && btn.dataset.tab !== 'gf') return;
      setTab(btn.dataset.tab);
    });
  });

  // Retroactive check-in date switchers
  document.getElementById('btn-retro-back-today')?.addEventListener('click', () => {
    setActiveDate(getTodayKey());
  });
  document.getElementById('btn-retro-today')?.addEventListener('click', () => {
    setActiveDate(getTodayKey());
  });
  document.getElementById('btn-retro-yesterday')?.addEventListener('click', () => {
    setActiveDate(shiftDateKey(getTodayKey(), -1));
  });
  document.getElementById('input-retro-date')?.addEventListener('change', (e) => {
    const val = (e.target.value || '').trim();
    if (!val) {
      setActiveDate(getTodayKey());
      return;
    }
    setActiveDate(val, { showHint: true });
  });
  document.getElementById('select-retro-recent')?.addEventListener('change', (e) => {
    const val = (e.target.value || '').trim();
    if (val) setActiveDate(val, { showHint: true });
  });

  // Week & Day selection
  const weekSelect = document.getElementById('select-week');
  if (weekSelect) {
    weekSelect.addEventListener('change', (e) => {
      selectedWeek = Number(e.target.value) || 1;
      if (!isRetroactiveMode()) {
        state.currentWeek = selectedWeek;
      }
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.week = selectedWeek;
      persistAndMaybeSync(isRetroactiveMode() ? `已更新 ${getRetroDateShortLabel()} 週次` : '已更新週次');
      renderToday();
    });
  }

  document.querySelectorAll('[data-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedDayIndex = Number(btn.dataset.day);
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.dayIndex = selectedDayIndex;
      persistAndMaybeSync(isRetroactiveMode() ? `已切換 ${getRetroDateShortLabel()} 課表日` : '已切換課表日');
      renderToday();
    });
  });

  // Ankle status buttons
  document.querySelectorAll('[data-ankle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.ankle = btn.dataset.ankle;
      persistAndMaybeSync(isRetroactiveMode() ? `已更新 ${getRetroDateShortLabel()} 腳踝燈號` : '已更新腳踝燈號');
      renderAnkleGuard(rec.ankle);
      renderRetroControls();
    });
  });

  // Mark active date workout done
  const markDoneBtn = document.getElementById('btn-mark-workout-done');
  if (markDoneBtn) {
    markDoneBtn.addEventListener('click', () => {
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.workoutComplete = !rec.workoutComplete;
      const prefix = isRetroactiveMode() ? `${getRetroDateShortLabel()} ` : '今日';
      persistAndMaybeSync(rec.workoutComplete ? `已標記${prefix}完訓` : '已取消完訓標記');
      renderToday();
    });
  }

  // Delegated clicks inside main
  const mainEl = document.getElementById('main-content');
  if (mainEl) {
    mainEl.addEventListener('click', (e) => {
      const target = e.target.closest('button');
      if (!target) return;

      if (target.dataset.rainyMode !== undefined) {
        const rec = getOrCreateDayRecord(activeDateKey);
        rec.rainyMode = target.dataset.rainyMode === 'true';
        persistAndMaybeSync(rec.rainyMode ? '已切換下雨天室內備案' : '已切換常規有氧');
        renderToday();
        return;
      }

      if (target.dataset.wuId) {
        const rec = getOrCreateDayRecord(activeDateKey);
        rec.warmupDone[target.dataset.wuId] = !rec.warmupDone[target.dataset.wuId];
        persistAndMaybeSync('已儲存熱身進度');
        renderToday();
        return;
      }

      if (target.dataset.toggleSkip) {
        const rec = getOrCreateDayRecord(activeDateKey);
        if (!rec.skippedEx || typeof rec.skippedEx !== 'object') rec.skippedEx = {};
        const exId = target.dataset.toggleSkip;
        const nextSkipped = !rec.skippedEx[exId];
        if (nextSkipped) rec.skippedEx[exId] = true;
        else delete rec.skippedEx[exId];
        const comp = getDaySetCompletion(rec);
        if (comp.total > 0 && comp.done === comp.total) {
          rec.workoutComplete = true;
        } else if (!nextSkipped && comp.done < comp.total) {
          rec.workoutComplete = false;
        }
        persistAndMaybeSync(nextSkipped ? '已跳過此動作' : '已恢復此動作');
        renderToday();
        return;
      }

      if (target.dataset.setKey) {
        const rec = getOrCreateDayRecord(activeDateKey);
        const key = target.dataset.setKey;
        const nextVal = !rec.setsDone[key];
        rec.setsDone[key] = nextVal;
        lastJustCheckedSetKey = nextVal ? key : '';
        if (nextVal) safeVibrate(12);
        const comp = getDaySetCompletion(rec);
        if (comp.total > 0 && comp.done === comp.total) rec.workoutComplete = true;
        persistAndMaybeSync(isRetroactiveMode() ? `已儲存 ${getRetroDateShortLabel()} 組數` : '已儲存組數');
        renderToday();
        return;
      }

      if (target.dataset.water) {
        const delta = Number(target.dataset.water);
        const rec = getOrCreateDayRecord(activeDateKey);
        rec.waterMl = Math.max(0, (rec.waterMl || 0) + delta);
        persistAndMaybeSync(isRetroactiveMode() ? `已更新 ${getRetroDateShortLabel()} 飲水` : '已更新飲水');
        renderToday();
        if (delta > 0) {
          pulseElement(document.getElementById('water-gauge'), 'water-gauge--ripple');
          safeVibrate(10);
        }
        return;
      }

      if (target.dataset.jumpDay !== undefined) {
        selectedDayIndex = Number(target.dataset.jumpDay);
        setTab('today');
        return;
      }

      if (target.dataset.dietView) {
        activeDietView = target.dataset.dietView;
        renderDiet();
        return;
      }

      if (target.dataset.quickMacroKcal) {
        const addKcal = Number(target.dataset.quickMacroKcal) || 0;
        const addPro = Number(target.dataset.quickMacroProtein) || 0;
        const rec = getOrCreateDayRecord(activeDateKey);
        rec.kcalLogged = (rec.kcalLogged || 0) + addKcal;
        rec.proteinLogged = (rec.proteinLogged || 0) + addPro;
        if (rec.proteinLogged >= PROFILE.dailyTargets.proteinMin) rec.dietProteinOk = true;
        persistAndMaybeSync(isRetroactiveMode() ? `已累加 ${getRetroDateShortLabel()} 飲食` : '已累加今日飲食');
        renderDiet();
        return;
      }

      if (target.dataset.gfDate) {
        updateGfSelectedDate(target.dataset.gfDate);
        return;
      }

      if (target.dataset.goToday) {
        setTab('today');
      }
    });
  }

  // Girlfriend mode date dropdown switcher (delegated, read-only)
  document.getElementById('gf-dashboard-root')?.addEventListener('change', (e) => {
    const sel = e.target.closest('#gf-date-select');
    if (sel && sel.value) {
      updateGfSelectedDate(sel.value);
    }
  });

  // Check-in inputs
  const wInput = document.getElementById('input-weight');
  if (wInput) {
    wInput.addEventListener('change', (e) => {
      const val = e.target.value.trim();
      const rec = getOrCreateDayRecord(activeDateKey);
      const num = Number(val);
      rec.weight = val !== '' && Number.isFinite(num) && num >= 40 && num <= 150 ? Number(num.toFixed(1)) : null;
      persistAndMaybeSync(isRetroactiveMode() ? `已儲存 ${getRetroDateShortLabel()} 體重` : '已儲存體重');
      renderToday();
    });
  }

  const wsInput = document.getElementById('input-waist');
  if (wsInput) {
    wsInput.addEventListener('change', (e) => {
      const val = e.target.value.trim();
      const rec = getOrCreateDayRecord(activeDateKey);
      const num = Number(val);
      rec.waist = val !== '' && Number.isFinite(num) && num >= 50 && num <= 160 ? Number(num.toFixed(1)) : null;
      persistAndMaybeSync(isRetroactiveMode() ? `已儲存 ${getRetroDateShortLabel()} 腰圍` : '已儲存腰圍');
      renderRetroControls();
    });
  }

  const kcalInput = document.getElementById('input-kcal');
  if (kcalInput) {
    const handleKcalUpdate = (e) => {
      const val = e.target.value.trim();
      const num = Number(val);
      if (val !== '' && (!Number.isFinite(num) || num < 0)) return;
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.kcalLogged = val === '' ? 0 : Math.min(9999, Math.round(num));
      persistAndMaybeSync(isRetroactiveMode() ? `已儲存 ${getRetroDateShortLabel()} 熱量` : '已儲存熱量');
      renderToday();
    };
    kcalInput.addEventListener('change', handleKcalUpdate);
    kcalInput.addEventListener('input', handleKcalUpdate);
  }

  const proInput = document.getElementById('input-protein');
  if (proInput) {
    const handleProUpdate = (e) => {
      const val = e.target.value.trim();
      const num = Number(val);
      if (val !== '' && (!Number.isFinite(num) || num < 0)) return;
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.proteinLogged = val === '' ? 0 : Math.min(500, Math.round(num));
      if (rec.proteinLogged >= PROFILE.dailyTargets.proteinMin) {
        rec.dietProteinOk = true;
      }
      persistAndMaybeSync(isRetroactiveMode() ? `已儲存 ${getRetroDateShortLabel()} 蛋白質` : '已儲存蛋白質');
      renderToday();
    };
    proInput.addEventListener('change', handleProUpdate);
    proInput.addEventListener('input', handleProUpdate);
  }

  const bindDietCheckbox = (id, field) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('change', (e) => {
      const rec = getOrCreateDayRecord(activeDateKey);
      rec[field] = Boolean(e.target.checked);
      persistAndMaybeSync(isRetroactiveMode() ? `已儲存 ${getRetroDateShortLabel()} 飲食達標` : '已儲存飲食達標');
      renderToday();
    });
  };
  bindDietCheckbox('chk-diet-cal', 'dietCalOk');
  bindDietCheckbox('chk-diet-protein', 'dietProteinOk');
  bindDietCheckbox('chk-diet-nosugar', 'dietNoSugar');

  const noteInput = document.getElementById('input-note');
  if (noteInput) {
    noteInput.addEventListener('input', (e) => {
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.note = e.target.value;
      persistAndMaybeSync(isRetroactiveMode() ? `已儲存 ${getRetroDateShortLabel()} 備註` : '已儲存備註');
      renderRetroControls();
    });
  }

  // Manual macro adder
  const btnAddMacro = document.getElementById('btn-add-macro');
  if (btnAddMacro) {
    btnAddMacro.addEventListener('click', () => {
      const kEl = document.getElementById('input-add-kcal');
      const pEl = document.getElementById('input-add-protein');
      const addK = Number(kEl && kEl.value) || 0;
      const addP = Number(pEl && pEl.value) || 0;
      if (addK <= 0 && addP <= 0) return;
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.kcalLogged = (rec.kcalLogged || 0) + addK;
      rec.proteinLogged = (rec.proteinLogged || 0) + addP;
      if (rec.proteinLogged >= PROFILE.dailyTargets.proteinMin) rec.dietProteinOk = true;
      if (kEl) kEl.value = '';
      if (pEl) pEl.value = '';
      persistAndMaybeSync(isRetroactiveMode() ? `已累加 ${getRetroDateShortLabel()} 飲食` : '已累加今日飲食');
      renderDiet();
    });
  }

  const btnResetMacro = document.getElementById('btn-reset-macro');
  if (btnResetMacro) {
    btnResetMacro.addEventListener('click', () => {
      const rec = getOrCreateDayRecord(activeDateKey);
      rec.kcalLogged = 0;
      rec.proteinLogged = 0;
      persistAndMaybeSync(isRetroactiveMode() ? `已歸零 ${getRetroDateShortLabel()} 飲食統計` : '已歸零今日飲食統計');
      renderDiet();
    });
  }

  // Quick share buttons
  document.getElementById('btn-quick-copy-line')?.addEventListener('click', () => handleCopyLineReport('checkin-feedback', activeDateKey));
  document.getElementById('btn-quick-gf-snap')?.addEventListener('click', () => handleCopySnapshotLink('checkin-feedback'));
  document.getElementById('btn-gf-copy-snap')?.addEventListener('click', () => handleCopySnapshotLink('gf-share-status'));
  document.getElementById('btn-gf-copy-gist')?.addEventListener('click', () => handleCopyGistLink('gf-share-status'));
  document.getElementById('btn-gf-copy-line')?.addEventListener('click', () => handleCopyLineReport('gf-share-status', getTodayKey()));
  document.getElementById('btn-gf-refresh')?.addEventListener('click', () => pullFromCloudIfNewer({ force: true }));
  document.getElementById('btn-copy-device-link')?.addEventListener('click', () => handleCopyDeviceImportLink('sync-status-msg'));

  // Sync panel controls
  document.getElementById('btn-sync-save-push')?.addEventListener('click', async () => {
    const idVal = document.getElementById('input-gist-id')?.value || '';
    const tokVal = document.getElementById('input-gist-token')?.value || '';
    const autoChk = document.getElementById('chk-auto-push');
    const prevCfg = loadSyncConfig();
    const isFirstSetup = !prevCfg.gistId && !prevCfg.token;
    const autoVal = isFirstSetup ? true : Boolean(autoChk?.checked);
    if (autoChk) autoChk.checked = autoVal;

    const msgEl = document.getElementById('sync-status-msg');
    const cfg = saveSyncConfig({ gistId: idVal, token: tokVal, autoPush: autoVal });

    if (!cfg.gistId || !cfg.token) {
      if (msgEl) {
        msgEl.className = 'status-line status-line--error';
        msgEl.textContent = '請完整輸入 Gist ID 與具備 gist 權限的個人 Token。';
      }
      return;
    }

    if (msgEl) {
      msgEl.className = 'status-line';
      msgEl.textContent = '正在推送進度到 GitHub Gist...';
    }
    setSyncBadge('同步中...', 'default');
    try {
      const ts = await pushGistData(cfg.gistId, cfg.token, state);
      const hm = formatShortTime(ts);
      setSyncBadge(`已同步 ${hm}`, 'synced');
      const lastEl = document.getElementById('sync-last-push');
      if (lastEl) lastEl.textContent = `已同步 ${new Date(ts).toLocaleTimeString('zh-TW', { hour12: false })}`;
      if (msgEl) {
        msgEl.className = 'status-line status-line--success';
        msgEl.textContent = '推送成功並已開啟自動同步！之後在電腦或手機更改飲食熱量、打卡都會自動同步。';
      }
    } catch (err) {
      setSyncBadge('推送失敗', 'error');
      if (msgEl) {
        msgEl.className = 'status-line status-line--error';
        msgEl.textContent = err.message;
      }
    }
  });

  document.getElementById('btn-sync-pull')?.addEventListener('click', async () => {
    const idVal = (document.getElementById('input-gist-id')?.value || '').trim();
    const msgEl = document.getElementById('sync-status-msg');
    if (!idVal) {
      if (msgEl) {
        msgEl.className = 'status-line status-line--error';
        msgEl.textContent = '請先輸入 Gist ID。';
      }
      return;
    }
    const existing = loadSyncConfig();
    saveSyncConfig({ gistId: idVal, token: existing.token, autoPush: existing.autoPush });
    if (msgEl) {
      msgEl.className = 'status-line';
      msgEl.textContent = '正在從 Gist 讀取資料...';
    }
    setSyncBadge('同步中...', 'default');
    try {
      const remote = await fetchGistData(idVal);
      state = {
        version: 1,
        updatedAt: remote.updatedAt || new Date().toISOString(),
        currentWeek: Number(remote.currentWeek) >= 1 && Number(remote.currentWeek) <= 12 ? Number(remote.currentWeek) : 1,
        startDate: typeof remote.startDate === 'string' ? remote.startDate : getTodayKey(),
        days: remote.days && typeof remote.days === 'object' ? remote.days : {}
      };
      syncSelectionForActiveDate();
      saveState(state, { preserveUpdatedAt: true });
      setSyncBadge(`已同步 ${formatShortTime(new Date())}`, 'synced');
      if (msgEl) {
        msgEl.className = 'status-line status-line--success';
        msgEl.textContent = '已成功從 Gist 讀回最新資料並套用至本機。';
      }
      renderActiveTab();
    } catch (err) {
      setSyncBadge('同步失敗', 'error');
      if (msgEl) {
        msgEl.className = 'status-line status-line--error';
        msgEl.textContent = err.message;
      }
    }
  });

  document.getElementById('btn-sync-clear-token')?.addEventListener('click', () => {
    clearSyncToken();
    renderSyncPanel();
    updateIdleSyncBadge();
    const msgEl = document.getElementById('sync-status-msg');
    if (msgEl) {
      msgEl.className = 'status-line status-line--success';
      msgEl.textContent = '已從本機瀏覽器移除 Token 與關閉自動推送。';
    }
  });

  // Export & Import JSON (never includes token)
  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    const cleanPayload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      currentWeek: state.currentWeek,
      startDate: state.startDate,
      days: state.days
    };
    const blob = new Blob([JSON.stringify(cleanPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abs-plan-backup-${getTodayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    const msgEl = document.getElementById('backup-status-msg');
    if (msgEl) {
      msgEl.className = 'status-line status-line--success';
      msgEl.textContent = '已下載 JSON 備份檔案 (已自動排除任何私密 Token)。';
    }
  });

  document.getElementById('input-import-json')?.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    const msgEl = document.getElementById('backup-status-msg');
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || !parsed.days) {
          throw new Error('檔案缺少 days 打卡資料欄位');
        }
        state = {
          version: 1,
          updatedAt: new Date().toISOString(),
          currentWeek: parsed.currentWeek || 1,
          startDate: parsed.startDate || getTodayKey(),
          days: parsed.days
        };
        syncSelectionForActiveDate();
        persistAndMaybeSync('已匯入備份');
        renderActiveTab();
        if (msgEl) {
          msgEl.className = 'status-line status-line--success';
          msgEl.textContent = '備份還原成功！所有歷史打卡紀錄已載入。';
        }
      } catch (err) {
        if (msgEl) {
          msgEl.className = 'status-line status-line--error';
          msgEl.textContent = `匯入失敗：${err.message}`;
        }
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  document.getElementById('btn-reset-all')?.addEventListener('click', () => {
    const ok = window.confirm('確定要清除本機全部打卡紀錄與體重資料嗎？建議先按「匯出備份 JSON」。');
    if (!ok) return;
    state = createEmptyState();
    activeDateKey = getTodayKey();
    syncSelectionForActiveDate();
    saveState(state);
    const msgEl = document.getElementById('backup-status-msg');
    if (msgEl) {
      msgEl.className = 'status-line status-line--success';
      msgEl.textContent = '已重設本機全部打卡資料。';
    }
    renderToday();
  });

  // Force clear Cache Storage & update Service Worker without touching localStorage
  document.getElementById('btn-force-update')?.addEventListener('click', async () => {
    const msgEl = document.getElementById('cache-status-msg');
    if (msgEl) {
      msgEl.className = 'status-line';
      msgEl.textContent = '正在清除網頁快取並重新載入最新版...';
    }
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch {
      // Proceed to reload even if cache API is restricted
    }
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set('_refresh', String(Date.now()));
    window.location.replace(nextUrl.toString());
  });
}

function init() {
  initClickSpark(document.getElementById('spark-canvas'));
  syncSelectionForActiveDate();
  bindEvents();
  bindPullToSync();
  updateIdleSyncBadge();

  if (isGfMode) {
    const dNav = document.getElementById('desktop-nav');
    const mNav = document.getElementById('mobile-nav');
    if (dNav) dNav.classList.add('gf-mode-only-hide');
    if (mNav) mNav.classList.add('gf-mode-only-hide');
    setTab('gf');
    loadGfRemoteSource();
  } else {
    setTab(activeTab);
    // Auto-pull latest Gist data on app launch when gistId is configured
    const cfg = loadSyncConfig();
    if (cfg.gistId) {
      pullFromCloudIfNewer({ force: true });
    }
  }

  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    let swReg = null;
    navigator.serviceWorker
      .register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((reg) => {
        swReg = reg;
        reg.update().catch(() => {});
      })
      .catch(() => {});

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && swReg) {
        swReg.update().catch(() => {});
      }
    });

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      const reloadKey = 'abs_sw_reloaded_v18';
      try {
        if (sessionStorage.getItem(reloadKey)) return;
        sessionStorage.setItem(reloadKey, '1');
      } catch {
        // Ignore sessionStorage restrictions
      }
      window.location.reload();
    });
  }
}

init();
