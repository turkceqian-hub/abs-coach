import { PROFILE, ANKLE_WARMUP, getDayPlan, getLegacyDayPlan, resolveDayPlanForRecord } from './data.js';

const STATE_KEY = 'abs_coach_state_v1';
const SYNC_CFG_KEY = 'abs_coach_sync_cfg_v1';
const GF_PIN_KEY = 'abs_coach_gf_pin_v1';
const GIST_FILENAME = 'abs-tracker-data.json';

export function getTodayKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMondayBasedDayIndex(dateObj = new Date()) {
  const jsDay = dateObj.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
  return jsDay === 0 ? 6 : jsDay - 1;
}

export function getMondayBasedDayIndexFromKey(dateKey) {
  if (typeof dateKey !== 'string') return 0;
  const parts = dateKey.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return 0;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(d.getTime())) return 0;
  return getMondayBasedDayIndex(d);
}

export function parseDateKey(dateKey) {
  if (typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const [y, m, day] = dateKey.split('-').map(Number);
  const d = new Date(y, m - 1, day);
  if (Number.isNaN(d.getTime())) return null;
  if (d.getFullYear() !== y || d.getMonth() !== m - 1 || d.getDate() !== day) return null;
  return d;
}

export function shiftDateKey(dateKey, deltaDays) {
  const d = parseDateKey(dateKey);
  if (!d) return getTodayKey();
  d.setDate(d.getDate() + Number(deltaDays || 0));
  return getTodayKey(d);
}

export function inferWeekForDateKey(dateKey, startDateKey, fallbackWeek = 1) {
  const d = parseDateKey(dateKey);
  const s = parseDateKey(startDateKey);
  if (!d || !s) {
    const w = Number(fallbackWeek);
    return Number.isFinite(w) && w >= 1 && w <= 12 ? Math.floor(w) : 1;
  }
  const diffDays = Math.floor(
    (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) -
      Date.UTC(s.getFullYear(), s.getMonth(), s.getDate())) /
      86400000
  );
  const rawWeek = Math.floor(diffDays / 7) + 1;
  return Math.max(1, Math.min(12, rawWeek));
}

export function createEmptyState() {
  return {
    version: 1,
    updatedAt: null,
    currentWeek: 1,
    startDate: getTodayKey(),
    days: {}
  };
}

export function createEmptyDay(weekNum = 1, dayIndex = getMondayBasedDayIndex()) {
  return {
    week: weekNum,
    dayIndex,
    weight: null,
    waist: null,
    waterMl: 0,
    kcalLogged: 0,
    proteinLogged: 0,
    dietCalOk: false,
    dietProteinOk: false,
    dietNoSugar: false,
    ankle: 'green', // green | yellow | red
    rainyMode: false,
    note: '',
    warmupDone: {},
    setsDone: {},
    skippedEx: {},
    workoutComplete: false
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyState();
    return {
      version: 1,
      updatedAt: parsed.updatedAt || null,
      currentWeek: Number(parsed.currentWeek) >= 1 && Number(parsed.currentWeek) <= 12 ? Number(parsed.currentWeek) : 1,
      startDate: typeof parsed.startDate === 'string' ? parsed.startDate : getTodayKey(),
      days: parsed.days && typeof parsed.days === 'object' ? parsed.days : {}
    };
  } catch {
    return createEmptyState();
  }
}

export function saveState(state, { preserveUpdatedAt = false } = {}) {
  const nextUpdatedAt = preserveUpdatedAt && state.updatedAt ? state.updatedAt : new Date().toISOString();
  const toSave = {
    version: 1,
    updatedAt: nextUpdatedAt,
    currentWeek: state.currentWeek,
    startDate: state.startDate,
    days: state.days
  };
  state.updatedAt = toSave.updatedAt;
  localStorage.setItem(STATE_KEY, JSON.stringify(toSave));
  return toSave;
}

// Sync config (includes Gist Token) is strictly local-only and NEVER exported or encoded in snapshots.
export function loadSyncConfig() {
  try {
    const raw = localStorage.getItem(SYNC_CFG_KEY);
    if (!raw) return { gistId: '', token: '', autoPush: true };
    const parsed = JSON.parse(raw);
    return {
      gistId: typeof parsed.gistId === 'string' ? parsed.gistId.trim() : '',
      token: typeof parsed.token === 'string' ? parsed.token.trim() : '',
      autoPush: typeof parsed.autoPush === 'boolean' ? parsed.autoPush : true
    };
  } catch {
    return { gistId: '', token: '', autoPush: true };
  }
}

export function saveSyncConfig(cfg) {
  const clean = {
    gistId: (cfg.gistId || '').trim(),
    token: (cfg.token || '').trim(),
    autoPush: typeof cfg.autoPush === 'boolean' ? cfg.autoPush : true
  };
  localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(clean));
  return clean;
}

export function clearSyncToken() {
  const cur = loadSyncConfig();
  cur.token = '';
  cur.autoPush = false;
  return saveSyncConfig(cur);
}

// Girlfriend full-screen PWA pin (stores only read-only gistId, never a token)
export function loadGfPin() {
  try {
    const raw = localStorage.getItem(GF_PIN_KEY);
    if (!raw) return { gfPinned: false, gistId: '' };
    const parsed = JSON.parse(raw);
    return {
      gfPinned: Boolean(parsed && parsed.gfPinned),
      gistId: typeof parsed?.gistId === 'string' ? parsed.gistId.trim() : ''
    };
  } catch {
    return { gfPinned: false, gistId: '' };
  }
}

export function saveGfPin(gistId) {
  const cleanId = (gistId || '').trim();
  if (!cleanId) return { gfPinned: false, gistId: '' };
  const payload = { gfPinned: true, gistId: cleanId };
  localStorage.setItem(GF_PIN_KEY, JSON.stringify(payload));
  return payload;
}

export function clearGfPin() {
  localStorage.removeItem(GF_PIN_KEY);
  return { gfPinned: false, gistId: '' };
}

// Smart timestamp guard: never overwrite newer local state or pending push
export function shouldApplyRemoteState(localState, remoteState, hasPendingPush = false) {
  if (hasPendingPush) return false;
  if (!remoteState || typeof remoteState !== 'object' || !remoteState.days || typeof remoteState.days !== 'object') {
    return false;
  }
  const localDaysCount = Object.keys((localState && localState.days) || {}).length;
  const remoteDaysCount = Object.keys(remoteState.days || {}).length;
  if (localDaysCount === 0 && (remoteDaysCount > 0 || Boolean(remoteState.updatedAt))) {
    return true;
  }
  const localTs = localState && localState.updatedAt ? Date.parse(localState.updatedAt) : 0;
  const remoteTs = remoteState.updatedAt ? Date.parse(remoteState.updatedAt) : 0;
  if (!Number.isFinite(remoteTs) || remoteTs <= 0) return false;
  if (!Number.isFinite(localTs) || localTs <= 0) return true;
  return remoteTs > localTs;
}

// Evaluate whether a day counts as an active check-in
export function isDayCheckedIn(dayRec) {
  if (!dayRec) return false;
  const anySet = Object.values(dayRec.setsDone || {}).some(Boolean);
  const anyWarmup = Object.values(dayRec.warmupDone || {}).some(Boolean);
  return Boolean(
    dayRec.workoutComplete ||
      anySet ||
      anyWarmup ||
      typeof dayRec.weight === 'number' ||
      typeof dayRec.waist === 'number' ||
      (dayRec.waterMl || 0) >= 500 ||
      (dayRec.kcalLogged || 0) > 0 ||
      (dayRec.proteinLogged || 0) > 0 ||
      dayRec.dietCalOk ||
      dayRec.dietProteinOk ||
      dayRec.dietNoSugar ||
      (dayRec.note && dayRec.note.trim().length > 0)
  );
}

export function getDaySetCompletion(dayRec) {
  if (!dayRec) return { done: 0, total: 0, pct: 0, skippedCount: 0 };
  const plan = resolveDayPlanForRecord(
    dayRec,
    dayRec.week || 1,
    typeof dayRec.dayIndex === 'number' ? dayRec.dayIndex : 0
  );
  const skippedMap = dayRec.skippedEx && typeof dayRec.skippedEx === 'object' ? dayRec.skippedEx : {};
  let total = 0;
  let done = 0;
  let skippedCount = 0;
  for (const ex of plan.exercises) {
    if (skippedMap[ex.id]) {
      skippedCount += 1;
      continue;
    }
    total += ex.sets;
    for (let s = 1; s <= ex.sets; s += 1) {
      if (dayRec.setsDone && dayRec.setsDone[`${ex.id}_${s}`]) done += 1;
    }
  }
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return { done, total, pct, skippedCount };
}

// Build read-only per-exercise and warmup breakdown for any day record (tolerant of missing/null fields)
export function getDayExerciseBreakdown(dayRec, fallbackWeek = 1, fallbackDayIndex = 0) {
  const week =
    dayRec && Number(dayRec.week) >= 1 && Number(dayRec.week) <= 12
      ? Number(dayRec.week)
      : Number(fallbackWeek) >= 1 && Number(fallbackWeek) <= 12
        ? Number(fallbackWeek)
        : 1;
  const dayIndex =
    dayRec && typeof dayRec.dayIndex === 'number' && dayRec.dayIndex >= 0 && dayRec.dayIndex <= 6
      ? dayRec.dayIndex
      : typeof fallbackDayIndex === 'number' && fallbackDayIndex >= 0 && fallbackDayIndex <= 6
        ? fallbackDayIndex
        : 0;
  const rainyMode = Boolean(dayRec && dayRec.rainyMode);
  const plan = resolveDayPlanForRecord(dayRec, week, dayIndex);
  const skippedMap = dayRec && dayRec.skippedEx && typeof dayRec.skippedEx === 'object' ? dayRec.skippedEx : {};
  const setsMap = dayRec && dayRec.setsDone && typeof dayRec.setsDone === 'object' ? dayRec.setsDone : {};
  const warmupMap = dayRec && dayRec.warmupDone && typeof dayRec.warmupDone === 'object' ? dayRec.warmupDone : {};

  let warmupDoneCount = 0;
  const warmupItems = ANKLE_WARMUP.map((wu) => {
    const done = Boolean(warmupMap[wu.id]);
    if (done) warmupDoneCount += 1;
    return { id: wu.id, name: wu.name, done };
  });

  let totalSets = 0;
  let doneSets = 0;
  let skippedCount = 0;
  let completedExercisesCount = 0;

  const exercises = plan.exercises.map((ex) => {
    const skipped = Boolean(skippedMap[ex.id]);
    if (skipped) {
      skippedCount += 1;
      return {
        id: ex.id,
        code: ex.code,
        name: ex.name,
        load: ex.load,
        sets: ex.sets,
        reps: ex.reps,
        skipped: true,
        doneSets: 0,
        setStates: [],
        status: 'skipped'
      };
    }

    totalSets += ex.sets;
    let exDone = 0;
    const setStates = [];
    for (let s = 1; s <= ex.sets; s += 1) {
      const checked = Boolean(setsMap[`${ex.id}_${s}`]);
      if (checked) exDone += 1;
      setStates.push(checked);
    }
    doneSets += exDone;
    if (exDone >= ex.sets && ex.sets > 0) completedExercisesCount += 1;

    const status = exDone >= ex.sets && ex.sets > 0 ? 'done' : exDone > 0 ? 'partial' : 'todo';
    return {
      id: ex.id,
      code: ex.code,
      name: ex.name,
      load: ex.load,
      sets: ex.sets,
      reps: ex.reps,
      skipped: false,
      doneSets: exDone,
      setStates,
      status
    };
  });

  const pct = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;
  return {
    week,
    dayIndex,
    rainyMode,
    isLegacyPlan: Boolean(plan.isLegacyPlan),
    plan,
    warmup: {
      needed: Boolean(plan.needsWarmup),
      done: warmupDoneCount,
      total: ANKLE_WARMUP.length,
      items: warmupItems
    },
    exercises,
    completion: {
      done: doneSets,
      total: totalSets,
      pct,
      skippedCount,
      activeCount: Math.max(0, plan.exercises.length - skippedCount),
      completedExercisesCount
    }
  };
}

// Compute Apple Fitness+ inspired triple concentric activity ring metrics (0..100%) strictly from real data
export function computeActivityRings(dayRec) {
  const comp = dayRec ? getDaySetCompletion(dayRec) : { done: 0, total: 0, pct: 0 };
  const trainPct = dayRec && dayRec.workoutComplete ? 100 : Math.max(0, Math.min(100, comp.pct));

  let dietPct = 0;
  if (dayRec) {
    const checks =
      Number(Boolean(dayRec.dietCalOk)) +
      Number(Boolean(dayRec.dietProteinOk)) +
      Number(Boolean(dayRec.dietNoSugar));
    const checkPct = Math.round((checks / 3) * 100);
    const kcal = Math.max(0, Number(dayRec.kcalLogged) || 0);
    const protein = Math.max(0, Number(dayRec.proteinLogged) || 0);
    let macroPct = 0;
    if (kcal > 0 || protein > 0) {
      const kcalScore = kcal > 0 ? Math.min(1, kcal / 1900) : 0;
      const proScore = protein > 0 ? Math.min(1, protein / 135) : 0;
      macroPct = Math.round((kcalScore * 0.5 + proScore * 0.5) * 100);
    }
    dietPct = Math.max(0, Math.min(100, Math.max(checkPct, macroPct)));
  }

  const waterMl = dayRec ? Math.max(0, Number(dayRec.waterMl) || 0) : 0;
  const waterPct = Math.max(0, Math.min(100, Math.round((waterMl / PROFILE.dailyTargets.waterGoalMl) * 100)));

  return {
    trainPct,
    dietPct,
    waterPct,
    doneSets: comp.done,
    totalSets: comp.total,
    waterMl
  };
}

export function computeStats(state, referenceDate = new Date()) {
  const days = state.days || {};
  const todayKey = getTodayKey(referenceDate);

  // Streak: consecutive days ending today (or yesterday if today not logged yet)
  let streak = 0;
  const cursor = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  if (!isDayCheckedIn(days[getTodayKey(cursor)])) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (isDayCheckedIn(days[getTodayKey(cursor)])) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
    if (streak > 365) break;
  }

  // Last 14 days wall (oldest -> newest)
  const wall14 = [];
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate() - i);
    const key = getTodayKey(d);
    const rec = days[key] || null;
    const comp = rec ? getDaySetCompletion(rec) : { done: 0, total: 0, pct: 0 };
    const dietScore = rec
      ? Number(Boolean(rec.dietCalOk)) + Number(Boolean(rec.dietProteinOk)) + Number(Boolean(rec.dietNoSugar))
      : 0;
    wall14.push({
      dateKey: key,
      shortLabel: `${d.getMonth() + 1}/${d.getDate()}`,
      checked: isDayCheckedIn(rec),
      workoutComplete: Boolean(rec && (rec.workoutComplete || comp.pct >= 80)),
      workoutPct: comp.pct,
      dietScore,
      ankle: rec ? rec.ankle || 'green' : null,
      weight: rec && typeof rec.weight === 'number' ? rec.weight : null,
      waterMl: rec ? rec.waterMl || 0 : 0
    });
  }

  // Current week (Mon..Sun containing referenceDate)
  const monOffset = getMondayBasedDayIndex(referenceDate);
  let weekChecked = 0;
  let weekWorkoutsDone = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate() - monOffset + i);
    const rec = days[getTodayKey(d)];
    if (isDayCheckedIn(rec)) weekChecked += 1;
    if (rec) {
      const comp = getDaySetCompletion(rec);
      if (rec.workoutComplete || comp.pct >= 80) weekWorkoutsDone += 1;
    }
  }
  const weekRatePct = Math.round((weekChecked / 7) * 100);

  // Total completed workouts & weight series (sorted ascending)
  const sortedKeys = Object.keys(days).sort();
  let totalWorkouts = 0;
  const weightSeries = [];
  let latestWaist = null;

  for (const key of sortedKeys) {
    const rec = days[key];
    if (!rec) continue;
    const comp = getDaySetCompletion(rec);
    if (rec.workoutComplete || comp.pct >= 80) totalWorkouts += 1;
    if (typeof rec.weight === 'number' && rec.weight > 30 && rec.weight < 200) {
      weightSeries.push({ dateKey: key, weight: rec.weight });
    }
    if (typeof rec.waist === 'number' && rec.waist > 40 && rec.waist < 180) {
      latestWaist = { dateKey: key, waist: rec.waist };
    }
  }

  const latestWeightObj = weightSeries.length > 0 ? weightSeries[weightSeries.length - 1] : null;
  const latestWeight = latestWeightObj ? latestWeightObj.weight : null;
  const weightDelta = latestWeight !== null ? Number((latestWeight - PROFILE.startWeightKg).toFixed(1)) : null;
  const remainingTo12w =
    latestWeight !== null ? Number(Math.max(0, latestWeight - PROFILE.target12wKg).toFixed(1)) : null;
  const goal12wTotalLoss = PROFILE.startWeightKg - PROFILE.target12wKg; // 7.0 kg
  const goal12wProgressPct =
    latestWeight !== null
      ? Math.max(0, Math.min(100, Math.round(((PROFILE.startWeightKg - latestWeight) / goal12wTotalLoss) * 100)))
      : 0;

  return {
    todayKey,
    streak,
    weekChecked,
    weekWorkoutsDone,
    weekRatePct,
    totalWorkouts,
    latestWeight,
    latestWeightDate: latestWeightObj ? latestWeightObj.dateKey : null,
    weightDelta,
    remainingTo12w,
    goal12wProgressPct,
    latestWaist,
    weightSeries,
    wall14
  };
}

// Compute 6-pack abs geometric badge unlock count (0..6) strictly from real recorded progress
export function computeAbsCharge(state, referenceDate = new Date()) {
  const stats = computeStats(state, referenceDate);
  const days = state.days || {};
  const checkedDays = Object.values(days).filter(isDayCheckedIn).length;
  const milestoneCount = Math.max(stats.totalWorkouts, checkedDays);
  const weightLost =
    stats.latestWeight !== null ? Math.max(0, Number((PROFILE.startWeightKg - stats.latestWeight).toFixed(1))) : 0;
  const byWeight = Math.min(6, Math.floor(weightLost / 1.15));
  const byWorkouts = Math.min(6, Math.floor(milestoneCount / 3));
  const unlocked = Math.max(0, Math.min(6, Math.max(byWeight, byWorkouts)));
  const nextMilestoneLeft = unlocked >= 6 ? 0 : 3 - (milestoneCount % 3);
  const nextRuleText =
    unlocked >= 6
      ? '六格全數點亮，持續維持體脂 12 至 15% 推進。'
      : `每減脂 1.15 kg 或累計每 3 天打卡完訓點亮 1 格 (再 ${nextMilestoneLeft} 天打卡解鎖下一格)。`;
  return {
    unlocked,
    total: 6,
    byWeight,
    byWorkouts,
    weightLost,
    milestoneCount,
    nextRuleText
  };
}

// Compute Girlfriend mode live discipline / evening nudge signal (5 states)
export function getGirlfriendCoachSignal(todayRec, comp, nowDate = new Date()) {
  const pct = comp && typeof comp.pct === 'number' ? comp.pct : 0;
  const done = comp && typeof comp.done === 'number' ? comp.done : 0;
  const trainDone = Boolean(todayRec && (todayRec.workoutComplete || pct >= 80));
  if (trainDone && todayRec && todayRec.rainyMode) {
    return { level: 'ok', message: '下雨照樣沒偷懶，在家完成室內零跳躍循環' };
  }
  if (trainDone) {
    return { level: 'ok', message: '自律狀態滿格，今天有乖乖流汗完訓' };
  }
  if (pct >= 1 || done > 0) {
    const shownPct = Math.max(1, Math.min(79, pct || 1));
    return { level: 'active', message: `正在訓練中 (已完成 ${shownPct}%)，幫他加個油` };
  }
  const hour = nowDate.getHours();
  if (hour >= 21 && !isDayCheckedIn(todayRec)) {
    return { level: 'nudge', message: '偵測到今晚尚未打卡，建議私訊關心一下' };
  }
  return { level: 'standby', message: '今日課表待命中，準備開練' };
}

// Compact UTF-8 safe Base64URL snapshot encoding (keeps last 21 days with per-exercise details, backward-compatible with v1)
export function encodeSnapshot(state) {
  const keys = Object.keys(state.days || {}).sort().slice(-21);
  const compactDays = {};
  for (const k of keys) {
    const r = state.days[k];
    if (!r) continue;
    const dayIdx = typeof r.dayIndex === 'number' ? r.dayIndex : getMondayBasedDayIndexFromKey(k);
    const comp = getDaySetCompletion(r);
    const plan = resolveDayPlanForRecord(r, r.week || 1, dayIdx);
    const skippedMap = r.skippedEx && typeof r.skippedEx === 'object' ? r.skippedEx : {};
    const setsMap = r.setsDone && typeof r.setsDone === 'object' ? r.setsDone : {};
    const exArr = plan.exercises.map((ex) => {
      if (skippedMap[ex.id]) return -1;
      let done = 0;
      for (let s = 1; s <= ex.sets; s += 1) {
        if (setsMap[`${ex.id}_${s}`]) done += 1;
      }
      return done;
    });
    const wuMap = r.warmupDone && typeof r.warmupDone === 'object' ? r.warmupDone : {};
    let wuMask = 0;
    ANKLE_WARMUP.forEach((wu, idx) => {
      if (wuMap[wu.id]) wuMask |= 1 << idx;
    });

    const entry = {
      wk: r.week || 1,
      di: dayIdx,
      w: typeof r.weight === 'number' ? r.weight : null,
      ws: typeof r.waist === 'number' ? r.waist : null,
      wt: r.waterMl || 0,
      kc: r.kcalLogged || 0,
      pr: r.proteinLogged || 0,
      dc: r.dietCalOk ? 1 : 0,
      dp: r.dietProteinOk ? 1 : 0,
      ds: r.dietNoSugar ? 1 : 0,
      an: r.ankle || 'green',
      rm: r.rainyMode ? 1 : 0,
      wc: r.workoutComplete ? 1 : 0,
      wp: comp.pct,
      nt: (r.note || '').slice(0, 80)
    };
    if (exArr.some((v) => v !== 0)) {
      entry.ex = exArr;
    }
    if (plan.isLegacyPlan) {
      entry.lg = 1;
    }
    if (wuMask > 0) {
      entry.wu = wuMask;
    }
    compactDays[k] = entry;
  }
  const payload = {
    v: 1,
    u: state.updatedAt || new Date().toISOString(),
    cw: state.currentWeek || 1,
    sd: state.startDate || getTodayKey(),
    d: compactDays
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function decodeSnapshot(encoded) {
  if (!encoded || typeof encoded !== 'string') {
    throw new Error('快照代碼為空');
  }
  const norm = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const pad = norm.length % 4 === 0 ? '' : '='.repeat(4 - (norm.length % 4));
  const bin = atob(norm + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  const json = new TextDecoder().decode(bytes);
  const payload = JSON.parse(json);
  if (!payload || typeof payload !== 'object' || !payload.d) {
    throw new Error('快照格式不正確');
  }
  const days = {};
  for (const [k, c] of Object.entries(payload.d)) {
    const isRainy = Boolean(c.rm);
    const dayIdx = typeof c.di === 'number' ? c.di : getMondayBasedDayIndexFromKey(k);
    const plan = c.lg
      ? getLegacyDayPlan(c.wk || 1, dayIdx)
      : getDayPlan(c.wk || 1, dayIdx, { rainyMode: isRainy });
    const setsDone = {};
    const skippedEx = {};
    const warmupDone = {};
    let snapshotApprox = false;

    if (typeof c.wu === 'number' && c.wu > 0) {
      ANKLE_WARMUP.forEach((wu, idx) => {
        if ((c.wu & (1 << idx)) !== 0) warmupDone[wu.id] = true;
      });
    }

    if (Array.isArray(c.ex)) {
      plan.exercises.forEach((ex, idx) => {
        const val = Number(c.ex[idx]);
        if (val === -1) {
          skippedEx[ex.id] = true;
        } else if (Number.isFinite(val) && val > 0) {
          const clamped = Math.min(ex.sets, Math.floor(val));
          for (let s = 1; s <= clamped; s += 1) {
            setsDone[`${ex.id}_${s}`] = true;
          }
        }
      });
    } else if (c.wc || (c.wp && c.wp > 0)) {
      snapshotApprox = true;
      let total = 0;
      for (const ex of plan.exercises) total += ex.sets;
      const targetDone = c.wc ? total : Math.round((total * (c.wp || 0)) / 100);
      let count = 0;
      for (const ex of plan.exercises) {
        for (let s = 1; s <= ex.sets; s += 1) {
          if (count < targetDone) {
            setsDone[`${ex.id}_${s}`] = true;
            count += 1;
          }
        }
      }
    }
    days[k] = {
      week: c.wk || 1,
      dayIndex: dayIdx,
      weight: typeof c.w === 'number' ? c.w : null,
      waist: typeof c.ws === 'number' ? c.ws : null,
      waterMl: Number(c.wt) || 0,
      kcalLogged: Number(c.kc) || 0,
      proteinLogged: Number(c.pr) || 0,
      dietCalOk: Boolean(c.dc),
      dietProteinOk: Boolean(c.dp),
      dietNoSugar: Boolean(c.ds),
      ankle: c.an || 'green',
      rainyMode: isRainy,
      note: typeof c.nt === 'string' ? c.nt : '',
      warmupDone,
      setsDone,
      skippedEx,
      workoutComplete: Boolean(c.wc),
      snapshotApprox
    };
  }
  return {
    version: 1,
    updatedAt: payload.u || null,
    currentWeek: payload.cw || 1,
    startDate: payload.sd || getTodayKey(),
    days
  };
}

export async function fetchGistData(gistId) {
  const cleanId = (gistId || '').trim();
  if (!cleanId) throw new Error('請提供有效的 Gist ID');
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(cleanId)}`, {
    headers: { Accept: 'application/vnd.github+json' },
    cache: 'no-store'
  });
  if (!res.ok) {
    throw new Error(`無法讀取雲端資料 (HTTP ${res.status})，請確認 Gist ID 是否正確。`);
  }
  const gist = await res.json();
  const files = gist.files || {};
  const targetFile = files[GIST_FILENAME] || Object.values(files)[0];
  if (!targetFile || !targetFile.content) {
    throw new Error('Gist 中找不到進度檔案內容。');
  }
  const parsed = JSON.parse(targetFile.content);
  if (!parsed || typeof parsed !== 'object' || !parsed.days) {
    throw new Error('Gist 資料尚未初始化，請先從本人手機推送一次進度。');
  }
  return parsed;
}

export async function pushGistData(gistId, token, state) {
  const cleanId = (gistId || '').trim();
  const cleanToken = (token || '').trim();
  if (!cleanId || !cleanToken) {
    throw new Error('請先填寫 Gist ID 與個人 Gist Token。');
  }
  const updatedAt = state.updatedAt || new Date().toISOString();
  const payload = {
    version: 1,
    updatedAt,
    currentWeek: state.currentWeek,
    startDate: state.startDate,
    days: state.days
  };
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(cleanId)}`, {
    method: 'PATCH',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${cleanToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(payload, null, 2)
        }
      }
    })
  });
  if (!res.ok) {
    throw new Error(`推送雲端失敗 (HTTP ${res.status})，請確認 Token 具備 gist 權限且 Gist ID 正確。`);
  }
  return payload.updatedAt;
}

export function buildLineReport(state, dateKey = getTodayKey()) {
  const todayKey = getTodayKey();
  const isRetro = dateKey !== todayKey;
  const stats = computeStats(state);
  const rec = (state.days && state.days[dateKey]) || null;
  const comp = rec ? getDaySetCompletion(rec) : { done: 0, total: 0, pct: 0 };
  const weekNum =
    rec && Number(rec.week) >= 1 && Number(rec.week) <= 12
      ? Number(rec.week)
      : isRetro
        ? inferWeekForDateKey(dateKey, state.startDate, state.currentWeek)
        : state.currentWeek || 1;
  const dayWord = isRetro ? '當日' : '今日';
  const ankleText =
    !rec || rec.ankle === 'green'
      ? '綠燈無痛'
      : rec.ankle === 'yellow'
        ? '黃燈微緊 (已降階)'
        : '紅燈不適 (已保護停訓)';
  const weightLine =
    rec && typeof rec.weight === 'number'
      ? `${rec.weight.toFixed(1)} kg (較起始 83.0 kg ${(rec.weight - PROFILE.startWeightKg).toFixed(1)} kg)`
      : stats.latestWeight !== null
        ? `最近紀錄 ${stats.latestWeight.toFixed(1)} kg (${dayWord}未量)`
        : '尚未紀錄 (起始 83.0 kg)';
  const dietItems = [];
  if (rec && rec.dietCalOk) dietItems.push('熱量達標');
  if (rec && rec.dietProteinOk) dietItems.push('蛋白 130g+');
  if (rec && rec.dietNoSugar) dietItems.push('無含糖飲');
  const macroExtra =
    rec && ((rec.kcalLogged || 0) > 0 || (rec.proteinLogged || 0) > 0)
      ? ` (${rec.kcalLogged || 0} kcal / ${rec.proteinLogged || 0}g 蛋白)`
      : '';
  const dietLine = (dietItems.length > 0 ? dietItems.join('、') : '尚未勾選達標') + macroExtra;
  const waterLine = `${rec ? rec.waterMl || 0 : 0} / ${PROFILE.dailyTargets.waterGoalMl} ml`;
  const rainyTag = rec && rec.rainyMode ? ' [雨天室內備案]' : '';
  const trainLine =
    (rec && (rec.workoutComplete || comp.pct >= 80)
      ? `已完成 (${comp.pct}%)`
      : comp.done > 0
        ? `進行中 (${comp.done}/${comp.total} 組)`
        : '尚未完成') + rainyTag;

  const titlePrefix = isRetro ? '[腹肌計畫補打卡戰報]' : '[腹肌計畫每日戰報]';
  const lines = [
    `${titlePrefix} ${dateKey} (第 ${weekNum} 週)`,
    `${dayWord}訓練：${trainLine}`,
    `飲食紀律：${dietLine}`,
    `${dayWord}飲水：${waterLine}`,
    `腳踝狀態：${ankleText}`,
    `體重進度：${weightLine}`,
    `連續打卡：${stats.streak} 天 / 本週完成率 ${stats.weekRatePct}%`
  ];
  if (rec && rec.note && rec.note.trim()) {
    lines.push(`${dayWord}備註：${rec.note.trim()}`);
  }
  return lines.join('\n');
}
