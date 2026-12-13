(() => {
  const paths = {
    dumbbell: '<path d="M6 8v8M3 9v6M18 8v8M21 9v6M6 12h12"/>',
    spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    trash: '<path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13M10 11v5m4-5v5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 11h18M8 15h2M14 15h2"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
    edit: '<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14v6Z"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
    share: '<path d="M12 16V3m-4 4 4-4 4 4M5 12v8h14v-8"/>',
    filter: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
    level: '<path d="M4 20v-5h4v5M10 20V9h4v11M16 20V4h4v16"/>',
    goal: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    repeat: '<path d="M3 10V8a3 3 0 0 1 3-3h14m-4-4 4 4-4 4m5 5v2a3 3 0 0 1-3 3H4m4-4-4 4 4 4"/>',
    more: '<circle cx="12" cy="5.5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="18.5" r="1.6"/>',
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.dumbbell}</svg>`;
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const actionButton = (action, text, className = 'primary', extra = '') => `<button type="button" class="${className}" data-action="${action}" ${extra}>${text}</button>`;
  const dateKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const initialPlans = [
    { id: 'back', name: '背部训练日', part: '背部 · 肱二头肌', exercises: [{ name: '高位下拉', sets: 3, reps: 10, weight: 35 }, { name: '坐姿划船', sets: 3, reps: 12, weight: 30 }, { name: '哑铃弯举', sets: 3, reps: 12, weight: 8 }] },
    { id: 'push', name: '胸肩训练', part: '胸部 · 肩部', exercises: [{ name: '杠铃卧推', sets: 4, reps: 8, weight: 40 }, { name: '哑铃侧平举', sets: 3, reps: 12, weight: 5 }] },
    { id: 'legs', name: '下肢训练', part: '臀部 · 腿部', exercises: [{ name: '深蹲', sets: 3, reps: 8, weight: 40 }, { name: '罗马尼亚硬拉', sets: 3, reps: 10, weight: 35 }] },
    { id: 'core', name: '核心训练', part: '核心', exercises: [{ name: '卷腹', sets: 3, reps: 12, weight: 0 }, { name: '仰卧交替抬腿', sets: 3, reps: 10, weight: 0 }] },
  ];
  const root = document.querySelector('#root');
  const flow = window.jianlianSetFlow;
  const design = window.jianlianDesign;
  const data = window.jianlianData;
  const progression = window.jianlianProgression;
  const review = window.jianlianReview;
  const features = window.jianlianFeatures;
  const storageKey = 'jianlian-workout-v3';
  let stored = {};
  let storageIssue = false;
  let rawStored = '';
  try {
    rawStored = localStorage.getItem(storageKey) || localStorage.getItem('jianlian-workout-v2') || '{}';
    stored = data.migrate(JSON.parse(rawStored) || {});
  } catch {
    storageIssue = true;
    try { localStorage.setItem(`jianlian-unreadable-${Date.now()}`, rawStored); } catch { /* Keep the original key if recovery storage is unavailable. */ }
  }
  const aiPresets = [
    { label: '常见计划', text: '卧推四组，每组八次，60kg；哑铃飞鸟 3×12；平均休息90秒' },
    { label: '双递增', text: '平板卧推，起始60kg，做3组，每组8-10次，等全部轻松做到每组10次再增加2.5kg' },
    { label: '循环递进', text: '杠铃卧推，起始80kg，这次做5×7，第二次做5×5 +5kg，第三次做5×3 再+5kg，第四次做5×1 再+5kg，四个为一循环，下一循环回到起始重量，每组多做1次' },
  ];
  const tempPresets = [
    aiPresets[0],
    { label: '热身 + 正式组', text: '杠铃卧推 热身2组20kg，正式5组55kg，每组5次' },
    { label: '逐组递增 5×5', text: '平板卧推 5x5 起始60kg 每组递增2.5kg' },
  ];
  const presetsForEditor = () => ['temporary', 'start-temporary'].includes(editor?.target) ? tempPresets : aiPresets;
  function offsetDateKey(daysAgo) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return dateKey(d);
  }
  function createDemoSeed() {
    const seededPlans = initialPlans.map(plan => ({ ...plan, exercises: plan.exercises.map(exercise => data.identify(exercise)) }));
    const d5 = offsetDateKey(5), d4 = offsetDateKey(4), d2 = offsetDateKey(2), d1 = offsetDateKey(1);
    const seededHistory = [
      {
        id: 'demo-rec-1', planId: 'push', name: '胸肩训练', date: d5, mode: 'detail',
        loggedAt: `${d5}T19:30:00.000Z`, durationMs: 2520000,
        loadTargets: [{ actionId: 'bench-press', name: '杠铃卧推', sets: 4, weight: 37.5, reps: 8 }, { actionId: 'lateral-raise', name: '哑铃侧平举', sets: 3, weight: 5, reps: 12 }],
        exercises: [
          { actionId: 'bench-press', name: '杠铃卧推', rest: 90, rows: [0, 1, 2, 3].map(i => ({ weight: 37.5, reps: 8, rpe: 7, type: 'normal', note: '', setIndex: i })) },
          { actionId: 'lateral-raise', name: '哑铃侧平举', rest: 60, rows: [0, 1, 2].map(i => ({ weight: 5, reps: 12, rpe: 7.5, type: 'normal', note: '', setIndex: i })) },
        ],
        review: { condition: 'easy', advice: ['杠铃卧推 37.5 kg 已稳定达标，下次可尝试 40 kg。'] },
      },
      {
        id: 'demo-rec-2', planId: 'back', name: '背部训练日', date: d4, mode: 'detail',
        loggedAt: `${d4}T18:45:00.000Z`, durationMs: 2880000,
        loadTargets: [{ actionId: 'lat-pulldown', name: '高位下拉', sets: 3, weight: 35, reps: 10 }, { actionId: 'cable-row', name: '坐姿划船', sets: 3, weight: 30, reps: 12 }, { actionId: 'curl', name: '哑铃弯举', sets: 3, weight: 8, reps: 12 }],
        exercises: [
          { actionId: 'lat-pulldown', name: '高位下拉', rest: 90, rows: [0, 1, 2].map(i => ({ weight: 35, reps: 10, rpe: 7.5, type: 'normal', note: '', setIndex: i })) },
          { actionId: 'cable-row', name: '坐姿划船', rest: 90, rows: [0, 1, 2].map(i => ({ weight: 30, reps: 12, rpe: 8, type: 'normal', note: '', setIndex: i })) },
          { actionId: 'curl', name: '哑铃弯举', rest: 60, rows: [0, 1, 2].map(i => ({ weight: 8, reps: 12, rpe: 8, type: 'normal', note: '', setIndex: i })) },
        ],
        review: { condition: 'normal', advice: ['背部与二头肌训练量稳定完成，下次维持当前重量并关注顶峰收缩。'] },
      },
      {
        id: 'demo-rec-3', planId: 'legs', name: '下肢训练', date: d2, mode: 'detail',
        loggedAt: `${d2}T19:15:00.000Z`, durationMs: 2640000,
        loadTargets: [{ actionId: 'squat', name: '深蹲', sets: 3, weight: 40, reps: 8 }, { actionId: 'rdl', name: '罗马尼亚硬拉', sets: 3, weight: 35, reps: 10 }],
        exercises: [
          { actionId: 'squat', name: '深蹲', rest: 120, rows: [0, 1, 2].map(i => ({ weight: 40, reps: 8, rpe: 8, type: 'normal', note: '', setIndex: i })) },
          { actionId: 'rdl', name: '罗马尼亚硬拉', rest: 90, rows: [0, 1, 2].map(i => ({ weight: 35, reps: 10, rpe: 7.5, type: 'normal', note: '', setIndex: i })) },
        ],
        review: { condition: 'normal', advice: ['深蹲与硬拉节奏稳定，下次维持重量巩固深度与核心收紧。'] },
      },
      {
        id: 'demo-rec-4', planId: 'push', name: '胸肩训练', date: d1, mode: 'detail',
        loggedAt: `${d1}T19:20:00.000Z`, durationMs: 2460000,
        loadTargets: [{ actionId: 'bench-press', name: '杠铃卧推', sets: 4, weight: 40, reps: 8 }, { actionId: 'lateral-raise', name: '哑铃侧平举', sets: 3, weight: 5, reps: 12 }],
        exercises: [
          { actionId: 'bench-press', name: '杠铃卧推', rest: 90, rows: [0, 1, 2, 3].map(i => ({ weight: 40, reps: 8, rpe: 7, type: 'normal', note: '', setIndex: i })) },
          { actionId: 'lateral-raise', name: '哑铃侧平举', rest: 60, rows: [0, 1, 2].map(i => ({ weight: 5, reps: 12, rpe: 7, type: 'normal', note: '', setIndex: i })) },
        ],
        review: { condition: 'easy', advice: ['本次杠铃卧推 40 kg 全部轻松达标。下次再次完成并反馈轻松即可触发 +2.5 kg 进阶建议。'] },
      },
    ];
    const seededStrength = [
      { id: 'demo-str-1', actionId: 'bench-press', name: '杠铃卧推', date: d5, savedAt: `${d5}T20:00:00.000Z`, weight: 37.5, reps: 8, estimate: 48 },
      { id: 'demo-str-2', actionId: 'bench-press', name: '杠铃卧推', date: d1, savedAt: `${d1}T20:00:00.000Z`, weight: 40, reps: 8, estimate: 51 },
    ];
    return { plans: seededPlans, history: seededHistory, strengthEntries: seededStrength };
  }
  const hasSavedStorage = Boolean(localStorage.getItem(storageKey) || localStorage.getItem('jianlian-workout-v2'));
  const demoSeed = hasSavedStorage ? null : createDemoSeed();
  let plans = demoSeed ? demoSeed.plans : (Array.isArray(stored.plans) ? stored.plans : initialPlans.map(plan => ({ ...plan, exercises: plan.exercises.map(exercise => data.identify(exercise)) })));
  let history = demoSeed ? demoSeed.history : (Array.isArray(stored.history) ? stored.history : []);
  let activeWorkout = stored.activeWorkout || null;
  const deviceWorkout = window.JianlianDevice;
  let deviceRevision = 0;
  if (deviceWorkout) {
    const snapshot = JSON.parse(deviceWorkout.snapshot());
    deviceRevision = snapshot.revision;
    if (deviceRevision > 0) activeWorkout = snapshot.workout;
  }
  let customActions = stored.customActions || [];
  let favorites = stored.favorites || [];
  let strengthEntries = demoSeed ? demoSeed.strengthEntries : (Array.isArray(stored.strengthEntries) ? stored.strengthEntries : []);
  let bodyEntries = stored.bodyEntries || [];
  let settings = { restAlert: true, ...stored.settings };
  let libraryState = { target: 'browse' };
  let insightState = { period: 'week', actionId: '' };
  let restTimer = activeWorkout?.restTimer || null;
  let restInterval;
  let page = new URLSearchParams(location.search).get('screen') || 'train';
  if (!['train', 'discover', 'profile'].includes(page)) page = 'train';
  let modal = null;
  let session = null;
  let editor = null;
  const discoverState = { target: 'browse', query: '', muscle: '', equipment: '', favorite: false, demos: false };
  let timer;
  let toastTimer;
  let focusBeforeModal;
  let confirmation = null;
  let generation = 0;
  let modalRevision = 0;
  let trainingScroll = 0;
  let nudgeKey = null;
  const calendar = { date: dateKey(), day: dateKey(), view: 'day' };
  let calendarOriginScroll = 0;
  let calendarDayScroll = 0;
  document.body.className = 'app-body';
  document.addEventListener('keydown', event => { if (event.key === 'Tab') document.body.classList.add('kb'); });
  document.addEventListener('pointerdown', () => document.body.classList.remove('kb'), true);
  if (activeWorkout && !Number.isFinite(activeWorkout.startedAt)) activeWorkout.startedAt = Date.now();
  // Workouts saved before the manual clock ran continuously from startedAt.
  if (activeWorkout && !activeWorkout.clock) activeWorkout.clock = { accumulatedMs: 0, runningSince: activeWorkout.startedAt };
  activeWorkout?.exercises.forEach(exercise => { exercise.rest ??= exercise.rows.find(row => row.rest != null)?.rest ?? null; });

  let persistedPlans;
  try { persistedPlans = JSON.stringify(JSON.parse(localStorage.getItem(storageKey) || '{}').plans); }
  catch { /* The existing recovery flow handles unreadable storage. */ }
  function persist(changes = {}) {
    try {
      const latestPlans = JSON.parse(localStorage.getItem(storageKey) || '{}').plans;
      if (JSON.stringify(latestPlans) !== persistedPlans && [...plans, ...(latestPlans || [])].some(plan => plan.exercises?.some(exercise => exercise.progression))) {
        toast('训练周期已在其他窗口更新，请刷新后继续');
        return false;
      }
      if (deviceWorkout) {
        const workout = Object.hasOwn(changes, 'activeWorkout') ? changes.activeWorkout : activeWorkout;
        const revision = deviceWorkout.replace(deviceRevision, JSON.stringify(workout));
        if (revision < 0) {
          syncDeviceWorkout();
          toast('训练已在通知中更新，请核对当前组');
          return false;
        }
        deviceRevision = revision;
      }
      localStorage.setItem(storageKey, JSON.stringify({ ...stored, schemaVersion: 3, plans, history, activeWorkout, customActions, favorites, bodyEntries, strengthEntries, settings, ...changes }));
      persistedPlans = JSON.stringify(changes.plans || plans);
      return true;
    } catch { toast('保存失败，浏览器存储空间不可用，请先导出备份'); return false; }
  }

  const context = () => ({ plans, history, activeWorkout, customActions, favorites, bodyEntries, strengthEntries, settings, nudgeKey, actionButton, icon, escapeHTML, dateKey, calendar, assistanceControls });
  function syncDeviceWorkout() {
    if (!deviceWorkout) return;
    const liveStatus = document.querySelector('#live-status');
    if (liveStatus && deviceWorkout.liveStatus) liveStatus.textContent = deviceWorkout.liveStatus();
    const snapshot = JSON.parse(deviceWorkout.snapshot());
    if (snapshot.revision === deviceRevision) return;
    deviceRevision = snapshot.revision;
    const wasLive = session && session === activeWorkout;
    activeWorkout = snapshot.workout;
    if (wasLive) session = activeWorkout;
    clearInterval(restInterval);
    restTimer = activeWorkout?.restTimer || null;
    if (restTimer) restInterval = setInterval(updateRest, 250);
    if (!activeWorkout && wasLive) closeModal();
    render();
  }
  window.addEventListener('jianlian-device-update', syncDeviceWorkout);
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', event => {
    if (event.matches) {
      document.querySelectorAll('.confetti').forEach(piece => piece.remove());
      document.getAnimations().forEach(animation => animation.cancel());
    }
  });

  function render(animate = false) {
    clearInterval(timer);
    const navPage = page === 'calendar' ? 'profile' : page;
    const content = page === 'calendar' ? window.jianlianCalendar.render(context())
      : page === 'discover' ? design.renderDiscover(context(), discoverState)
      : page === 'profile' ? design.renderProfile(context()) : design.renderTraining(context());
    root.innerHTML = `<div class="app"><main class="screen${activeWorkout ? ' has-workout' : ''}" id="screen">${content}</main>
      ${activeWorkout ? design.renderWorkoutBar({ workout: activeWorkout, ...context() }) : ''}
      <nav class="bottom-nav glass" aria-label="主导航"><span class="nav-selection" style="--tab:${['train', 'discover', 'profile'].indexOf(navPage)}" aria-hidden="true"></span>${[['train', 'dumbbell', '开始训练'], ['discover', 'grid', '发现'], ['profile', 'person', '个人中心']].map(([key, symbol, title]) => `<button class="nav-button${navPage === key ? ' active' : ''}" data-nav="${key}" ${navPage === key ? 'aria-current="page"' : ''}>${icon(symbol)}<span>${title}</span></button>`).join('')}</nav>
      <div id="modal-root"></div></div>`;
    if (modal) renderModal();
    features.drawCharts(root);
    if (activeWorkout) {
      updateRest();
      updateElapsed();
      timer = setInterval(updateElapsed, 1000);
    }
    if (animate && !reducedMotion()) document.querySelector('.screen').animate([{ opacity: .4, transform: 'translateY(7px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 230, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  function updateElapsed() {
    if (!activeWorkout) return;
    const value = flow.formatDuration(flow.elapsedMs(activeWorkout));
    root.querySelectorAll('[data-workout-elapsed]').forEach(element => { if (element.textContent !== value) element.textContent = value; });
  }

  const defaultRest = 90;
  const { maxRest } = data;
  const restStep = 15;
  let reminderAudio;

  function prepareReminderSound() {
    if (!settings.restAlert || !window.AudioContext) return;
    try {
      reminderAudio ||= new AudioContext();
      if (reminderAudio.state !== 'running') reminderAudio.resume().catch(() => {});
    } catch { /* Sound is optional on browsers without audio permission. */ }
  }

  function playReminder() {
    navigator.vibrate?.([100, 50, 100]);
    if (reminderAudio?.state !== 'running') return;
    const oscillator = reminderAudio.createOscillator();
    const gain = reminderAudio.createGain();
    const now = reminderAudio.currentTime;
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(.09, now);
    gain.gain.exponentialRampToValueAtTime(.001, now + .22);
    oscillator.connect(gain).connect(reminderAudio.destination);
    oscillator.start(now);
    oscillator.stop(now + .22);
  }

  function startRest(seconds, index, set) {
    stopRest();
    if (!Number.isInteger(seconds) || seconds <= 0 || seconds > maxRest || !activeWorkout) return;
    prepareReminderSound();
    restTimer = { remaining: seconds, end: Date.now() + seconds * 1000, paused: false, index, set };
    activeWorkout.restTimer = restTimer;
    restInterval = setInterval(updateRest, 250);
  }

  function updateRest() {
    if (!restTimer) return;
    restTimer.remaining = Math.ceil(restMilliseconds(Date.now()) / 1000);
    const remaining = `${Math.floor(restTimer.remaining / 60)}:${String(restTimer.remaining % 60).padStart(2, '0')}`;
    root.querySelectorAll('[data-rest-countdown]').forEach(time => { if (time.textContent !== remaining) time.textContent = remaining; });
    if (restTimer.remaining === 0) {
      stopRest();
      refreshWorkoutBar();
      persist();
      if (settings.restAlert) playReminder();
      toast('休息结束，可以开始下一组');
    }
  }

  function restMilliseconds(now) {
    return restTimer.paused ? restTimer.remaining * 1000 : Math.max(0, restTimer.end - now);
  }

  function adjustRest(seconds) {
    if (!restTimer) return;
    const now = Date.now();
    const remaining = restMilliseconds(now);
    if (remaining > 0) {
      restTimer.end = now + Math.max(0, Math.min(maxRest * 1000, remaining + seconds * 1000));
      restTimer.paused = false;
    }
    updateRest();
    if (restTimer) persist();
  }

  function stopRest() {
    clearInterval(restInterval);
    restTimer = null;
    if (activeWorkout) delete activeWorkout.restTimer;
    const bar = root.querySelector('[data-rest-bar]');
    if (bar) bar.hidden = true;
  }

  function returnToCalendarDay() {
    openModal('calendar-day');
    root.querySelector('.calendar-day-list').scrollTop = calendarDayScroll;
  }

  function returnToTraining() {
    openModal('training');
    root.querySelector('.workout-sheet .sheet-content').scrollTop = trainingScroll;
  }

  function renderRestBar() {
    const running = restTimer && session === activeWorkout;
    return `<aside class="rest-countdown" aria-label="组间休息" data-rest-bar ${running ? '' : 'hidden'}>
      <div class="rest-readout"><small>组间休息</small><strong data-rest-countdown></strong></div>
      <div class="rest-stepper" role="group" aria-label="调整本次倒计时">
        ${actionButton('reduce-rest', `−${restStep} 秒`, 'rest-action', `aria-label="减少 ${restStep} 秒"`)}
        ${actionButton('extend-rest', `+${restStep} 秒`, 'rest-action', `aria-label="增加 ${restStep} 秒"`)}
      </div>
      ${actionButton('skip-rest', '跳过', 'rest-action rest-skip', 'aria-label="跳过本次休息"')}
    </aside>`;
  }

  function renderSettings() {
    const actions = [...data.library, ...customActions].filter(ex => !['自重','弹力带'].includes(ex.equipment));
    const selected = actions.find(ex => ex.id === modal.stepActionId) || data.action('杠铃卧推');
    const defaultStep = review.weightStep(selected.id);
    const savedStep = settings.weightSteps?.[selected.id];
    const options = [
      ['restAlert', 'clock', '休息倒计时提醒', '计时结束时播放声音，设备支持时震动'],
    ];
    const currentStep = Number.isFinite(savedStep) ? savedStep : defaultStep;
    return `<section class="settings-group">${options.map(([key, symbol, title, description]) => actionButton('toggle-setting',
      `<span class="settings-icon">${icon(symbol)}</span><span class="settings-meta"><strong>${title}</strong><small>${description}</small></span><span class="toggle${settings[key] ? ' on' : ''}" aria-hidden="true"></span>`,
      'settings-row settings-control', `data-key="${key}" role="switch" aria-checked="${Boolean(settings[key])}" aria-label="${title}"`)).join('')}</section>
      ${deviceWorkout?.liveStatus ? `<section class="insight-card"><h3>训练实时通知</h3><p class="helper" id="live-status">${escapeHTML(deviceWorkout.liveStatus())}</p>${actionButton('live-settings','系统通知设置','secondary')}</section>` : ''}
      <section class="insight-card"><h3>最小调重档位</h3><p class="helper" style="margin-top:0">选择动作后点按常用档位即自动保存（杠铃按两侧合计）。</p><label class="field" for="step-action" style="margin-top:10px">动作</label><select id="step-action" class="input">${actions.map(ex => `<option value="${escapeHTML(ex.id)}" ${ex.id === selected.id ? 'selected' : ''}>${escapeHTML(ex.name)}</option>`).join('')}</select>
      <div class="quick-chips" role="group" aria-label="常用调重档位">${[1.25, 2.5, 5].map(val => actionButton('quick-weight-step', `${val} kg`, `quick-chip${currentStep === val ? ' selected' : ''}`, `data-step="${val}" aria-pressed="${currentStep === val}"`)).join('')}</div>
      <label class="field" for="weight-step">或自定义档位（kg）</label><input class="input" id="weight-step" type="number" min="0.01" max="100" step="0.01" inputmode="decimal" value="${Number.isFinite(savedStep) ? savedStep : ''}" placeholder="${defaultStep ? '默认 ' + defaultStep + ' kg' : '输入数值后自动保存'}"></section>`;
  }

  function workoutSaveLabel() {
    if (session.editRecord) return '保存修改';
    if (session.backfill) return '保存训练记录';
    const count = session.exercises.reduce((sum, exercise) => sum + exercise.rows.filter(row => row.done).length, 0);
    return count ? `完成训练 · ${count} 组` : '完成训练';
  }

  function refreshWorkout() {
    const sheet = root.querySelector('.workout-sheet');
    if (!sheet) return;
    const template = document.createElement('template');
    template.innerHTML = flow.renderWorkout(session, context());
    for (const selector of ['.wr-stats', '.wr-card-title small', '.trial-hint', '.wr-exercise-feeling', '.wr-set']) {
      const next = template.content.querySelectorAll(selector);
      sheet.querySelectorAll(selector).forEach((element, index) => {
        if (element.outerHTML === next[index]?.outerHTML) return;
        if (selector === '.wr-set') {
          // Keep the numeric fields and keyboard focus in place.
          const row = element.querySelector('.wr-tr');
          const updated = next[index].querySelector('.wr-tr');
          row.className = updated.className;
          const check = row.querySelector('.wr-check');
          const nextCheck = updated.querySelector('.wr-check');
          if (check && nextCheck) {
            check.className = nextCheck.className;
            check.setAttribute('aria-pressed', nextCheck.getAttribute('aria-pressed'));
            check.setAttribute('aria-label', nextCheck.getAttribute('aria-label'));
          }
          element.querySelector('.row-meta-bar').replaceWith(next[index].querySelector('.row-meta-bar'));
        } else element.replaceWith(next[index]);
      });
    }
    sheet.querySelector('[data-action="finish"]').textContent = workoutSaveLabel();
    sheet.querySelector('[data-rest-bar]').hidden = !(restTimer && session === activeWorkout);
    updateElapsed();
    updateRest();
  }

  function refreshDiscover() {
    const results = root.querySelector('#discover-items');
    if (results) results.innerHTML = features.libraryResults(context(), discoverState);
  }

  function openLibrary(target, replaceIndex = null) {
    libraryState = { query: '', muscle: '', equipment: '', favorite: false, showAll: false, target, replaceIndex };
    if (target === 'draft') libraryState.draftScroll = root.querySelector('.plan-editor-sheet .sheet-content').scrollTop;
    openModal('action-picker');
  }

  function pickerContext() {
    const currentWorkout = ['session', 'replace'].includes(libraryState.target) ? session : activeWorkout;
    const pending = ['session', 'replace'].includes(libraryState.target) ? currentWorkout?.exercises || [] : [];
    const availableActions = rememberCustomActions(pending.filter(item => item.actionId && item.name.trim()));
    const usedPlans = plans.filter(plan => plan.updatedAt || !initialPlans.some(example => example.id === plan.id));
    const current = currentWorkout ? [{ ...currentWorkout, exercises: [...currentWorkout.exercises].reverse(), loggedAt: currentWorkout.startedAt ? new Date(currentWorkout.startedAt).toISOString() : '' }] : [];
    const recentIds = data.key(libraryState.query) ? [] : data.recentActionIds([...current, ...[...history].reverse(), ...usedPlans], dateKey());
    return { ...context(), customActions: availableActions, recentIds };
  }

  function updatePicker(query) {
    libraryState.query = query;
    const { body, custom, status } = features.pickerResults(pickerContext(), libraryState);
    const results = root.querySelector('#picker-results');
    results.innerHTML = body;
    results.scrollTop = 0;
    root.querySelector('#picker-status').textContent = status;
    const create = root.querySelector('#picker-custom');
    create.innerHTML = custom;
    create.hidden = !custom;
    root.querySelector('.picker-clear').hidden = !query;
  }

  function chooseAction(item) {
    const attributes = { actionId: item.id, name: item.name };
    if (libraryState.target === 'draft') {
      const previous = flow.latestSets(item.id, history, dateKey()).slice(0, 20);
      editor.draft.exercises.push(toDraftExercise(previous.length ? { ...attributes, sets: previous.length, setsList: previous } : { ...attributes, sets: 3, reps: 10 }));
      openModal('create');
      revealAddedAction('.draft');
    } else if (libraryState.target === 'replace') {
      const idx = libraryState.replaceIndex;
      const existing = session?.exercises[idx];
      if (!existing) { returnToTraining(); return; }
      const today = session.date || dateKey();
      const previous = flow.latestSets(item.id, history, today).slice(0, 20);
      const count = Math.max(1, existing.rows.length);
      const [prepared] = flow.prepareExercises({ exercises: [{ ...attributes, sets: count }] }, history, today);
      prepared.rest = existing.rest ?? prepared.rest;
      prepared.rows = Array.from({ length: count }, (_, i) => {
        const prev = previous[i];
        return { ...data.normalizeRow({ weight: prev?.weight ?? null, reps: prev?.reps ?? existing.rows[i]?.reps ?? 10 }), source: prev ? 'history' : 'plan', previous: prev ? { weight: prev.weight, reps: prev.reps } : null, done: Boolean(session.editingHistory) };
      });
      const nextExercises = session.exercises.map((ex, position) => position === idx ? prepared : ex);
      const nextSession = { ...session, exercises: nextExercises };
      if (session === activeWorkout) {
        const nextActions = rememberCustomActions([attributes]);
        if (!persist({ activeWorkout: nextSession, customActions: nextActions })) return;
        customActions = nextActions;
      }
      Object.assign(session, nextSession);
      returnToTraining();
      toast(`已替换为「${item.name}」`);
    } else if (libraryState.target === 'session') {
      const today = session.date || dateKey();
      const previous = flow.latestSets(item.id, history, today).slice(0, 20);
      const [prepared] = flow.prepareExercises({ exercises: [{ ...attributes, sets: previous.length || 1 }] }, history, today);
      if (previous.length) prepared.rows = previous.map(spec => ({ ...data.normalizeRow({ weight: spec.weight, reps: spec.reps }), source: 'history', previous: { weight: spec.weight, reps: spec.reps }, done: Boolean(session.editingHistory) }));
      else if (session.editingHistory) prepared.rows[0].done = true;
      const nextSession = { ...session, exercises: [...session.exercises, prepared], cursor: { index: session.exercises.length, set: 0 } };
      autoStartTempClock(nextSession);
      if (session === activeWorkout) {
        const nextActions = rememberCustomActions([attributes]);
        if (!persist({ activeWorkout: nextSession, customActions: nextActions })) return;
        customActions = nextActions;
      }
      Object.assign(session, nextSession);
      openModal('training');
      revealAddedAction('.wr-card');
    } else openModal('action-detail', { item });
  }

  function rememberCustomActions(exercises) {
    const nextActions = [...customActions];
    for (const exercise of exercises) {
      if (exercise.actionId.startsWith('custom:') && !nextActions.some(item => item.id === exercise.actionId)) {
        nextActions.push(data.customAction(exercise.name, exercise.actionId));
      }
    }
    return nextActions;
  }

  function revealAddedAction(selector) {
    const added = [...root.querySelectorAll(selector)].at(-1);
    added.setAttribute('tabindex', '-1');
    added.focus({ preventScroll: true });
    added.scrollIntoView({ block: 'start' });
  }

  function fitSheetViewport() {
    const sheet = root.querySelector('.action-picker-sheet, .plan-editor-sheet, .workout-sheet');
    const viewport = window.visualViewport;
    if (!sheet || !viewport) return;
    const top = viewport.scale === 1 ? Math.max(0, viewport.offsetTop) : 0;
    const bottom = viewport.scale === 1 ? Math.max(0, window.innerHeight - viewport.height - top) : 0;
    sheet.parentElement.style.setProperty('--sheet-viewport-top', `${top}px`);
    sheet.parentElement.style.setProperty('--sheet-viewport-bottom', `${bottom}px`);
    sheet.classList.toggle('compact-sheet', viewport.height < 480);
  }
  window.visualViewport?.addEventListener('resize', fitSheetViewport);
  window.visualViewport?.addEventListener('scroll', fitSheetViewport);

  function leaveLibrary() {
    if (libraryState.target === 'draft') {
      openModal('create');
      root.querySelector('.plan-editor-sheet .sheet-content').scrollTop = libraryState.draftScroll;
      root.querySelector('[data-action="add-draft"]').focus({ preventScroll: true });
    } else if (['session', 'replace'].includes(libraryState.target)) {
      returnToTraining();
      root.querySelector('[data-action="add-exercise"]').focus({ preventScroll: true });
    } else closeModal();
  }

  function toast(message) {
    document.querySelector('.toast')?.remove();
    clearTimeout(toastTimer);
    const element = document.createElement('div');
    element.className = 'toast glass';
    element.role = 'status';
    element.textContent = message;
    document.body.append(element);
    toastTimer = setTimeout(() => element.remove(), 2800);
  }

  function openModal(type, data = {}) {
    if (!modal) focusBeforeModal = document.activeElement;
    modal = { type, ...data };
    document.body.classList.add('modal-open');
    renderModal(true);
  }

  function closeModal() {
    const target = document.querySelector('#modal-root');
    const revision = ++modalRevision;
    modal = null;
    document.body.classList.remove('modal-open');
    document.querySelector('.screen')?.removeAttribute('inert');
    document.querySelector('.bottom-nav')?.removeAttribute('inert');
    const finish = () => {
      if (revision !== modalRevision) return;
      target.replaceChildren();
      if (focusBeforeModal?.isConnected) focusBeforeModal.focus({ preventScroll: true });
    };
    const sheet = target.querySelector('.sheet');
    if (sheet && !reducedMotion()) {
      target.style.pointerEvents = 'none';
      sheet.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(32px)', opacity: 0 }], { duration: 160, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' }).finished.then(finish).catch(finish);
    } else finish();
  }

  function confirmAction(title, message, label, onConfirm, destructive = false, cancelLabel = '取消') {
    if (confirmation) return;
    const previousFocus = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.className = 'system-alert';
    dialog.setAttribute('aria-labelledby', 'alert-title');
    dialog.innerHTML = `<h2 id="alert-title">${escapeHTML(title)}</h2><p>${escapeHTML(message)}</p><div class="alert-actions"><button data-answer="cancel" autofocus>${escapeHTML(cancelLabel)}</button><button data-answer="confirm" class="${destructive ? 'danger-text' : ''}">${escapeHTML(label)}</button></div>`;
    confirmation = dialog;
    const dismiss = () => { dialog.close(); dialog.remove(); confirmation = null; if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true }); };
    dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
    dialog.addEventListener('click', event => {
      const answer = event.target.closest('[data-answer]')?.dataset.answer;
      if (!answer) return;
      dismiss();
      if (answer === 'confirm') onConfirm();
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  function editorSnapshot() { return JSON.stringify({ prompt: editor.prompt, draft: editor.draft }); }

  const planDraftKey = 'jianlian-plan-draft-v1';
  function rememberPlanDraft() {
    if (editor?.target !== 'plan') return;
    try {
      if (editorSnapshot() === editor.initial && !editor.generated) sessionStorage.removeItem(planDraftKey);
      else sessionStorage.setItem(planDraftKey, JSON.stringify({ ...editor, busy: false }));
    } catch { /* The open editor remains usable if tab storage is blocked. */ }
  }

  function clearPlanDraft() {
    try { sessionStorage.removeItem(planDraftKey); } catch { /* Tab storage is optional. */ }
  }

  function readPlanDraft() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(planDraftKey));
      if (saved?.target === 'plan' && Array.isArray(saved.draft?.exercises)) return saved;
    } catch { /* An unreadable draft does not prevent opening a plan. */ }
    return null;
  }

  function toDraftExercise(exercise) {
    const count = Math.min(20, Math.max(1, exercise.sets || exercise.setsList?.length || 1));
    return { ...exerciseIdentity(exercise),
      ...(exercise.progression ? { progression: structuredClone(exercise.progression) } : {}),
      ...(data.assisted(exercise) ? { bodyWeight: exercise.bodyWeight ?? recentBodyWeight() } : {}),
      rest: exercise.rest ?? null, rows: planRowSpec({ ...exercise, sets: count }) };
  }

  function recentBodyWeight() {
    return bodyEntries.filter(e => e.weight > 0 && e.date <= dateKey()).sort((a,b) => b.date.localeCompare(a.date)).at(0)?.weight ?? null;
  }

  function assistanceControls(ex, index, scope) {
    const dip = ['dip-chest','fedb:Dips_-_Triceps_Version','assisted-dip','assisted-dip-chest','assisted-dip-triceps'].includes(ex.actionId) || ex.name === '双杠臂屈伸';
    const pullup = ['pullup','assisted-pullup'].includes(ex.actionId);
    if (!dip && !pullup) return '';
    const assisted = data.assisted(ex);
    const attributes = `data-load-scope="${scope}" data-index="${index}"`;
    const options = dip ? [['assisted-dip','辅助机 · 选择训练目标'],['assisted-dip-chest','辅助机 · 下胸'],['assisted-dip-triceps','辅助机 · 肱三头肌'],['dip-chest','自重 / 负重 · 下胸'],['fedb:Dips_-_Triceps_Version','自重 / 负重 · 肱三头肌']]
      : [['pullup','自重 / 负重'],['assisted-pullup','辅助机']];
    return `<label class="field">训练方式${dip ? '与目标' : ''}<select class="input" data-load-variant ${attributes}>${data.isPendingAction(ex.actionId) ? '<option selected disabled>请选择</option>' : ''}${options.map(([id,label]) => `<option value="${id}" ${id === ex.actionId ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
      ${assisted ? `<p class="helper">填器械上的辅助档位。插片越重，动作越轻松。</p><label class="field">本次体重（kg）<input class="input" data-load-body ${attributes} type="number" inputmode="decimal" min="0.1" max="500" step="any" placeholder="选填，用于估算负荷" value="${ex.bodyWeight ?? ''}"></label>` : ''}`;
  }

  function exerciseIdentity({ actionId, name, candidateIds, bodyWeight }) {
    if (!actionId) return data.matchPlanAction(name.trim(), customActions);
    const identity = data.identify({ actionId, name: name.trim() }, customActions);
    if (data.assisted(identity)) identity.bodyWeight = bodyWeight ?? null;
    if (data.isPendingAction(identity.actionId)) identity.candidateIds = candidateIds || [];
    return identity;
  }

  function resolutionOptions() {
    const { exercise, query } = modal;
    const all = [...data.library, ...customActions];
    const candidates = query.trim() ? data.searchActions(all, query)
      : all.filter(item => exercise.candidateIds?.includes(item.id));
    return candidates.map(item => actionButton('resolve-to-action', `<strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(item.equipment || '自定义')}</small>`, 'resolve-option', `data-id="${escapeHTML(item.id)}"`)).join('')
      || '<p class="helper">搜索动作库，或按原名保存。</p>';
  }

  function returnFromResolution(record = modal.origin.record) {
    const { origin, index, scrollTop } = modal;
    openModal(origin.type, { ...origin, record });
    const sheet = root.querySelector('.sheet');
    const scroller = origin.type === 'create' ? sheet.querySelector('.sheet-content') : sheet;
    scroller.scrollTop = scrollTop;
    (sheet.querySelector(`[data-action="resolve-exercise"][data-index="${index}"]`) || sheet).focus({ preventScroll: true });
  }

  function resolveExercise(item) {
    const { origin, index, exercise, updatePlan } = modal;
    const apply = ({ candidateIds, ...entry }) => ({ ...entry, name: item.name, actionId: item.id });
    if (origin.type === 'create') {
      editor.draft.exercises[index] = apply(editor.draft.exercises[index]);
      returnFromResolution();
      return;
    }
    const record = { ...origin.record, exercises: origin.record.exercises.map((entry, position) => position === index ? apply(entry) : entry) };
    const nextHistory = history.map(entry => entry.id === record.id ? record : entry);
    const nextPlans = updatePlan ? plans.map(plan => plan.id === record.planId
      ? { ...plan, exercises: plan.exercises.map(entry => entry.actionId === exercise.actionId ? apply(entry) : entry) } : plan) : plans;
    delete record.actionsVerified;
    rebuildReview(record, nextPlans);
    const nextActions = rememberCustomActions([{ name: item.name, actionId: item.id }]);
    if (!persist({ history: nextHistory, plans: nextPlans, customActions: nextActions })) return;
    history = nextHistory;
    plans = nextPlans;
    customActions = nextActions;
    returnFromResolution(record);
    toast(updatePlan ? '已归档本次成绩并更新计划' : '已归档本次成绩');
  }

  function createEditor(exercises, name = '', id = null, target = 'plan') {
    const saved = target === 'plan' ? readPlanDraft() : null;
    if (saved) {
      if (!exercises || id && saved.draft.id === id) {
        editor = saved;
        if (editor.method === 'voice') editor.method = 'ai';
        openModal('create');
        toast('已恢复上次的计划草稿');
      } else {
        confirmAction('放弃上次的计划草稿？', '继续会打开当前计划，之前未保存的草稿将清除。', '放弃草稿', () => {
          clearPlanDraft();
          createEditor(exercises, name, id, target);
        }, true, '保留草稿');
      }
      return;
    }
    editor = { method: 'manual', prompt: '', generated: false, busy: false, target,
      draft: { id, name, exercises: (exercises || []).map(toDraftExercise) } };
    editor.initial = editorSnapshot();
    openModal('create');
  }

  function requestDismiss() {
    if (modal?.type === 'resolve-action') {
      returnFromResolution();
    } else if (modal?.type === 'action-detail') {
      if (libraryState.target === 'browse') { closeModal(); refreshDiscover(); }
      else if (libraryState.target === 'workout-detail') { returnToTraining(); }
      else {
        openModal('action-picker');
        const results = root.querySelector('#picker-results');
        results.scrollTop = libraryState.resultScroll || 0;
        const trigger = [...results.querySelectorAll('.picker-detail')].find(button => button.dataset.id === libraryState.detailId);
        trigger?.focus({ preventScroll: true });
      }
    } else if (['action-picker', 'library'].includes(modal?.type)) {
      leaveLibrary();
    } else if (['progression-rule', 'draft-action-history'].includes(modal?.type)) {
      returnToPlanEditor(modal.type === 'draft-action-history' ? 'draft-action-history' : 'open-progression');
    } else if (modal?.type === 'create') {
      const leave = () => {
        generation++;
        const target = editor.target;
        editor = null;
        if (target === 'temporary') returnToTraining();
        else { if (target === 'plan') clearPlanDraft(); closeModal(); }
      };
      if (editorSnapshot() === editor.initial && !editor.generated) leave();
      else confirmAction('放弃本次计划编辑？', '已填写的内容将丢失', '放弃', leave, true, '继续编辑');
    } else if (modal?.type === 'edit-exercise') {
      returnToTraining();
    } else if (modal?.type === 'training') {
      if (session === activeWorkout) pauseTraining();
      else confirmAction('放弃本次记录编辑？', '尚未保存的修改将丢失', '放弃', () => {
        const record = history.find(item => item.id === session.recordId);
        const backToCompletion = session.fromCompletion;
        session = null;
        if (record) openModal(backToCompletion ? 'complete' : 'record', { record, temporary: !record.planId });
        else returnToCalendarDay();
      }, true, '继续编辑');
    } else if (modal?.type === 'calendar-quick') {
      openModal('record', { record: modal.record });
    } else if (['record', 'calendar-add'].includes(modal?.type)) {
      returnToCalendarDay();
    } else if (modal?.type === 'backup-preview') openModal('data-settings');
    else closeModal();
  }

  function renderModal(animate = false) {
    ++modalRevision;
    if (modal.type !== 'training') nudgeKey = null;
    const target = root.querySelector('#modal-root');
    const scroller = target.querySelector('.workout-sheet .sheet-content, .plan-editor-sheet .sheet-content') || target.querySelector('.sheet');
    const scrollTop = animate ? 0 : scroller?.scrollTop || 0;
    target.style.pointerEvents = '';
    const content = modalContent();
    const live = session && modal.type === 'training';
    const planEditing = modal.type === 'create';
    const ruleEditing = modal.type === 'progression-rule';
    const editing = planEditing;
    const child = modal.type === 'edit-exercise';
    const picker = modal.type === 'action-picker';
    const backLabel = modal.type === 'action-detail'
      ? (libraryState.target === 'browse' ? '‹ 返回' : libraryState.target === 'workout-detail' ? '‹ 返回训练' : '‹ 返回')
      : ['record', 'resolve-action', 'calendar-add', 'calendar-quick', 'backup-preview', 'draft-action-history'].includes(modal.type) || picker || ruleEditing || (live && session !== activeWorkout) ? '‹ 返回' : '';
    const useLeftHeader = editing || child || Boolean(backLabel);
    const leftControl = child ? actionButton('back-training', '‹ 返回训练', 'sheet-cancel')
      : editing ? actionButton('close', '取消', 'sheet-cancel')
      : backLabel ? actionButton('close', backLabel, 'sheet-cancel') : '';
    const rightControl = ruleEditing
      ? actionButton('progression-help', icon('info'), 'icon-button glass rule-help-button', 'aria-label="规则说明" aria-controls="rule-help"')
      : useLeftHeader ? '<span class="sheet-spacer"></span>'
      : live ? `<div class="workout-head-actions">${actionButton('cancel-training', icon('trash'), 'icon-button glass workout-cancel-icon', 'aria-label="取消本次训练"')}${actionButton('close', icon('chevron'), 'icon-button collapse-button glass', 'aria-label="收起训练并保留进度"')}</div>`
      : actionButton('close', icon('close'), 'icon-button glass', 'aria-label="关闭"');
    target.innerHTML = `<div class="modal-backdrop"><section class="sheet${live ? ' jr-live' : ''}${editing ? ' editor-sheet' : ''}${planEditing || ruleEditing ? ' plan-editor-sheet' : ''}${ruleEditing ? ' progression-rule-sheet' : ''}${picker ? ' action-picker-sheet' : ''}${modal.type === 'calendar-day' ? ' calendar-day-sheet' : ''}${modal.type === 'training' ? ' workout-sheet' : ''}" role="dialog" aria-modal="true" aria-labelledby="sheet-title" tabindex="-1"><div class="sheet-grip" aria-hidden="true"><span></span></div><header class="sheet-header${useLeftHeader ? ' has-cancel' : ''}">${leftControl}<h2 id="sheet-title">${content.title}</h2>${rightControl}</header><div class="sheet-content">${content.body}</div>${content.footer || ''}</section></div>`;
    root.querySelector('.screen').setAttribute('inert', '');
    root.querySelector('.bottom-nav').setAttribute('inert', '');
    const sheet = target.querySelector('.sheet');
    fitSheetViewport();
    sheet.focus({ preventScroll: true });
    (planEditing || ruleEditing || modal.type === 'training' ? sheet.querySelector('.sheet-content') : sheet).scrollTop = scrollTop;
    if (planEditing) rememberPlanDraft();
    if (animate && !reducedMotion()) sheet.animate([{ transform: 'translateY(28px)', opacity: .85 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' });
    bindSheetSwipe(sheet);
    features.drawCharts(sheet);
    updateElapsed();
    updateRest();
  }

  function bindSheetSwipe(sheet) {
    let drag;
    sheet.addEventListener('pointerdown', event => {
      if (!event.target.closest('.sheet-grip, .sheet-header') || event.target.closest('button, input, select, textarea, a') || !event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      event.target.setPointerCapture(event.pointerId);
    });
    sheet.addEventListener('pointermove', event => {
      if (drag?.id === event.pointerId) sheet.style.transform = `translateY(${Math.max(0, event.clientY - drag.y)}px)`;
    });
    const release = event => {
      if (drag?.id !== event.pointerId) return;
      const distance = event.clientY - drag.y;
      const shouldClose = event.type !== 'pointercancel' && distance > 45 && distance > Math.abs(event.clientX - drag.x);
      drag = null;
      sheet.style.transform = '';
      if (shouldClose) requestDismiss();
      if ((!shouldClose || modal?.type === 'create') && !reducedMotion()) sheet.animate([{ transform: `translateY(${Math.max(0, distance)}px)` }, { transform: 'translateY(0)' }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
    sheet.addEventListener('pointerup', release);
    sheet.addEventListener('pointercancel', release);
  }

  function progressionMode(rule) {
    if (rule?.mode === 'performance') return 'performance';
    if (rule?.mode === 'cycle') return 'cycle';
    return rule?.stages.length === 1 && rule.cycleRepDelta === 0 ? 'linear' : 'cycle';
  }

  function progressionSummary(item) {
    const rule = item.progression;
    const mode = progressionMode(rule);
    const amount = Math.abs(rule.cycleWeightDelta ?? 0);
    const change = `${data.assisted(item) ? '辅助' : ''}${rule.cycleWeightDelta >= 0 ? '加' : '减'} ${amount} kg`;
    if (mode === 'cycle') return { title: `${rule.stages.length} 次一循环`, detail: '按各次重量和组次执行' };
    if (mode === 'linear') return { title: `每次进阶${change}`, detail: rule.advanceOn === 'target_met' ? '完成全部组次后调整' : '完成训练后调整' };
    return { title: `双重递增 · 达标后${change}`, detail: `全部 ${rule.stages[0].sets ?? '—'} 组做到 ${rule.stages[0].reps ?? '—'} 次${rule.requireEasy ? '，且感觉轻松' : ''}` };
  }

  function progressionFields(item, index) {
    if (editor.target !== 'plan') return '';
    return actionButton('open-progression', item.progression ? '调整递增规则' : '设置递增规则',
      'secondary progression-entry', `data-index="${index}" ${editor.busy ? 'disabled' : ''}`);
  }

  function returnToPlanEditor(action = 'open-progression') {
    const { index, parentScroll } = modal;
    openModal('create');
    root.querySelector('.plan-editor-sheet .sheet-content').scrollTop = parentScroll || 0;
    root.querySelector(`[data-action="${action}"][data-index="${index}"]`)?.focus({ preventScroll: true });
  }

  function ruleNumber(field, label, value, unit, min, max, stage = null, integer = false) {
    const index = modal.index;
    return `<label class="rule-setting"><span>${label}</span><span class="rule-value"><small>${unit}</small><input class="input" type="number" required
      inputmode="${integer ? 'numeric' : 'decimal'}" min="${min}" max="${max}" step="${integer ? 1 : 'any'}" aria-label="${stage == null ? label : `第 ${stage + 1} 次${label}`}"
      data-progression-field="${field}" data-index="${index}" ${stage == null ? '' : `data-stage="${stage}"`} ${field === 'weightOffset' ? 'data-progression-absolute' : ''} value="${value ?? ''}"></span></label>`;
  }

  function ruleTimeline(item) {
    const rule = item.progression;
    try {
      const current = progression.prescription(rule);
      const next = progression.prescription(rule, rule.cursor + 1);
      const prefix = data.assisted(item) ? '辅助 ' : '';
      const mode = progressionMode(rule);
      const stepCard = (cls, label, weight, sub) => `<div class="ladder-step ${cls}"><span class="ladder-step-label">${escapeHTML(label)}</span><div><strong>${escapeHTML(weight)}</strong><small>${escapeHTML(sub)}</small></div></div>`;
      const cards = [];
      if (mode === 'performance') {
        const minR = current.minReps ?? current.reps;
        const goalR = rule.stages[0].reps;
        const stepCount = rule.repIncrement > 0 ? Math.ceil((goalR - minR) / rule.repIncrement) + 1 : 1;
        const upgraded = progression.prescription(rule, rule.cursor + stepCount);
        cards.push(stepCard('step-1', '起点', `${prefix}${current.weight} kg`, `${current.sets}组 × ${minR}次`));
        cards.push(stepCard('step-2', '达标线', `${prefix}${current.weight} kg`, `${current.sets}组 × ${goalR}次`));
        cards.push(stepCard('step-3', '升级 ↗', `${prefix}${upgraded.weight} kg`, `${upgraded.sets}组 × ${upgraded.minReps ?? upgraded.reps}次`));
      } else {
        const third = progression.prescription(rule, rule.cursor + 2);
        cards.push(stepCard('step-1', '第 1 次', `${prefix}${current.weight} kg`, `${current.sets}组 × ${current.reps}次`));
        cards.push(stepCard('step-2', '第 2 次', `${prefix}${next.weight} kg`, `${next.sets}组 × ${next.reps}次`));
        cards.push(stepCard('step-3', '第 3 次 ↗', `${prefix}${third.weight} kg`, `${third.sets}组 × ${third.reps}次`));
      }
      const rounds = mode === 'cycle' ? Array.from({ length: rule.stages.length * 2 }, (_, index) => {
        const target = progression.prescription(rule, index);
        return `<tr><td>${target.cycle} / ${target.phase}</td><td>${target.weight}</td><td>${target.sets} × ${target.reps}</td></tr>`;
      }).join('') : '';
      return `<div class="rule-ladder" aria-label="成长阶梯预览">${cards.join('')}</div>
        <p class="helper" style="margin:10px 2px 0">${rule.advanceOn === 'training_completed' ? '每次完成训练自动推进到下一阶。' : `全部正式组达标${current.requireEasy ? '且反馈轻松' : ''}后自动升级，未达标保持当前目标。`}</p>
        ${rounds ? `<details class="rule-help"><summary>核对前两个循环</summary><table class="progression-table"><thead><tr><th>循环 / 次</th><th>${prefix}kg</th><th>组 × 次</th></tr></thead><tbody>${rounds}</tbody></table></details>` : ''}`;
    } catch (error) { return `<p class="helper" role="status">${escapeHTML(error.message)}</p>`; }
  }

  function progressionRuleContent() {
    const item = modal.item;
    const rule = item.progression;
    const index = modal.index;
    const mode = progressionMode(rule);
    const assisted = data.assisted(item);
    const number = ruleNumber;
    const heading = (symbol, label) => `<h3 class="rule-section-title">${icon(symbol)}${label}</h3>`;
    const pillInput = (field, value, unit, min, max, stage = null, integer = false, narrow = false) =>
      `<span class="rule-pill"><input class="${narrow ? 'is-narrow' : ''}" type="number" min="${min}" max="${max}" step="${integer ? 1 : 'any'}" inputmode="${integer ? 'numeric' : 'decimal'}" enterkeyhint="done" data-progression-field="${field}" data-index="${index}" ${stage == null ? '' : `data-stage="${stage}"`} value="${value ?? ''}" aria-label="${field}">${unit ? `<small>${unit}</small>` : ''}</span>`;
    const modes = [['performance', '稳步进阶'], ['linear', '线性加重'], ['cycle', '阶段循环']];
    const choices = `<div class="segmented progression-modes" role="group" aria-label="递增方式">${modes.map(([key, label]) => actionButton('progression-mode', label, mode === key ? 'selected' : '', `data-index="${index}" data-mode="${key}" aria-pressed="${mode === key}"`)).join('')}</div>`;
    const perfPresets = [
      { label: '增肌 8–12次 +2.5kg', minReps: 8, reps: 12, delta: 2.5 },
      { label: '力量 5–8次 +2.5kg', minReps: 5, reps: 8, delta: 2.5 },
      { label: '轻量 10–15次 +1.25kg', minReps: 10, reps: 15, delta: 1.25 },
    ];
    let bodyMain = '';
    if (mode === 'performance') {
      const presets = `<div class="rule-presets" role="group" aria-label="新手推荐预设">${perfPresets.map((p, i) => actionButton('apply-rule-preset', p.label, 'rule-preset-chip', `data-preset="${i}"`)).join('')}</div>`;
      const sentence = `<div class="rule-sentence-card">
        <div class="rule-clause"><span class="rule-clause-tag">起点</span>从 ${pillInput('baseWeight', rule.baseWeight, 'kg', 0, 1000)} 起步，每次做 ${pillInput('sets', rule.stages[0].sets, '组', 1, 20, 0, true, true)}</div>
        <div class="rule-clause"><span class="rule-clause-tag">目标</span>每组从 ${pillInput('minReps', rule.minReps, '', 1, 200, null, true, true)} 积累到 ${pillInput('reps', rule.stages[0].reps, '次', 1, 200, 0, true, true)}</div>
        <div class="rule-clause"><span class="rule-clause-tag is-upgrade">升级</span>全部达标后 ${assisted ? '辅助变化' : '重量增加'} ${pillInput('cycleWeightDelta', rule.cycleWeightDelta, 'kg', assisted ? -1000 : 0.001, 1000)}</div>
      </div>`;
      const advanced = `<details class="rule-advanced"><summary><span>高级微调（每次加次 · 重置次数 · 轻松条件）</span><span aria-hidden="true">▾</span></summary>
        ${number('repIncrement', '每次达标增加次数（0 为自由发挥）', rule.repIncrement ?? 0, '次', 0, 199, null, true)}
        ${number('resetReps', '升级后次数重置为', rule.resetReps ?? rule.minReps, '次', 1, 200, null, true)}
        <label class="rule-check"><span>达标后还需练后感觉「轻松」</span><input type="checkbox" data-progression-easy="${index}" ${rule.requireEasy ? 'checked' : ''}></label>
      </details>`;
      bodyMain = presets + sentence + advanced;
    } else if (mode === 'linear') {
      bodyMain = `<div class="rule-sentence-card">
        <div class="rule-clause"><span class="rule-clause-tag">起点</span>从 ${pillInput('baseWeight', rule.baseWeight, 'kg', 0, 1000)} 起步，做 ${pillInput('sets', rule.stages[0].sets, '组', 1, 20, 0, true, true)} × ${pillInput('reps', rule.stages[0].reps, '次', 1, 200, 0, true, true)}</div>
        <div class="rule-clause"><span class="rule-clause-tag is-upgrade">升级</span><span class="rule-pill"><select data-progression-advance="${index}" aria-label="推进条件"><option value="target_met" ${rule.advanceOn === 'target_met' ? 'selected' : ''}>全部达标后</option><option value="training_completed" ${rule.advanceOn === 'training_completed' ? 'selected' : ''}>每次训练后</option></select></span> ${assisted ? '辅助变化' : '每次变化'} ${pillInput('cycleWeightDelta', rule.cycleWeightDelta, 'kg', -1000, 1000)}</div>
      </div>`;
    } else {
      bodyMain = heading('calendar', '本轮训练安排') + `<div class="rule-group rule-cycle-stages">${rule.stages.map((stage, position) => `<section><h4>第 ${position + 1} 次${actionButton('remove-progression-stage', icon('trash'), 'draft-remove-set', `data-index="${index}" data-stage="${position}" aria-label="删除第 ${position + 1} 次训练" ${rule.stages.length === 1 ? 'disabled' : ''}`)}</h4>
        ${number('weightOffset', assisted ? '辅助重量' : '重量', rule.baseWeight == null || stage.weightOffset == null ? null : Math.round((rule.baseWeight + stage.weightOffset) * 1000) / 1000, 'kg', 0, 1000, position)}
        ${number('sets', '组数', stage.sets, '组', 1, 20, position, true)}${number('reps', '每组次数', stage.reps, '次', 1, 200, position, true)}</section>`).join('')}
        ${actionButton('add-progression-stage', `${icon('plus')}添加一阶段`, 'text-button progression-add', `data-index="${index}" ${rule.stages.length >= 12 ? 'disabled' : ''}`)}</div>`
      + heading('repeat', '一轮练完后，下一轮变化') + `<div class="rule-sentence-card">
        <div class="rule-clause"><span class="rule-clause-tag is-upgrade">下轮</span>起始重量变化 ${pillInput('cycleWeightDelta', rule.cycleWeightDelta, 'kg', -1000, 1000)}</div>
        <div class="rule-clause"><span class="rule-clause-tag is-upgrade">下轮</span>每组次数变化 ${pillInput('cycleRepDelta', rule.cycleRepDelta, '次', -199, 199, null, true, true)} <small style="color:var(--muted);font-size:12px">（0 为不变）</small></div>
        <div class="rule-clause"><span class="rule-clause-tag">推进</span><span class="rule-pill"><select data-progression-advance="${index}" aria-label="推进条件"><option value="target_met" ${rule.advanceOn === 'target_met' ? 'selected' : ''}>全部达标后推进</option><option value="training_completed" ${rule.advanceOn === 'training_completed' ? 'selected' : ''}>每次训练后推进</option></select></span></div>
      </div>`;
    }
    return { title: mode === 'performance' ? '稳步进阶规则' : mode === 'linear' ? '线性加重规则' : '阶段循环规则',
      body: `<p class="rule-action-name">${escapeHTML(item.name)}</p>${choices}${bodyMain}
        ${heading('level', '成长阶梯预览')}<div class="rule-group rule-simulation" data-progression-preview="${index}">${ruleTimeline(item)}</div>
        <details class="rule-help" id="rule-help"><summary>规则说明</summary><p class="helper">达标以全部正式组的目标重量和次数为准，热身组单独记录。修改参数后从新的起点执行。${assisted ? '辅助重量按实际插片档位填写。' : '杠铃重量按两侧合计填写。'}</p></details>
        ${rule.origin !== 'manual' ? `<details class="rule-help"><summary>查看原始安排</summary><p class="helper">${escapeHTML(rule.source)}</p></details>` : ''}
        ${editor.draft.exercises[index].progression ? actionButton('remove-progression', '取消递增规则', 'text-button progression-remove', `data-index="${index}"`) : ''}`,
      footer: `<footer class="plan-editor-footer"><p id="rule-error" class="danger-text" role="alert" hidden></p>${actionButton('apply-progression', '应用规则')}</footer>` };
  }

  function configureProgression(item, mode) {
    const previous = item.progression;
    const working = item.rows.filter(row => row.type !== 'warmup');
    let target;
    try { if (previous) target = progression.prescription(previous); } catch { /* Keep incomplete values available for editing. */ }
    const baseWeight = target?.weight ?? previous?.baseWeight ?? working[0]?.weight ?? null;
    const stage = { sets: target?.sets ?? previous?.stages[0].sets ?? (working.length || 1),
      reps: target?.reps ?? previous?.stages[0].reps ?? working[0]?.reps ?? 10, weightOffset: 0 };
    const step = settings.weightSteps?.[item.actionId] ?? review.weightStep(item.actionId) ?? 2.5;
    item.progression = { mode, baseWeight, stages: [stage], cycleWeightDelta: mode === 'cycle' ? 0 : step * (data.assisted(item) ? -1 : 1), cycleRepDelta: 0,
      advanceOn: previous?.advanceOn ?? 'target_met', cursor: 0,
      ...(mode === 'performance' ? { minReps: Math.min(previous?.minReps ?? working[0]?.reps ?? 8, stage.reps), requireEasy: true, advanceOn: 'target_met' } : {}) };
    editProgression(item);
  }

  function editProgression(item) {
    const rule = item.progression;
    rule.id = data.newId();
    rule.cursor = 0;
    rule.origin = 'manual';
    rule.source = '通过训练进阶设置创建';
    rule.confirmed = true;
    delete rule.lastRecordId;
  }

  function refreshProgressionPreview(index) {
    const item = modal.item;
    root.querySelector(`[data-progression-preview="${index}"]`).innerHTML = ruleTimeline(item);
    const reps = root.querySelector('[data-rule-rep-goal]');
    if (reps) reps.textContent = `每组达到 ${item.progression.stages[0].reps ?? '—'} 次`;
    const weight = root.querySelector('[data-rule-weight-goal]');
    const delta = item.progression.cycleWeightDelta;
    if (weight) weight.textContent = `${data.assisted(item) && delta > 0 ? '+' : ''}${delta ?? '—'} kg`;
  }

  function draftFields() {
    const numberField = (index, set, field, label, value) => {
      const weight = field === 'weight';
      return `<input type="number" data-set-input data-draft="${index}" data-set="${set}" data-field="${field}" min="${weight ? 0 : 1}" max="${weight ? 1000 : 200}" step="${weight ? 'any' : 1}" inputmode="${weight ? 'decimal' : 'numeric'}" enterkeyhint="next" placeholder="${weight ? '—' : '填写'}" value="${value ?? ''}" aria-label="第 ${set + 1} 组${label}">`;
    };
    const draftExercise = (item, index) => {
      let target;
      try { if (item.progression) target = progression.prescription(item.progression); } catch { /* Open the rule editor to finish configuration. */ }
      const rows = target ? [
        ...item.rows.map((row, set) => ({ ...row, set })).filter(row => row.type === 'warmup'),
        ...Array.from({ length: target.sets }, () => ({ weight: target.weight, reps: target.minReps ?? target.reps, scheduled: true }))
      ] : item.rows.map((row, set) => ({ ...row, set }));
      const pending = data.isPendingAction(item.actionId);
      const summary = item.progression ? progressionSummary(item) : null;
      const newCustom = item.actionId?.startsWith('custom:') && !customActions.some(action => action.id === item.actionId);
      const uniformNormal = !item.progression && item.rows.length > 0 && item.rows.every(r => (!r.type || r.type === 'normal') && r.weight === item.rows[0].weight && r.reps === item.rows[0].reps);
      const compact = uniformNormal && !item.perSetEdit;
      return `<section class="draft" data-draft-card="${index}" aria-label="${escapeHTML(item.name || '动作')}目标">
        <header class="draft-heading"><label class="sr-only" for="draft-name-${index}">动作名称</label><input id="draft-name-${index}" class="input" data-draft="${index}" data-field="name" maxlength="40" placeholder="动作名称" value="${escapeHTML(item.name)}">${actionButton('remove-draft', icon('close'), 'icon-button draft-remove', `data-index="${index}" aria-label="移除${escapeHTML(item.name || '动作')}"`)}</header>
        <div class="draft-action-status" ${pending || newCustom ? '' : 'hidden'}>${pending ? actionButton('resolve-exercise', '动作待确认 · 可稍后处理', 'text-button pending-action', `data-index="${index}"`) : newCustom ? '<small>保存后加入个人动作库</small>' : ''}</div>
        ${assistanceControls(item,index,'draft')}
        ${compact ? `<div class="draft-compact">
          <label>组数<input type="number" data-draft-compact="${index}" data-field="sets" min="1" max="20" step="1" inputmode="numeric" value="${item.rows.length}" aria-label="${escapeHTML(item.name)}组数"></label>
          <label>${data.assisted(item) ? '辅助 kg' : '重量 kg'}<input type="number" data-draft-compact="${index}" data-field="weight" min="0" max="1000" step="any" inputmode="decimal" placeholder="—" value="${item.rows[0].weight ?? ''}" aria-label="${escapeHTML(item.name)}目标重量"></label>
          <label>每组次数<input type="number" data-draft-compact="${index}" data-field="reps" min="1" max="200" step="1" inputmode="numeric" placeholder="填写" value="${item.rows[0].reps ?? ''}" aria-label="${escapeHTML(item.name)}每组次数"></label>
        </div>` : `<div class="draft-table">
          <div class="draft-set-row draft-table-head" aria-hidden="true"><span>组</span><span>${data.assisted(item) ? '辅助 kg' : '重量 kg'}</span><span>次数</span></div>
          ${rows.map((row, position) => row.scheduled ? `<div class="draft-set-row rule-set-preview"><span class="draft-set-number">${position + 1}</span><span>${row.weight}</span><span>${row.reps}</span></div>` : `<div class="draft-set-row" data-plan-row="${index}:${row.set}">
            <span class="draft-set-number">${row.type === 'warmup' ? '热身 ' : ''}${position + 1}</span>
            ${numberField(index, row.set, 'weight', data.assisted(item) ? '辅助重量' : '目标重量', row.weight)}
            ${numberField(index, row.set, 'reps', '目标次数', row.reps)}
            ${actionButton('remove-draft-set', icon('trash'), 'draft-remove-set', `data-index="${index}" data-row="${row.set}" aria-label="删除${escapeHTML(item.name)}第 ${position + 1} 组" ${item.rows.length === 1 ? 'disabled title="每个动作至少保留一组"' : ''}`)}
          </div>${data.assisted(item) ? `<small class="helper" data-load-preview="${row.set}">${data.loadDescription(item,row.weight)}</small>` : ''}`).join('')}
        </div>`}
        <div class="draft-actions">
          ${item.progression ? '' : compact ? actionButton('toggle-draft-perset', '逐组编辑', 'secondary', `data-index="${index}"`) : actionButton('add-draft-set', `${icon('plus')}新增一组`, 'secondary', `data-index="${index}" ${item.rows.length >= 20 ? 'disabled aria-label="已达 20 组上限"' : ''}`)}
          ${!item.progression && !compact && uniformNormal ? actionButton('toggle-draft-perset', '收起逐组', 'secondary', `data-index="${index}"`) : ''}
          ${editor.target === 'plan' ? actionButton('draft-action-history', '动作历史', 'secondary', `data-index="${index}" ${editor.busy ? 'disabled' : ''}`) : ''}
          ${progressionFields(item, index)}
        </div>
        ${summary ? `<p class="draft-progression-summary"><strong>${escapeHTML(summary.title)}</strong><small>${escapeHTML(summary.detail)}${item.progression.confirmed ? '' : ' · 待核对'}</small></p>` : ''}
        ${item.progressionWarning ? `<p class="helper" role="status">${escapeHTML(item.progressionWarning)}</p>` : ''}
        <div class="wr-exercise-rest draft-rest"><label>组间休息（秒）<input type="number" data-draft="${index}" data-field="rest" min="0" max="${maxRest}" step="1" inputmode="numeric" enterkeyhint="done" placeholder="${defaultRest}" value="${item.rest ?? ''}" aria-label="${escapeHTML(item.name)}组间休息"></label></div>
      </section>`;
    };
    const title = editor.target === 'plan' ? '计划名称' : '本次训练名称（选填）';
    return `<label class="field plan-name-label" for="plan-name">${title}</label><input id="plan-name" class="input" maxlength="40" value="${escapeHTML(editor.draft.name)}" placeholder="${title}">
      ${editor.draft.exercises.length && !editor.draft.exercises.some(item => item.progression) ? '<p class="plan-set-hint">重量和次数可留空，训练时再填写。</p>' : ''}
      ${editor.draft.exercises.map(draftExercise).join('')}
      ${actionButton('add-draft', `${icon('plus')}添加动作`, 'secondary')}`;
  }

  function modalContent() {
    const type = modal.type;
    if (type === 'progression-rule') return progressionRuleContent();
    if (type === 'draft-action-history') {
      const { item } = modal;
      const records = history.slice().reverse().filter(record => record.mode === 'detail')
        .sort((a, b) => b.date.localeCompare(a.date))
        .flatMap(record => (record.exercises || []).filter(exercise => exercise.actionId === item.actionId && exercise.rows.length)
          .map(exercise => ({ record, exercise })));
      return { title: '动作历史', body: `<p class="rule-action-name">${escapeHTML(item.name)}</p>
        ${records.length ? records.map(({ record, exercise }) => `<section class="rule-group rule-history"><h3>${escapeHTML(record.date)} · ${escapeHTML(record.name)}</h3>
          <ul>${exercise.rows.map(row => `<li>${row.type === 'warmup' ? '热身 · ' : ''}${escapeHTML(data.loadDescription(exercise, row.weight))} × ${row.reps ?? '—'} 次</li>`).join('')}</ul></section>`).join('') : '<p class="helper">这个动作还没有详细训练记录。</p>'}` };
    }
    if (type === 'resolve-action') {
      const { exercise, origin, updatePlan } = modal;
      const canUpdatePlan = origin.record && plans.find(plan => plan.id === origin.record.planId)?.exercises.some(item => item.actionId === exercise.actionId);
      return { title: `确认${escapeHTML(exercise.name)}`, body: `<p class="helper">${origin.record ? '选择后，本次成绩将归入该动作。' : '选好后会更新这份计划里的动作。'}</p>
        <label class="sr-only" for="resolve-search">搜索动作库</label><input id="resolve-search" class="input" type="search" placeholder="搜索动作库" value="${escapeHTML(modal.query)}">
        ${canUpdatePlan ? `<label class="resolve-update"><input id="resolve-update-plan" type="checkbox" ${updatePlan ? 'checked' : ''}>同时更新这份计划</label>` : ''}
        <div id="resolve-results" class="resolve-results">${resolutionOptions()}</div>
        ${actionButton('resolve-as-custom', '按原名保存为自定义动作', 'secondary')}` };
    }
    if (type === 'quick-in-progress') {
      const groups = activeWorkout.exercises.reduce((sum, exercise) => sum + exercise.rows.filter(row => row.done).length, 0);
      return { title: '这份计划正在训练', body: `<p class="helper">已完成 ${groups} 组。你可以继续训练，或另外记一次快速记录。</p>${actionButton('resume-training', '继续训练')}${actionButton('quick-separate', '另记一次', 'secondary')}${actionButton('quick-convert', '将本次转为快速记录', 'destructive-button')}` };
    }
    if (type === 'create') {
      const manual = editor.method === 'manual';
      const hasDraft = editor.draft.exercises.length > 0;
      const showDraft = manual || editor.generated || hasDraft;
      const startTemporary = editor.target === 'start-temporary';
      const title = startTemporary ? '临时训练' : editor.draft.id ? '编辑计划' : editor.target === 'temporary' ? '整理临时训练' : '新建计划';
      return { title, body: `<div class="segmented input-method" role="group" aria-label="输入方式">${[['manual', '手动'], ['ai', '文字整理']].map(([key, label]) => actionButton('input-method', label, editor.method === key ? 'selected' : '', `data-method="${key}" aria-pressed="${editor.method === key}"`)).join('')}</div>
        ${manual ? '' : `<label class="field" for="ai-input">你的训练安排</label><textarea id="ai-input" placeholder="例如：卧推四组，每组八次，重量到场再填" ${editor.busy ? 'disabled' : ''}>${escapeHTML(editor.prompt)}</textarea>
          <div class="ai-presets" role="group" aria-label="输入示例"><span class="ai-preset-label">示例：</span>${presetsForEditor().map((preset, i) => actionButton('fill-ai-preset', `${icon('spark')}<span>${escapeHTML(preset.label)}</span>`, 'ai-preset-chip', `data-preset="${i}" ${editor.busy ? 'disabled' : ''}`)).join('')}</div>
          ${actionButton('generate', `${icon('spark')}${editor.busy ? '正在整理…' : editor.localOnly ? '重试整理' : hasDraft ? '重新整理草稿' : '整理为可编辑草稿'}`, hasDraft ? 'secondary' : 'primary', editor.busy ? 'disabled' : '')}`}
        ${editor.parseError ? `<p class="helper danger-text" role="alert">${escapeHTML(editor.parseError)}</p>` : ''}
        ${showDraft ? draftFields() : ''}`,
        footer: showDraft ? `<footer class="plan-editor-footer"><p id="draft-error" role="alert" hidden></p>${actionButton('save-plan', startTemporary ? '进入训练' : editor.target === 'temporary' ? '添加到本次训练' : '保存计划', 'primary', editor.busy || !hasDraft ? 'disabled' : '')}</footer>` : '' };
    }
    if (type === 'share-plan') return { title: '分享计划', body: `<textarea class="input share-text" readonly aria-label="计划分享内容">${escapeHTML(modal.text)}</textarea>${actionButton('copy-share-text', `${icon('copy')}一键复制计划文本`, 'primary')}` };
    if (type === 'training') return { title: escapeHTML(session.name), body: `${session.editRecord || session.backfill ? `<label class="field" for="record-name">${session.planId ? "计划名" : "本次训练名称（选填）"}</label><input id="record-name" class="input" maxlength="40" value="${escapeHTML(session.name)}"><p class="helper">${session.editingHistory ? '点组号可删除该组。' : '勾选实际完成的组，再保存到该日期。'}</p>` : ''}${data.needsActionCheck(session) ? '<p class="helper">动作与训练名称标注的部位不一致。请核对下方动作、重量和次数，可点动作旁的编辑按钮修改。</p>' : ''}${flow.renderWorkout(session, context())}`, footer: `<footer class="workout-footer">${renderRestBar()}${actionButton('finish', workoutSaveLabel())}</footer>` };
    if (type === 'create-custom-action') {
      const muscles = [...new Set(data.library.map(action => action.primaryMuscle).filter(Boolean))];
      return { title: '新建自定义动作', body: `<label class="field" for="custom-action-name" style="margin-top:4px">动作名称</label><input id="custom-action-name" class="input" maxlength="40" placeholder="输入动作名称，如：单臂绳索划船" value="${escapeHTML(modal.initialName || '')}"><label class="field" for="custom-action-new-muscle">主要肌群（选填）</label><select id="custom-action-new-muscle" class="input"><option value="">暂不分类</option>${muscles.map(muscle => `<option value="${escapeHTML(muscle)}">${escapeHTML(muscle)}</option>`).join('')}</select>${actionButton('create-custom-action', '创建动作', 'primary')}` };
    }
    if (type === 'edit-exercise') return { title: escapeHTML(session.exercises[modal.index].name), body: `${actionButton('replace-exercise', `${icon('repeat')}替换为其他动作`, 'primary', `data-index="${modal.index}"`)}<label class="field" for="exercise-name">或修改动作名称</label><input id="exercise-name" class="input" maxlength="40" value="${escapeHTML(session.exercises[modal.index].name)}">${actionButton('save-exercise', '保存动作名称', 'secondary')}${actionButton('delete-exercise', '删除本次动作', 'destructive-button')}` };
    if (type === 'plan-menu') {
      const id = `data-id="${escapeHTML(modal.plan.id)}"`;
      const actions = [['share-plan', 'share', '分享计划'], ['copy-plan', 'copy', '复制计划'], ['edit-plan', 'edit', '编辑计划']];
      return { title: escapeHTML(modal.plan.name), body: `<div class="plan-menu">${actions.map(([action, symbol, label]) => actionButton(action, `${icon(symbol)}<span>${label}</span>`, 'plan-menu-item', id)).join('')}</div>${actionButton('delete-plan', '删除计划', 'destructive-button', id)}` };
    }
    if (type === 'action-picker') return {
      title: libraryState.target === 'replace' ? '替换动作' : '添加动作', body: features.picker(pickerContext(), libraryState),
      footer: session?.temporary && libraryState.target === 'session' ? `<footer class="picker-footer">${actionButton('temporary-ai', `${icon('spark')}文字整理`, 'picker-list-control')}</footer>` : '',
    };
    if (type === 'action-detail') return { title: escapeHTML(modal.item.name), body: features.actionDetail({ ...context(), libraryTarget: libraryState.target }, modal.item) };
    if (type === 'insights') return { title: '训练分析', body: features.insights(context(), insightState) };
    if (type === 'body') return { title: '身体数据', body: features.body(context()) };
    if (type === 'strength-calculator') return { title: '训练极限估算', body: manualStrengthForm() };
    if (type === 'settings') return { title: '设置', body: renderSettings() };
    if (type === 'data-settings') return { title: '数据导入与导出', body: `<p class="helper">数据保存在本机。可导出备份，或选择简炼 JSON 文件后预览。</p>${actionButton('export-data', '导出 JSON 备份', 'primary')}${actionButton('export-csv', '导出 CSV 明细', 'secondary')}<label class="file-choice secondary" for="import-data">选择简炼 JSON 文件</label><input class="sr-only" id="import-data" type="file" accept=".json,application/json"><p class="helper">CSV 当前用于导出明细。</p><hr style="border:0;border-top:1px solid var(--line);margin:20px 0 8px"><p class="helper">示例数据：可恢复内置示例记录，或清空全部训练记录。</p>${actionButton('reset-demo-data', '恢复示例记录', 'secondary')}${actionButton('clear-all-data', '清空全部训练记录', 'destructive-button')}` };
    if (type === 'backup-preview') {
      const { backup } = modal;
      const dates = backup.history.map(record => record.date).sort();
      return { title: '导入预览', body: `<div class="backup-summary"><strong>${backup.history.length} 次训练</strong><span>${backup.plans.length} 份计划 · ${backup.strengthEntries.length} 条极限重量记录</span><span>${dates.length ? `${dates[0]} 至 ${dates.at(-1)}` : '文件中没有训练记录'}</span></div>${actionButton('append-backup', '追加计划与训练记录')}<p class="helper">保留现有数据。同一天的多次训练会分别保存。</p>${actionButton('restore-backup', '恢复整份备份', 'destructive-button')}<p class="helper">恢复会替换本机数据，包括当前训练和设置。</p>` };
    }
    if (type === 'plan') {
      const plan = modal.plan;
      const id = `data-id="${escapeHTML(plan.id)}"`;
      return { title: escapeHTML(plan.name), body: `<p class="helper">${escapeHTML(plan.part)}</p><div class="plan-details">${plan.exercises.map(exercise => `<div class="plan-detail-row"><span class="jr-plan-icon">${icon('dumbbell')}</span><div><h3>${escapeHTML(exercise.name)}</h3><p>${exercise.setsList?.length ? `${exercise.sets} 组（逐组）· ${exercise.setsList.map((spec, i) => `${i + 1}${spec.type === 'warmup' ? ' 热身' : ''}:${data.loadDescription(exercise,spec.weight)}×${spec.reps ?? '—'}`).join('  ')}` : `${exercise.sets} 组 × ${exercise.reps ?? '待确认'} 次 · ${exercise.weight == null ? '重量待确认' : `${data.loadDescription(exercise,exercise.weight)}`}`}</p></div></div>`).join('')}</div>${data.needsActionCheck(plan) ? '<p class="helper">这份计划的动作与名称标注的部位不一致，请核对动作。</p>' + actionButton('edit-plan', '修改计划动作', 'secondary', id) : ''}${actionButton('start', '开始详细记录', 'primary', id)}${actionButton('instant-quick', '快速记录', 'secondary', id)}` };
    }
    if (type === 'complete') {
      const record = modal.record;
      const detail = record.mode === 'detail';
      const summary = detail ? `${record.exercises.reduce((sum, exercise) => sum + exercise.rows.length, 0)} 组已完成${record.durationMs != null ? ' · 总时长 ' + flow.formatDuration(record.durationMs) : ''}` : '快速记录';
      const templateButton = modal.temporary && detail ? actionButton('temporary-to-plan', '保存本次训练为模板', 'secondary') : '';
      const hasFeedback = record.mode === 'quick' ? Boolean(record.review) : Boolean(record.review?.advice?.length || record.exercises?.some(ex => ex.feeling));
      return { title: '训练已记录', body: `<div class="completion"><span class="completion-symbol">${icon('check')}</span><h3>${escapeHTML(record.name)}</h3><p>${record.date} · ${summary}</p></div>${templateButton}${renderTrainingReview(record)}${detail ? renderRecordPRs(record) + record.exercises.map(pendingRecordButton).join('') : ''}${hasFeedback ? actionButton('close', '完成', 'primary') : actionButton('close', '跳过并关闭', 'text-button complete-skip')}` };
    }
    if (type === 'calendar-day') {
      const [, month, day] = calendar.day.split('-').map(Number);
      return { title: `${month}月${day}日训练记录`, body: window.jianlianCalendar.renderDay(context()), footer: `<footer class="calendar-day-footer">${calendar.day <= dateKey() ? actionButton('calendar-add', `${icon('plus')}补记训练`) : '<p class="helper">可在该日期到来后补记训练。</p>'}</footer>` };
    }
    if (type === 'calendar-add') return { title: '补记训练', body: `<p class="helper">${calendar.day}</p><label class="field" for="backfill-plan">关联计划</label><select id="backfill-plan" class="input"><option value="">临时或自定义训练</option>${plans.map(plan => `<option value="${escapeHTML(plan.id)}">${escapeHTML(plan.name)}</option>`).join('')}</select><label class="field" for="record-name">本次训练名称（选填）</label><input id="record-name" class="input" maxlength="40" placeholder="输入本次训练名称">${actionButton('save-backfill', '快速补记')}${actionButton('detail-backfill', '详细补记', 'secondary')}` };
    if (type === 'calendar-quick') return { title: '修改快速记录', body: `<p class="helper">${modal.record.date}</p><label class="field" for="record-name">${modal.record.planId ? "记录名称" : "记录名称（选填）"}</label><input id="record-name" class="input" maxlength="40" value="${escapeHTML(modal.record.name)}">${actionButton('save-quick-name', '保存修改')}` };
    if (type === 'record') {
      const record = modal.record;
      const quick = record.mode === 'quick';
      const id = `data-id="${escapeHTML(record.id)}"`;
      return { title: escapeHTML(record.name), body: `<p class="helper">${record.date} · ${quick ? '快速记录' : '详细记录'}${record.durationMs != null ? ' · 总时长 ' + flow.formatDuration(record.durationMs) : ''}</p>
        ${data.needsActionCheck(record) ? actionCheckCard(record) : record.review ? reviewSummary(record) : ''}
        ${quick ? '<p class="helper">已记录计划名与日期，可补录实际训练数据。</p>' : renderRecordPRs(record) + record.exercises.map((exercise, index) => {
          const estimate = data.assisted(exercise) || data.isPendingAction(exercise.actionId) ? 0 : Math.max(0, ...exercise.rows.map(row => data.estimate(row) || 0));
          return `<section class="exercise"><h3>${escapeHTML(exercise.name)}</h3>${pendingRecordButton(exercise, index)}${estimate ? `<p class="helper">估算 1RM · ${estimate.toFixed(1)} kg</p>` : ''}${exercise.rows.map((row, index) => `<div class="actual-row"><span>第 ${(row.setIndex ?? index) + 1} 组 · ${data.types[row.type] || '正式'}</span><strong>${data.loadDescription(exercise,row.weight)} × ${row.reps} 次${row.rpe != null ? ` · RPE ${row.rpe}` : ''}</strong></div>${row.note ? `<p class="helper">${escapeHTML(row.note)}</p>` : ''}`).join('')}</section>`;
        }).join('')}
        ${actionButton('calendar-edit', quick ? '修改名称' : '修改记录', 'primary', id)}
        ${quick ? actionButton('supplement', '补录数据', 'secondary', id) : ''}
        ${actionButton('calendar-delete', '删除记录', 'destructive-button', id)}` };
    }
    return { title: '提示', body: '<p class="helper">请返回重试。</p>' };
  }

  function pendingRecordButton(exercise, index) {
    return data.isPendingAction(exercise.actionId) ? actionButton('resolve-exercise', `确认${escapeHTML(exercise.name)}并归档成绩`, 'text-button pending-action', `data-index="${index}"`) : '';
  }

  function actionCheckCard(record) {
    const groups = new Map();
    for (const exercise of record.exercises) groups.set(exercise.name, (groups.get(exercise.name) || 0) + exercise.rows.length);
    const list = [...groups].map(([name, sets]) => `${name} ${sets} 组`).join('、');
    const id = `data-id="${escapeHTML(record.id)}"`;
    return `<section class="insight-card"><h3>核对本次动作</h3><p>训练名称是「${escapeHTML(record.name)}」，已记录的动作是${escapeHTML(list)}。请核对实际动作、重量和次数，再查看建议。</p>
      ${actionButton('calendar-edit', '修改本次记录', 'primary', id)}${actionButton('verify-exercises', '确认这些动作就是本次所练', 'secondary', id)}</section>`;
  }

  function rebuildReview(record, availablePlans = plans) {
    const feeling = record.review?.condition;
    if (!review.feelings[feeling]) return;
    const plan = availablePlans.find(p => p.id === record.planId);
    const changes = review.proposals(record, history, plan, feeling, settings.weightSteps);
    record.review = { condition: feeling, adviceVersion: 6, weightSteps: settings.weightSteps, changes: [], advice: review.nextAdvice(record, history, plan, feeling, changes, settings.weightSteps) };
  }

  function buildRecordReview(record, availablePlans = plans, fallbackCondition = null) {
    const plan = availablePlans.find(p => p.id === record.planId);
    const cond = fallbackCondition ?? record.review?.condition ?? null;
    const changes = review.proposals(record, history, plan, cond, settings.weightSteps);
    const advice = review.nextAdvice(record, history, plan, cond, changes, settings.weightSteps);
    return { condition: cond, adviceVersion: 6, weightSteps: settings.weightSteps, changes: [], planChanges: record.review?.planChanges || [], advice };
  }

  function adviceCardHTML(heading, details, controls, feelingBar = '') {
    const lastLine = details.find(d => d.startsWith('上次')) || '';
    const thisLine = details.find(d => d.startsWith('本次')) || '';
    const nextLine = details.find(d => d.startsWith('下次目标：')) || '';
    const warmupLine = details.find(d => d.startsWith('热身：')) || '';
    const reasons = details.filter(d => d !== lastLine && d !== thisLine && d !== nextLine && d !== warmupLine);
    const targetText = nextLine ? nextLine.replace(/^下次目标：/, '') : (reasons[0] || '');
    const isUp = /增加\s*\d|加重|升级|试\s*\d/.test(targetText) && !/减少|减重/.test(targetText);
    const isDown = /减少\s*\d|减重|退回/.test(targetText);
    const badgeCls = isUp ? 'is-up' : isDown ? 'is-down' : 'is-hold';
    const badgeText = isUp ? '建议进阶 ↗' : isDown ? '建议回调 ↘' : '维持巩固';
    const stripPrefix = (str, prefix) => str.replace(prefix, '').trim();
    const hasCompare = lastLine || thisLine;
    const hasWhy = reasons.length > 0 || Boolean(warmupLine);
    return `<article class="decision-card">
      <header class="decision-head"><strong>${escapeHTML(heading)}</strong><span class="decision-badge ${badgeCls}">${badgeText}</span></header>
      ${feelingBar}
      ${targetText ? `<div class="decision-target"><small>下次目标建议</small><strong>${escapeHTML(targetText)}</strong></div>` : ''}
      ${hasCompare ? `<div class="decision-compare">
        <div><span>上次记录</span><strong>${escapeHTML(lastLine ? stripPrefix(lastLine, /^上次(?:（[^）]+）)?：/) : '暂无历史')}</strong></div>
        <div><span>本次完成</span><strong>${escapeHTML(thisLine ? stripPrefix(thisLine, /^本次：/) : '—')}</strong></div>
      </div>` : ''}
      ${hasWhy ? `<details class="decision-why"><summary><span>查看推演依据与热身建议</span><span aria-hidden="true">▾</span></summary><div class="decision-why-body">
        ${reasons.length ? `<div><b>推演依据</b>${escapeHTML(reasons.join(' '))}</div>` : ''}
        ${warmupLine ? `<div><b>专项热身</b>${escapeHTML(stripPrefix(warmupLine, /^热身：/))}</div>` : ''}
      </div></details>` : ''}
      ${controls || ''}
    </article>`;
  }

  function adviceParagraphs(record, result, plan) {
    const buttons = planChangeButtons(record, result, plan);
    const exercises = [...review.workingSetsByAction(record).values()];
    const cards = (result?.advice || []).map(line => {
      const [heading, ...details] = String(line).split('\n').filter(Boolean);
      if (!details.length) return `<div class="decision-card"><p style="font-size:13px;line-height:1.6;color:#d0d0da">${escapeHTML(heading)}</p></div>`;
      const exercise = exercises.find(ex => ex.name === heading);
      const controls = exercise ? buttons.get(exercise.actionId) : '';
      if (controls) buttons.delete(exercise.actionId);
      return adviceCardHTML(heading, details, controls);
    }).join('');
    return `<div class="decision-list">${cards}</div>` + [...buttons.values()].join('');
  }

  function currentAdvice(record) {
    let result = record.review;
    const steps = canUpdatePlanFromRecord(record) ? settings.weightSteps : result.weightSteps;
    if (record.mode === 'detail' && review.feelings[result.condition] && ((result.adviceVersion || 0) < 6 || JSON.stringify(steps) !== JSON.stringify(result.weightSteps))) {
      // Use the prescription recorded on that day, even if today's template has changed.
      const snapshot = { id: record.planId, exercises: record.loadTargets || [] };
      const changes = [...(result.planChanges || []), ...review.proposals(record, history, snapshot, result.condition, steps)];
      result = { ...result, adviceVersion: 6, weightSteps: steps, advice: review.nextAdvice(record, history, snapshot, result.condition, changes, steps) };
    }
    return result;
  }

  function canUpdatePlanFromRecord(record) {
    if (!record.planId || activeWorkout?.planId === record.planId) return false;
    const latest = history.filter(item => item.planId === record.planId).sort((a,b) => a.date.localeCompare(b.date)).at(-1);
    return latest?.id === record.id;
  }

  function planChangeButtons(record, result, plan) {
    const buttons = new Map();
    if (!result || !canUpdatePlanFromRecord(record) || !plan) return buttons;
    const chosen = result.planChanges || [];
    const options = review.proposals(record, history, plan, result.condition, settings.weightSteps).filter(change => !chosen.some(c => c.actionId === change.actionId));
    for (const change of [...chosen, ...options]) {
      const accepted = chosen.includes(change);
      const label = escapeHTML(change.name) + ' ' + escapeHTML(change.nextWeight) + ' kg';
      const attrs = `data-id="${escapeHTML(change.actionId)}"`;
      buttons.set(change.actionId, accepted
        ? `<div class="review-applied"><span>已更新计划 · ${label}</span>${actionButton('review-adjust', '撤销', 'review-undo', attrs + ` aria-label="撤销${label}的计划调整"`)}</div>`
        : actionButton('review-adjust', '采用并更新计划 · ' + label, 'secondary', attrs));
    }
    return buttons;
  }

  function reviewSummary(record) {
    const result = currentAdvice(record);
    if (Array.isArray(result.advice)) return `<section class="insight-card"><h3>训练反馈 · ${escapeHTML(review.conditions[result.condition])}</h3>
      ${adviceParagraphs(record, result, plans.find(p => p.id === record.planId))}</section>`;
    return `<section class="insight-card"><h3>训练后反馈</h3><p>${escapeHTML(review.conditions[result.condition])} · ${escapeHTML(review.peakLabel(record, result.rir))}</p>
      ${result.condition === 'pain' && result.pain ? `<p><strong>不适部位</strong> · ${escapeHTML(review.painRegions[result.pain.region] || '未选部位')}</p>${result.pain.note ? `<p class="pain-note">${escapeHTML(result.pain.note)}</p>` : ''}${review.painStates[result.pain.state] ? `<p class="helper">${escapeHTML(review.painStates[result.pain.state])}</p>` : ''}` : ''}
      ${(Array.isArray(result.changes) ? result.changes : []).map(item => `<p class="helper">${escapeHTML(item.name)} · 下次目标 ${escapeHTML(item.nextWeight)} kg</p>`).join('')}</section>`;
  }

  function weightMethod(reps) {
    if (reps === 1) return '按这次实际完成的单次重量显示。';
    return reps > 10 ? '采用 Mayhew 卧推公式。高次数受肌耐力影响较大，仅作粗估，不宜直接用作试举重量。'
      : '采用 Epley 公式，根据单组极限次数估算。';
  }

  const strengthFields = {
    weight: { label: '重量', unit: 'kg', max: 1000 },
    maxReps: { label: '单组最多', unit: '次', max: 200 },
  };

  function strengthValues(draft) {
    const fields = ['weight', 'maxReps'];
    const name = draft.name.trim();
    const action = name ? data.action(name) : null;
    const missing = name ? [] : ['动作名称'];
    const invalid = {};
    if (action?.equipment === '辅助机') invalid.name = '辅助机的插片表示辅助重量，无法用这个档位估算 1RM。';
    const values = {};
    if (['自重', '弹力带'].includes(action?.equipment)) invalid.name = '这个动作适合估算次数上限。手动 1RM 估算用于能以 kg 记录负荷的动作。';
    for (const key of fields) {
      const { label, max } = strengthFields[key];
      const raw = (draft[key] || '').trim().normalize('NFKC');
      if (!raw) { missing.push(label); continue; }
      const decimal = key === 'weight';
      const format = decimal ? /^(?:\d+(?:\.\d+)?|\.\d+)$/ : /^\d+$/;
      const value = Number(raw);
      if (!format.test(raw) || !(value > 0 && value <= max)) {
        invalid[key] = decimal ? '重量须大于 0 且不超过 1000 kg，可填小数。' : `${label}须为 1 至 ${max} 的整数。`;
      } else values[key] = value;
    }
    const hint = Object.values(invalid)[0] || (missing.length ? '待填写：' + missing.join('、') : '');
    return { fields, invalid, hint, entry: hint ? null : { name, actionId: action?.id || data.customAction(name).id, weight: values.weight, reps: values.maxReps } };
  }

  function strengthResult(entry) {
    if (!entry) return '';
    const { name, actionId, weight, reps } = entry;
    const estimate = review.maxWeight(actionId, weight, reps);
    if (estimate == null) return `<p>这个动作的估算范围为单组最多 ${actionId === 'bench-press' ? 20 : 10} 次，请选用范围内的一组表现。</p>`;
    return `<h3>${reps === 1 ? '单次重量' : '估算单次最大重量'} · ${reps === 1 ? '' : '约 '}${estimate} kg</h3><p>${escapeHTML(name)} · ${weight} kg × ${reps} 次</p><p class="helper">${weightMethod(reps)}</p>
      ${actionButton('save-strength', modal.strengthSaved ? '已保存到训练分析' : '保存本次记录', 'secondary', modal.strengthSaved ? 'disabled' : '')}`;
  }

  function manualStrengthForm() {
    const draft = modal.strengthDraft;
    const { fields, invalid, hint, entry } = strengthValues(draft);
    const numbers = fields.map(name => {
      const { label, unit } = strengthFields[name];
      const keyboard = name === 'weight' ? 'decimal' : 'numeric';
      const enter = name === 'weight' ? 'next' : 'done';
      return `<label class="strength-number" for="strength-${name}"><span>${label}</span><span class="strength-value"><input id="strength-${name}" type="text" data-strength-field="${name}" inputmode="${keyboard}" enterkeyhint="${enter}" autocomplete="off" required aria-describedby="strength-hint" aria-invalid="${Boolean(invalid[name])}" placeholder="—" value="${escapeHTML(draft[name] || '')}"><small>${unit}</small></span></label>`;
    }).join('');
    return `<form id="strength-form" class="strength-form" novalidate>
      <div class="strength-settings">
        <label for="strength-name"><span>动作</span><input type="text" id="strength-name" data-strength-field="name" value="${escapeHTML(draft.name)}" placeholder="输入或点选下方动作" required maxlength="40" autocomplete="off" enterkeyhint="next" aria-describedby="strength-hint" aria-invalid="${Boolean(invalid.name)}"></label>
      </div>
      <div class="quick-chips" role="group" aria-label="常用估算动作">${['杠铃卧推', '深蹲', '杠铃硬拉', '哑铃推举'].map(name => actionButton('quick-strength-action', name, `quick-chip${draft.name.trim() === name ? ' selected' : ''}`, `data-name="${name}"`)).join('')}</div>
      <div class="strength-numbers">${numbers}</div>
      <p class="helper strength-hint" id="strength-hint" aria-live="polite">${hint}</p>
      <button class="primary" type="submit" ${entry ? '' : 'disabled'}>估算极限重量</button>
      <div id="strength-result" class="training-review" role="status">${modal.strengthCalculated ? strengthResult(entry) : ''}</div></form>`;
  }

  function updateStrengthForm(recalculate) {
    const form = root.querySelector('#strength-form');
    const { entry, invalid, hint } = strengthValues(modal.strengthDraft);
    form.querySelector('[type="submit"]').disabled = !entry;
    form.querySelector('#strength-hint').textContent = hint;
    for (const input of form.querySelectorAll('[data-strength-field]')) input.setAttribute('aria-invalid', Boolean(invalid[input.dataset.strengthField]));
    if (!recalculate) modal.strengthSaved = false;
    modal.strengthCalculated = Boolean(recalculate && entry);
    form.querySelector('#strength-result').innerHTML = modal.strengthCalculated ? strengthResult(entry) : '';
  }

  function saveReview(result, changedPlan) {
    let record = { ...modal.record, review: result };
    let nextPlans = changedPlan ? plans.map(plan => plan.id === changedPlan.id ? changedPlan : plan) : plans;
    if (canUpdatePlanFromRecord(record)) {
      const update = progression.rate(nextPlans, record, result.condition);
      record = update.record;
      nextPlans = update.plans;
      if (record.exercises?.some(exercise => exercise.progressionRun?.rule.mode === 'performance')) {
        const plan = nextPlans.find(item => item.id === record.planId);
        const changes = review.proposals(record, history, plan, result.condition, settings.weightSteps);
        record.review = { ...result, advice: review.nextAdvice(record, history, plan, result.condition, changes, settings.weightSteps) };
      }
    }
    const nextHistory = history.map(item => item.id === record.id ? record : item);
    if (!persist({ history: nextHistory, plans: nextPlans })) return false;
    plans = nextPlans;
    history = nextHistory;
    modal.record = record;
    renderModal();
    return true;
  }

  function renderTrainingReview(record) {
    const result = record.review;
    const feeling = result?.condition;
    const plan = plans.find(p => p.id === record.planId);
    if (record.mode === 'quick') {
      return `<section class="insight-card training-review"><h3>这次训练感觉如何？</h3><div class="segmented" role="group" aria-label="训练感受">${Object.entries(review.feelings).map(([key,label]) => actionButton('rate-training', label, feeling === key ? 'selected' : '', `data-value="${key}" aria-pressed="${feeling === key}"`)).join('')}</div>
        ${result?.advice ? `<h3 class="next-heading">下次怎么练</h3>${adviceParagraphs(record, result, plan)}` : ''}</section>`;
    }
    if (data.needsActionCheck(record)) {
      return `<section class="insight-card training-review">${actionCheckCard(record)}</section>`;
    }
    const effectiveResult = result?.advice?.length ? result : (record.exercises?.some(ex => ex.feeling) ? buildRecordReview(record, plans) : null);
    const buttons = effectiveResult ? planChangeButtons(record, effectiveResult, plan) : new Map();
    const adviceByName = new Map();
    for (const line of effectiveResult?.advice || []) {
      const [heading, ...details] = String(line).split('\n').filter(Boolean);
      if (details.length) adviceByName.set(heading, details);
    }
    const cards = (record.exercises || []).map((ex, idx) => {
      const currentFeeling = ex.feeling || (review.feelings[feeling] ? feeling : null);
      const feelingBar = `<div class="decision-feeling-bar" role="group" aria-label="${escapeHTML(ex.name)}体感反馈"><span>动作体感</span><div class="wr-feeling-pills">${[['easy', '轻松'], ['normal', '正常'], ['hard', '困难']].map(([val, label]) => actionButton('rate-record-exercise', label, `wr-feeling-pill is-${val}${currentFeeling === val ? ' selected' : ''}`, `data-index="${idx}" data-feeling="${val}" aria-pressed="${currentFeeling === val}"`)).join('')}</div></div>`;
      const details = adviceByName.get(ex.name);
      const controls = buttons.get(ex.actionId) || '';
      if (controls) buttons.delete(ex.actionId);
      if (details) return adviceCardHTML(ex.name, details, controls, feelingBar);
      return `<article class="decision-card"><header class="decision-head"><strong>${escapeHTML(ex.name)}</strong></header>${feelingBar}<p class="helper" style="margin:0">选择本动作体感，生成下次训练建议。</p></article>`;
    }).join('');
    return `<section class="insight-card training-review"><h3>各动作复盘与下次建议</h3><div class="decision-list">${cards}</div>${[...buttons.values()].join('')}</section>`;
  }

  function autoStartTempClock(workout) {
    if (workout?.temporary && workout.clock?.accumulatedMs == null && workout.clock?.runningSince == null) {
      workout.clock = { accumulatedMs: 0, runningSince: Date.now() };
    }
  }

  function syncNudge() {
    root.querySelectorAll('.wr-weight-steps').forEach(element => element.classList.toggle('open', element.dataset.key === nudgeKey));
  }

  function pauseTraining() {
    if (!persist()) return;
    trainingScroll = root.querySelector('.workout-sheet .sheet-content').scrollTop;
    closeModal();
    refreshWorkoutBar();
  }
  function refreshWorkoutBar() {
    const bar = root.querySelector('.workout-bar');
    if (bar && activeWorkout) bar.outerHTML = design.renderWorkoutBar({ workout: activeWorkout, ...context() });
    updateRest();
  }
  function resumeTraining() {
    if (!activeWorkout) return;
    session = activeWorkout;
    returnToTraining();
  }

  const planRowSpec = exercise => Array.from({ length: exercise.sets }, (_, i) => {
    const spec = exercise.setsList?.[i] ?? exercise;
    return { weight: spec.weight ?? null, reps: spec.reps ?? null, type: spec.type || 'normal' };
  });

  function startTraining(plan, temporary = false) {
    const begin = () => {
      let scheduled;
      try { scheduled = progression.materialize(plan, settings.weightSteps); }
      catch (error) { toast(error.message); return; }
      const startedAt = Date.now();
      const clock = temporary ? { accumulatedMs: null, runningSince: null } : { accumulatedMs: 0, runningSince: startedAt };
      const nextWorkout = { name: plan.name, planId: temporary ? null : plan.id, temporary, startedAt, clock, exercises: flow.prepareExercises(scheduled, temporary ? [] : history, dateKey()) };
      const last = !temporary && history.filter(item => item.planId === plan.id && item.date <= dateKey()).sort((a,b) => a.date.localeCompare(b.date)).at(-1);
      const pending = !data.needsActionCheck(last) && Array.isArray(last?.review?.changes) && last.review.changes.length && !last.review.consumed;
      const applied = pending ? review.applyOnce(plan, nextWorkout.exercises, last.review.changes) : 0;
      nextWorkout.loadTargets = temporary ? [] : review.targets(plan).map(target => {
        const exercise = nextWorkout.exercises.find(item => item.actionId === target.actionId);
        return { ...target, weight: exercise.rows.find(row => row.type === 'normal')?.weight ?? target.weight };
      });
      const nextHistory = pending ? history.map(item => item.id === last.id ? { ...item, review: { ...item.review, consumed: true } } : item) : history;
      const nextActions = temporary ? rememberCustomActions(plan.exercises) : customActions;
      if (!persist({ activeWorkout: nextWorkout, history: nextHistory, customActions: nextActions })) return;
      customActions = nextActions;
      history = nextHistory;
      stopRest();
      trainingScroll = 0;
      session = activeWorkout = nextWorkout;
      render();
      openModal('training');
      if (temporary) editor = null;
      if (applied) toast(`已应用本次重量调整，共 ${applied} 个动作`);
    };
    if (activeWorkout) {
      if ((!temporary && activeWorkout.planId === plan.id) || (temporary && activeWorkout.temporary)) { resumeTraining(); return; }
      confirmAction('已有进行中的训练', '开始新训练将替换当前训练进度', '开始新训练', begin, true, '返回');
      return;
    }
    begin();
  }

  function editRecord(record) {
    const plan = plans.find(item => item.id === record.planId);
    session = { name: record.name, planId: record.planId, recordId: record.id, date: record.date, editRecord: true, fromCompletion: modal?.type === 'complete', editingHistory: record.mode === 'detail',
      exercises: record.mode === 'detail' ? record.exercises.map(exercise => ({ ...exercise, rest: exercise.rest ?? exercise.rows.find(row => row.rest != null)?.rest ?? null, rows: exercise.rows.map(row => ({ ...data.normalizeRow(row), done: true, confirmedValues: { weight: row.weight, reps: row.reps } })) }))
        : (plan?.exercises || []).map(exercise => ({ ...data.identify(exercise, customActions), rest: exercise.rest ?? null, rows: planRowSpec(exercise).map(spec => ({ ...data.normalizeRow(spec), done: false })) })) };
    openModal('training');
  }

  function finishTraining(confirmed = false) {
    if (session === activeWorkout && session.exercises.some(exercise => exercise.progressionRun)) {
      const latest = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (latest.activeWorkout?.startedAt !== session.startedAt || JSON.stringify(latest.plans) !== JSON.stringify(plans)) {
        toast('周期或训练已在其他窗口更新，请刷新后核对当前进度');
        return;
      }
    }
    const name = session.name?.trim() || (!session.planId ? '临时训练' : '');
    if (!name) { toast('请输入计划名'); return; }
    const exercises = session.exercises.map(exercise => ({ ...exerciseIdentity(exercise),
      ...(exercise.progressionRun ? { progressionRun: structuredClone(exercise.progressionRun) } : {}),
      ...(exercise.feeling ? { feeling: exercise.feeling } : {}),
      rest: exercise.rest ?? null, rows: exercise.rows.flatMap((row, index) => session.editingHistory || row.done ? [{ ...(!session.editingHistory && row.confirmedValues || { weight: row.weight, reps: row.reps }), rpe: row.rpe ?? null, type: row.type || 'normal', note: row.note || '', setIndex: row.setIndex ?? index }] : []) })).filter(exercise => exercise.rows.length);
    if (!exercises.length) { toast(session.editingHistory ? '至少保留一组，或在日历删除整条记录' : '请先确认实际完成的组'); return; }
    if (exercises.some(exercise => (exercise.rest != null && (!Number.isInteger(exercise.rest) || exercise.rest < 0 || exercise.rest > maxRest)) || exercise.rows.some(row => !flow.validSet(row)))) { toast('请检查重量、次数与选填的休息时间'); return; }
    const remaining = session.exercises.flatMap(exercise => exercise.rows).filter(row => !row.done && !row.skipped).length;
    if (!confirmed && !session.editingHistory && remaining) {
      confirmAction('只保存已完成的组？', `还有 ${remaining} 组未勾选。继续保存后，这些组不会进入训练记录。`, '保存已完成组', () => finishTraining(true), false, '继续训练');
      return;
    }
    const date = session.date || dateKey(new Date(session.startedAt));
    const previous = history.find(item => item.id === session.recordId);
    const record = { ...previous, id: session.recordId || data.newId(), planId: session.planId, name, date, mode: 'detail', exercises };
    if (session.loadTargets) record.loadTargets = session.loadTargets;
    if (previous?.review?.changes?.length && JSON.stringify(previous.exercises) !== JSON.stringify(exercises)) record.review = { ...previous.review, changes: [] };
    if (previous && (previous.name !== record.name || JSON.stringify(previous.exercises) !== JSON.stringify(exercises))) {
      delete record.actionsVerified;
      rebuildReview(record);
    }
    const editing = Boolean(session.editRecord || session.backfill);
    if (editing && previous?.progressionResults?.length) record.progressionFeedbackLocked = true;
    const backToCompletion = session.fromCompletion;
    if (!editing && session.startedAt) record.loggedAt = new Date(session.startedAt).toISOString();
    if (!editing && session.clock?.accumulatedMs != null) record.durationMs = flow.elapsedMs(session);
    const temporary = session.temporary;
    const scheduleUpdate = !editing && !previous ? progression.advance(plans, session, record) : { plans, results: previous?.progressionResults || [] };
    if (scheduleUpdate.results.length) record.progressionResults = scheduleUpdate.results;
    if (!editing && exercises.some(ex => ex.feeling)) {
      record.review = buildRecordReview(record, scheduleUpdate.plans, null);
    }
    const nextHistory = previous ? history.map(item => item.id === record.id ? record : item) : [...history, record];
    const live = session === activeWorkout;
    const nextActions = rememberCustomActions(exercises);
    if (!persist({ plans: scheduleUpdate.plans, history: nextHistory, activeWorkout: live ? null : activeWorkout, customActions: nextActions })) return;
    plans = scheduleUpdate.plans;
    history = nextHistory;
    customActions = nextActions;
    if (live) { stopRest(); activeWorkout = null; }
    session = null;
    closeModal();
    render();
    if (backToCompletion) { openModal('complete', { record, temporary: !record.planId }); toast('训练记录已更新'); }
    else if (editing) { returnToCalendarDay(); toast(previous ? '训练记录已更新' : '训练已补记'); }
    else { openModal('complete', { record, temporary }); if (!previous) celebrate(); }
  }

  function quickComplete(plan) {
    if (activeWorkout?.planId === plan.id) {
      openModal('quick-in-progress', { plan });
      return;
    }
    confirmAction('快速记录该计划？', `${plan.name}，保存计划名和日期`, '确认记录', () => saveQuickRecord(plan));
  }

  function saveQuickRecord(plan, discardWorkout = false) {
    const time = discardWorkout ? new Date(activeWorkout.startedAt) : new Date();
    const nextHistory = [...history, { id: data.newId(), planId: plan.id, name: plan.name, date: dateKey(time), mode: 'quick', loggedAt: time.toISOString() }];
    if (!persist({ history: nextHistory, activeWorkout: discardWorkout ? null : activeWorkout })) return;
    history = nextHistory;
    if (discardWorkout) { stopRest(); activeWorkout = null; session = null; }
    closeModal();
    render();
    celebrate();
    openModal('complete', { record: nextHistory.at(-1) });
  }

  function celebrate() {
    if (reducedMotion()) return;
    for (let i = 0; i < 18; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti';
      piece.style.cssText = `--x:${Math.random() * 300 - 150}px;--y:${-150 - Math.random() * 250}px;--r:${Math.random() * 600}deg;background:${['#c2f970', '#e2e5ed', '#82c9fa'][i % 3]}`;
      document.body.append(piece);
      setTimeout(() => piece.remove(), 1000);
    }
  }

  function friendlyPlanError(message) {
    if (!message || /dify|api\s*地址|工作流|密钥|后端/i.test(message)) {
      return '整理服务暂时繁忙，已为你保留原文与现有草稿，请稍后重试。';
    }
    return message;
  }

  async function generateDraft() {
    if (editor.busy) return;
    if (!editor.prompt.trim()) { toast('请先输入训练安排'); return; }
    const current = editor;
    const request = ++generation;
    current.parseError = '';
    current.busy = true;
    renderModal();
    const isCurrent = () => request === generation && current === editor;
    const useWorkflow = document.querySelector('meta[name="jianlian-plan-workflow"]').content === 'enabled' && !current.localOnly;
    try {
      const t0 = performance.now();
      const { text, name, rest, bodyWeight } = data.planInput(current.prompt);
      if (!text) throw new Error('请在训练安排里至少填写一个动作。');
      const requestPlan = useWorkflow ? text => fetch('/api/plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }),
      }) : null;
      const { route, exercises, payload } = await data.organizePlanText(text, customActions, rest, requestPlan);
      if (!isCurrent()) return;
      if (route === 'reject') throw new Error(payload?.error || '这段文字没有可整理的训练动作，请输入你的训练安排。');
      if (current.target !== 'plan' && exercises.some(ex => ex.progression)) throw new Error('持续递进安排请在新建计划中保存。临时训练可完成后保存为模板，再设置周期。');
      current.draft.exercises = exercises.map(ex => toDraftExercise(data.assisted(ex) && bodyWeight != null ? { ...ex, bodyWeight } : ex));
      if (name) current.draft.name = name;
      else if (current.target === 'plan' && !current.draft.name) current.draft.name = exercises.length === 1 ? `${exercises[0].name}训练` : '我的训练计划';
      current.generated = true;
      current.localOnly = false;
      current.routeInfo = { engine: route === 'dify' ? 'ai' : 'local', elapsedMs: Math.round(performance.now() - t0) };
      document.querySelector('.toast')?.remove();
      rememberPlanDraft();
    } catch (error) {
      if (!isCurrent()) return;
      const msg = friendlyPlanError(error.message);
      current.parseError = msg;
      current.localOnly = Boolean(useWorkflow && error?.allowLocalFallback && !progression.intent(current.prompt));
      rememberPlanDraft();
    } finally {
      if (isCurrent()) {
        current.busy = false;
        if (modal?.type === 'create') renderModal();
      }
    }
  }

  function priorHistory(record) {
    const position = history.findIndex(item => item.id === record.id);
    return history.filter((item, index) => item.date < record.date || item.date === record.date && index < position);
  }

  function renderRecordPRs(record) {
    if (data.needsActionCheck(record)) return '';
    const entries = data.workoutPRs(record, priorHistory(record));
    return entries.length ? `<section class="insight-card"><h3 class="pr-summary">${entries.length} 项新纪录</h3><ul class="record-pr-list">${entries.map(entry => `<li>${escapeHTML(entry)}</li>`).join('')}</ul></section>` : '';
  }

  async function saveBody() {
    const date = root.querySelector('#body-date').value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > dateKey()) { toast('请选择今天或过去的日期'); return; }
    const entry = { id: data.newId(), date };
    const limits = { weight: 500, fat: 100, waist: 300, chest: 300, hip: 300 };
    for (const [field, maximum] of Object.entries(limits)) {
      const raw = root.querySelector(`#body-${field}`).value;
      entry[field] = raw === '' ? null : Number(raw);
      if (entry[field] != null && (!Number.isFinite(entry[field]) || entry[field] <= 0 || entry[field] > maximum)) { toast('请检查身体数据的数值范围'); return; }
    }
    const file = root.querySelector('#body-photo').files[0];
    if (!file && Object.keys(limits).every(field => entry[field] == null)) { toast('请至少填写一项身体数据或选择照片'); return; }
    const currentModal = modal;
    const button = root.querySelector('[data-action="save-body"]');
    button.disabled = true;
    try {
      if (file) {
        if (!file.type.startsWith('image/')) throw new Error('请选择图片文件');
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
        canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close(); entry.photo = canvas.toDataURL('image/jpeg', .75);
      }
      if (modal !== currentModal) return;
      bodyEntries.push(entry);
      if (!persist()) { bodyEntries.pop(); return; }
      renderModal(); toast('身体数据已保存');
    } catch { toast('照片读取失败，请重新选择'); }
    finally { if (button.isConnected) button.disabled = false; }
  }

  async function importBackup(file) {
    if (!file) return;
    const source = modal;
    let backup;
    try {
      if (file.size > 15 * 1024 * 1024) throw new Error('备份文件过大');
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.plans) || !Array.isArray(parsed.history) || parsed.schemaVersion > 3) throw new Error('备份版本或格式不支持');
      if (!parsed.plans.every(plan => typeof plan.id === 'string' && typeof plan.name === 'string' && Array.isArray(plan.exercises) && plan.exercises.every(exercise => typeof exercise.name === 'string' && Number.isInteger(exercise.sets) && exercise.sets > 0 && exercise.sets <= 20))) throw new Error('计划数据不完整');
      for (const exercise of parsed.plans.flatMap(plan => plan.exercises)) if (exercise.progression) progression.validate(exercise.progression, true);
      if (!parsed.history.every(record => typeof record.id === 'string' && typeof record.name === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.date) && ['quick', 'detail'].includes(record.mode) && (record.mode === 'quick' || Array.isArray(record.exercises) && record.exercises.every(exercise => typeof exercise.name === 'string' && Array.isArray(exercise.rows) && exercise.rows.every(data.validRow))))) throw new Error('训练记录不完整');
      for (const field of ['customActions', 'favorites', 'bodyEntries', 'strengthEntries', 'feedbackDrafts']) if (parsed[field] != null && !Array.isArray(parsed[field])) throw new Error('备份附加数据格式错误');
      if (parsed.favorites?.some(item => typeof item !== 'string')) throw new Error('收藏数据格式错误');
      if (parsed.customActions?.some(item => typeof item.id !== 'string' || !item.id.startsWith('custom:') || typeof item.name !== 'string' || item.secondaryMuscles != null && !Array.isArray(item.secondaryMuscles))) throw new Error('自定义动作格式错误');
      if (parsed.activeWorkout && (typeof parsed.activeWorkout.name !== 'string' || !Array.isArray(parsed.activeWorkout.exercises) || !parsed.activeWorkout.exercises.every(exercise => typeof exercise.name === 'string' && Array.isArray(exercise.rows) && exercise.rows.every(row => row && (row.weight == null || Number.isFinite(row.weight)) && (row.reps == null || Number.isFinite(row.reps)))))) throw new Error('进行中训练格式错误');
      if (parsed.bodyEntries?.some(item => typeof item.id !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date) || ['weight', 'fat', 'waist', 'chest', 'hip'].some(field => item[field] != null && (!Number.isFinite(item[field]) || item[field] <= 0)) || item.photo && !/^data:image\/(?:jpeg|png|webp);base64,/.test(item.photo))) throw new Error('身体数据格式错误');
      if (parsed.strengthEntries?.some(item => !data.validStrengthEntry(item))) throw new Error('极限重量记录格式错误');
      if (parsed.feedbackDrafts?.some(item => typeof item.id !== 'string' || typeof item.text !== 'string')) throw new Error('反馈数据格式错误');
      backup = data.migrate(parsed);
    } catch (error) { toast(error.message || '无法读取备份'); return; }
    if (modal === source) openModal('backup-preview', { backup });
  }

  function appendBackup(backup) {
    const planIds = new Map(plans.map(plan => [plan.id, plan]));
    const mappedIds = new Map();
    const nextPlans = [...plans];
    for (const plan of backup.plans) {
      const existing = planIds.get(plan.id);
      if (existing && JSON.stringify(existing) === JSON.stringify(plan)) {
        mappedIds.set(plan.id, plan.id);
        continue;
      }
      const id = existing ? data.newId() : plan.id;
      mappedIds.set(plan.id, id);
      nextPlans.push({ ...plan, id });
    }
    const existingRecords = new Set(history.map(record => record.id));
    const nextHistory = [...history, ...backup.history.filter(record => !existingRecords.has(record.id)).map(record => ({
      ...record, planId: mappedIds.get(record.planId) ?? record.planId,
    }))];
    const actionIds = new Set(customActions.map(item => item.id));
    const nextActions = [...customActions, ...backup.customActions.filter(item => !actionIds.has(item.id))];
    const existingStrengthIds = new Set(strengthEntries.map(item => item.id));
    const addedStrength = backup.strengthEntries.filter(item => !existingStrengthIds.has(item.id));
    const nextStrength = [...strengthEntries, ...addedStrength];
    if (!persist({ plans: nextPlans, history: nextHistory, customActions: nextActions, strengthEntries: nextStrength })) return;
    strengthEntries = nextStrength;
    const added = nextHistory.length - history.length;
    plans = nextPlans; history = nextHistory; customActions = nextActions;
    openModal('data-settings');
    render();
    toast(addedStrength.length ? `已追加 ${added} 次训练、${addedStrength.length} 条极限重量记录` : added ? `已追加 ${added} 次训练` : '没有新的训练记录需要追加');
  }

  function restoreBackup(backup) {
    confirmAction('恢复备份并替换本机数据？', '本机训练、计划及设置将替换为备份中的内容。', '确认恢复', () => {
      try {
        const previous = JSON.stringify({ ...stored, schemaVersion: 3, plans, history, activeWorkout, customActions, favorites, bodyEntries, strengthEntries, settings });
        localStorage.setItem('jianlian-workout-recovery', previous);
        localStorage.setItem(storageKey, JSON.stringify(backup));
        location.reload();
      } catch { toast('导入失败，存储空间不足，当前数据已保留'); }
    }, true);
  }

  function saveDraft() {
    const draft = editor.draft;
    const invalid = (selector, message) => {
      const field = root.querySelector(selector);
      const error = root.querySelector('#draft-error');
      error.hidden = false;
      error.textContent = message;
      for (let parent = field.parentElement; parent; parent = parent.parentElement) {
        if (parent.matches('details')) parent.open = true;
      }
      if (field.matches('input')) field.setAttribute('aria-invalid', 'true');
      field.focus();
    };
    const temporaryName = activeWorkout?.temporary ? activeWorkout.name : '';
    const name = draft.name.trim() || (editor.target === 'plan' ? '' : temporaryName || '临时训练');
    if (!name) return invalid('#plan-name', '请填写计划名称。');
    if (!draft.exercises.length) return invalid('[data-action="add-draft"]', '请先添加一个动作。');
    for (const [index, item] of draft.exercises.entries()) {
      if (!item.name.trim()) return invalid(`#draft-name-${index}`, '请填写动作名称。');
      const field = name => `[data-draft="${index}"][data-field="${name}"]`;
      if (root.querySelector(field('rest')).validity.badInput || item.rest != null && (!Number.isInteger(item.rest) || item.rest < 0 || item.rest > maxRest)) {
        return invalid(field('rest'), `组间休息请输入 0 至 ${maxRest} 秒的整数。`);
      }
      if (item.progression) {
        const entry = `[data-action="open-progression"][data-index="${index}"]`;
        try {
          progression.validate(item.progression, true);
          progression.prescription(item.progression);
          progression.prescription(item.progression, item.progression.stages.length * 2 - 1);
          const warmups = item.rows.filter(row => row.type === 'warmup');
          if (item.progression.stages.some(stage => warmups.length + stage.sets > 20)
            || warmups.some(row => row.weight != null && (!Number.isFinite(row.weight) || row.weight < 0 || row.weight > 1000) || row.reps != null && (!Number.isInteger(row.reps) || row.reps < 1 || row.reps > 200))) throw new Error('请先核对原计划的热身组，再设置周期。');
        } catch (error) { return invalid(entry, error.message); }
        if (!item.progression.confirmed) return invalid(entry, '请打开递增规则，核对后应用。');
        continue;
      }
      for (const [set, row] of item.rows.entries()) {
        const wEl = root.querySelector(`${field('weight')}[data-set="${set}"]`) || root.querySelector(`[data-draft-compact="${index}"][data-field="weight"]`);
        const rEl = root.querySelector(`${field('reps')}[data-set="${set}"]`) || root.querySelector(`[data-draft-compact="${index}"][data-field="reps"]`);
        if (wEl?.validity.badInput || row.weight != null && (!Number.isFinite(row.weight) || row.weight < 0 || row.weight > 1000)) {
          return invalid(wEl ? (wEl.hasAttribute('data-draft-compact') ? `[data-draft-compact="${index}"][data-field="weight"]` : `${field('weight')}[data-set="${set}"]`) : `#draft-name-${index}`, `第 ${set + 1} 组重量须在 0 至 1000 kg 之间。`);
        }
        if (rEl?.validity.badInput || row.reps != null && (!Number.isInteger(row.reps) || row.reps < 1 || row.reps > 200)) {
          return invalid(rEl ? (rEl.hasAttribute('data-draft-compact') ? `[data-draft-compact="${index}"][data-field="reps"]` : `${field('reps')}[data-set="${set}"]`) : `#draft-name-${index}`, `第 ${set + 1} 组次数可留空，填写时须为 1 至 200 的整数。`);
        }
      }
    }
    const exercises = draft.exercises.map(item => {
      const base = { ...exerciseIdentity(item), sets: item.rows.length, rest: item.rest };
      if (item.progression) {
        const rule = structuredClone(item.progression);
        const target = progression.prescription(rule);
        const warmups = item.rows.filter(row => row.type === 'warmup');
        return { ...base, progression: rule, sets: warmups.length + target.sets, weight: target.weight, reps: target.minReps ?? target.reps,
          ...(warmups.length ? { setsList: [...warmups, ...Array.from({ length: target.sets }, () => ({ type: 'normal', weight: target.weight, reps: target.minReps ?? target.reps }))] } : {}) };
      }
      const first = item.rows[0];
      return item.rows.every(row => row.weight === first.weight && row.reps === first.reps && row.type === first.type)
        ? { ...base, ...first } : { ...base, perSet: true, setsList: item.rows };
    });
    const plan = { id: draft.id || data.newId(), name, part: '自定义计划', exercises, updatedAt: new Date().toISOString() };
    if (editor.target === 'start-temporary' && !activeWorkout?.temporary) {
      startTraining(plan, true);
      return;
    }
    const nextActions = rememberCustomActions(exercises);
    if (editor.target === 'temporary' || editor.target === 'start-temporary') {
      const workout = activeWorkout;
      const nextWorkout = { ...workout, name: plan.name, cursor: null, exercises: [...workout.exercises, ...plan.exercises.map(exercise => ({ ...exercise, rows: planRowSpec(exercise).map(spec => ({ ...data.normalizeRow(spec), done: false, source: 'plan' })) }))] };
      autoStartTempClock(nextWorkout);
      if (!persist({ activeWorkout: nextWorkout, customActions: nextActions })) return;
      session = Object.assign(workout, nextWorkout);
      customActions = nextActions;
      editor = null;
      openModal('training');
      return;
    }
    const nextPlans = draft.id ? plans.map(item => item.id === draft.id ? plan : item) : [plan, ...plans];
    if (!persist({ plans: nextPlans, customActions: nextActions })) return;
    plans = nextPlans;
    customActions = nextActions;
    clearPlanDraft();
    editor = null;
    closeModal();
    page = 'train';
    render();
    toast('计划已保存');
  }

  root.addEventListener('submit', event => {
    if (event.target.id !== 'strength-form') return;
    event.preventDefault();
    updateStrengthForm(true);
    if (modal.strengthCalculated && document.activeElement?.matches('[data-strength-field]')) document.activeElement.blur();
  });

  root.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing || !event.target.matches('[data-strength-field]')) return;
    const form = event.target.form;
    const inputs = [...form.querySelectorAll('[data-strength-field]')];
    const next = inputs[inputs.indexOf(event.target) + 1];
    event.preventDefault();
    if (next) next.focus();
    else if (!form.querySelector('[type="submit"]').disabled) form.requestSubmit();
    else event.target.blur();
  });

  root.addEventListener('input', event => {
    const element = event.target;
    if (element.dataset.progressionField) {
      const index = Number(element.dataset.index);
      const item = modal.item;
      const field = element.dataset.progressionField;
      const target = element.dataset.stage == null ? item.progression : item.progression.stages[Number(element.dataset.stage)];
      let value = Number.isFinite(element.valueAsNumber) ? element.valueAsNumber : null;
      if (element.hasAttribute('data-progression-absolute')) {
        const stageIdx = Number(element.dataset.stage);
        if (stageIdx === 0) {
          const oldBase = item.progression.baseWeight;
          item.progression.baseWeight = value;
          item.progression.stages[0].weightOffset = 0;
          if (oldBase != null && value != null) {
            item.progression.stages.forEach((st, i) => {
              if (i > 0 && st.weightOffset != null) st.weightOffset = Math.round((oldBase + st.weightOffset - value) * 1000) / 1000;
            });
          }
          editProgression(item);
          element.removeAttribute('aria-invalid');
          root.querySelector('#rule-error').hidden = true;
          refreshProgressionPreview(index);
          return;
        }
        if (value != null) {
          if (item.progression.baseWeight == null) { item.progression.baseWeight = value; value = 0; }
          else value = Math.round((value - item.progression.baseWeight) * 1000) / 1000;
        }
      }
      if (target[field] === value) return;
      target[field] = value;
      if (field === 'minReps' && item.progression.resetReps == null) {
        root.querySelector('[data-progression-field="resetReps"]').value = value ?? '';
      }
      if (field === 'baseWeight') {
        root.querySelectorAll('[data-progression-absolute]').forEach(input => {
          const offset = item.progression.stages[Number(input.dataset.stage)].weightOffset;
          input.value = value == null || offset == null ? '' : Math.round((value + offset) * 1000) / 1000;
        });
      }
      editProgression(item);
      element.removeAttribute('aria-invalid');
      root.querySelector('#rule-error').hidden = true;
      refreshProgressionPreview(index);
      return;
    }
    if (element.dataset.strengthField) {
      modal.strengthDraft[element.dataset.strengthField] = element.value;
      updateStrengthForm(false);
      return;
    }
    if (element.id === 'picker-search' && !event.isComposing) updatePicker(element.value);
    if (element.id === 'plan-name') { editor.draft.name = element.value; rememberPlanDraft(); }
    if (element.id === 'ai-input') {
      editor.prompt = element.value;
      if (editor.localOnly) {
        editor.localOnly = false;
        root.querySelector('[data-action="generate"]').innerHTML = `${icon('spark')}整理为可编辑草稿`;
      }
      rememberPlanDraft();
    }
    if (element.id === 'resolve-search' && !event.isComposing) {
      modal.query = element.value;
      root.querySelector('#resolve-results').innerHTML = resolutionOptions();
    }
    if (element.matches('[aria-invalid="true"]') && element.closest('.plan-editor-sheet')) {
      element.removeAttribute('aria-invalid');
      root.querySelector('#draft-error').hidden = true;
    }
    if (element.id === 'library-search') {
      discoverState.query = element.value;
      const clearBtn = root.querySelector('.feature-search .picker-clear');
      if (clearBtn) clearBtn.hidden = !element.value;
      refreshDiscover();
    }
    if (element.id === 'record-name' && modal?.type === 'training') session.name = element.value;
    if (element.dataset.exerciseRest != null) {
      session.exercises[Number(element.dataset.exerciseRest)].rest = element.value === '' ? null : Number(element.value);
      if (session === activeWorkout) persist();
    }
    if (element.dataset.draftCompact != null) {
      const idx = Number(element.dataset.draftCompact);
      const draft = editor.draft.exercises[idx];
      const field = element.dataset.field;
      const val = element.value === '' ? null : Number(element.value);
      if (field === 'sets') {
        if (Number.isInteger(val) && val >= 1 && val <= 20) {
          const base = draft.rows[0] || { weight: null, reps: null, type: 'normal' };
          draft.rows = Array.from({ length: val }, () => ({ ...base }));
        }
      } else {
        draft.rows.forEach(row => { row[field] = val; });
      }
      rememberPlanDraft();
    }
    if (element.dataset.draft != null) {
      const draft = editor.draft.exercises[Number(element.dataset.draft)];
      const field = element.dataset.field;
      if (element.dataset.set != null) {
        draft.rows[Number(element.dataset.set)][field] = element.value === '' ? null : Number(element.value);
        const preview = element.closest('.draft').querySelector(`[data-load-preview="${element.dataset.set}"]`);
        if (preview) preview.textContent = data.loadDescription(draft,draft.rows[Number(element.dataset.set)].weight);
      } else if (field === 'name') {
        if (data.key(draft.name) !== data.key(element.value)) {
          draft.actionId = null;
          if (draft.progression) {
            draft.progression.confirmed = draft.progression.origin === 'manual';
            const confirmation = element.closest('.draft').querySelector('[data-progression-confirm]');
            if (confirmation) confirmation.checked = false;
          }
          delete draft.candidateIds;
          element.closest('.draft').querySelector('.draft-action-status').hidden = true;
        }
        draft.name = element.value;
      } else draft[field] = element.value === '' ? null : Number(element.value);
      rememberPlanDraft();
    }
    if (element.dataset.session != null) {
      const index = Number(element.dataset.session);
      const set = Number(element.dataset.row);
      const row = session.exercises[index].rows[set];
      const field = element.dataset.field;
      row[field] = ['type', 'note'].includes(field) ? element.value : element.value === '' ? null : Number(element.value);
      if (['type', 'note', 'rpe'].includes(field)) {
        if (row.done) row.confirmedValues = flow.validSet(row) ? { weight: row.weight, reps: row.reps } : null;
        refreshWorkout();
        if (session === activeWorkout) persist();
        return;
      }
      if (session.editingHistory) {
        row.confirmedValues = { weight: row.weight, reps: row.reps };
        return;
      }
      row.source = 'edited';
      row.changed = true;
      row.skipped = false;
      row.confirmedValues = row.done && flow.validSet(row) ? { weight: row.weight, reps: row.reps } : null;
      refreshWorkout();
      if (session === activeWorkout) persist();
    }
  });

  root.addEventListener('compositionend', event => {
    if (event.target.id === 'picker-search' && libraryState.query !== event.target.value) updatePicker(event.target.value);
    if (event.target.id === 'resolve-search') {
      modal.query = event.target.value;
      root.querySelector('#resolve-results').innerHTML = resolutionOptions();
    }
  });

  root.addEventListener('change', event => {
    const input = event.target;
    if (input.matches('[data-progression-advance], [data-progression-easy]')) {
      const index = Number(input.dataset.progressionAdvance ?? input.dataset.progressionEasy);
      const item = modal.item;
      if (input.hasAttribute('data-progression-easy')) {
        item.progression.requireEasy = input.checked;
        const details = root.querySelector('#rule-help');
        const helpOpen = details.open;
        editProgression(item);
        renderModal();
        root.querySelector('#rule-help').open = helpOpen;
        root.querySelector('[data-progression-easy]').focus({ preventScroll: true });
      } else {
        item.progression.advanceOn = input.value;
        editProgression(item);
        refreshProgressionPreview(index);
      }
      return;
    }
    if (input.id === 'custom-action-muscle' && modal?.type === 'action-detail') {
      const updated = { ...modal.item, primaryMuscle: input.value };
      const nextActions = customActions.map(item => item.id === updated.id ? updated : item);
      if (!persist({ customActions: nextActions })) return;
      customActions = nextActions;
      modal.item = updated;
      renderModal();
      toast(updated.primaryMuscle ? `已归类到「${updated.primaryMuscle}」` : '已清除肌群分类');
      return;
    }
    if (input.matches('[data-load-variant], [data-load-body]')) {
      const draft = input.dataset.loadScope === 'draft';
      const exercise = (draft ? editor.draft : session).exercises[Number(input.dataset.index)];
      if (input.hasAttribute('data-load-variant')) {
        const item = data.library.find(item => item.id === input.value);
        if (!item) return;
        const wasAssisted = data.assisted(exercise);
        Object.assign(exercise,{ name: item.name, actionId: item.id });
        if (!draft) delete exercise.progressionRun;
        delete exercise.candidateIds;
        if (data.assisted(exercise) && !wasAssisted) exercise.bodyWeight = recentBodyWeight();
        if (!data.assisted(exercise)) delete exercise.bodyWeight;
        if (!draft) exercise.rows.forEach(row => { row.previous = null; });
      } else {
        if (!input.validity.valid) { input.reportValidity(); input.value = exercise.bodyWeight ?? ''; return; }
        exercise.bodyWeight = input.value === '' ? null : Number(input.value);
        if (draft) {
          input.closest('.draft').querySelectorAll('[data-load-preview]').forEach(el => {
            el.textContent = data.loadDescription(exercise,exercise.rows[Number(el.dataset.loadPreview)].weight);
          });
          rememberPlanDraft();
        } else {
          refreshWorkout();
          if (session === activeWorkout) persist();
        }
        return;
      }
      if (draft) rememberPlanDraft(); else if (session === activeWorkout) persist();
      renderModal();
      return;
    }
    if (event.target.id === 'step-action') { modal.stepActionId = event.target.value; renderModal(); root.querySelector('#step-action').focus({ preventScroll: true }); return; }
    if (event.target.id === 'resolve-update-plan') modal.updatePlan = event.target.checked;
    if (event.target.id === 'library-muscle' || event.target.id === 'library-equipment') {
      discoverState[event.target.id === 'library-muscle' ? 'muscle' : 'equipment'] = event.target.value;
      refreshDiscover();
    }
    if (event.target.id === 'weight-step' && modal?.type === 'settings') {
      const input = event.target;
      if (!input.checkValidity()) { input.reportValidity(); return; }
      const actionId = root.querySelector('#step-action').value;
      const weightSteps = { ...settings.weightSteps };
      if (input.value === '') delete weightSteps[actionId];
      else weightSteps[actionId] = input.valueAsNumber;
      const updated = { ...settings, weightSteps };
      if (!persist({ settings: updated })) return;
      settings = updated;
      renderModal();
      toast(input.value === '' ? '已恢复默认档位' : `已自动保存档位 ${input.valueAsNumber} kg`);
      return;
    }
    if (event.target.id === 'insight-action') { insightState.actionId = event.target.value; renderModal(); }
    if (event.target.id === 'saved-strength-action') { insightState.strengthActionId = event.target.value; renderModal(); root.querySelector('#saved-strength-action').focus({ preventScroll: true }); }
    if (event.target.id === 'import-data') importBackup(event.target.files[0]);
    if (event.target.id === 'backfill-plan') {
      const selected = plans.find(plan => plan.id === event.target.value);
      if (selected) root.querySelector('#record-name').value = selected.name;
    }
    if (event.target.id === 'calendar-month' && /^\d{4}-(0[1-9]|1[0-2])$/.test(event.target.value)) { calendar.date = `${event.target.value}-01`; render(); }
    if (event.target.id === 'calendar-year') {
      const year = Number(event.target.value);
      if (Number.isInteger(year) && year >= 1970 && year <= 2100) { calendar.date = `${year}-01-01`; render(); }
      else toast('请输入 1970 至 2100 之间的年份');
    }
  });

  let longPressTimer = null;
  let longPressTriggered = false;
  root.addEventListener('pointerdown', event => {
    if (event.target.closest('[data-action="instant-quick"], [data-action="plan-menu"], [data-action="edit-plan"]')) return;
    const card = event.target.closest('[data-action="start"][data-plan-id]');
    if (!card) return;
    longPressTriggered = false;
    longPressTimer = setTimeout(() => {
      longPressTriggered = true;
      const plan = plans.find(item => item.id === card.dataset.planId);
      if (plan) { if (navigator.vibrate) navigator.vibrate(10); openModal('plan', { plan }); }
      longPressTimer = null;
    }, 500);
  });
  ['pointerup', 'pointermove', 'pointercancel', 'pointerleave'].forEach(type => {
    root.addEventListener(type, () => { if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; } });
  });

  root.addEventListener('click', event => {
    if (longPressTriggered) { longPressTriggered = false; return; }
    if (confirmation) return;
    const nav = event.target.closest('[data-nav]');
    if (nav) {
      if (modal) return;
      const selection = root.querySelector('.nav-selection');
      const from = ['train', 'discover', 'profile'].indexOf(page === 'calendar' ? 'profile' : page);
      page = nav.dataset.nav;
      render(true);
      if (selection && !reducedMotion()) {
        const to = ['train', 'discover', 'profile'].indexOf(page);
        root.querySelector('.nav-selection').animate([{ transform: `translateX(${from * 100}%)` }, { transform: `translateX(${to * 100}%)` }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
      }
      window.scrollTo(0, 0);
      return;
    }
    if (event.target.classList.contains('modal-backdrop')) { requestDismiss(); return; }
    if (modal?.type === 'training') {
      const weightInput = event.target.closest('[data-set-input][data-field="weight"]');
      if (weightInput) {
        const key = `${weightInput.dataset.session}:${weightInput.dataset.row}`;
        nudgeKey = nudgeKey === key ? null : key;
        syncNudge();
      } else if (nudgeKey && !event.target.closest('.wr-weight-steps')) {
        nudgeKey = null;
        syncNudge();
      }
    }
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    if (modal?.type === 'create' && editor.busy && action !== 'close') return;
    const id = button.dataset.id;
    const plan = plans.find(item => item.id === id);
    const record = history.find(item => item.id === id);
    switch (action) {
      case 'close': requestDismiss(); break;
      case 'create': createEditor(); break;
      case 'edit-plan': if (plan) createEditor(plan.exercises, plan.name, plan.id); break;
      case 'plan-menu': if (plan) openModal('plan-menu', { plan }); break;
      case 'copy-plan': if (plan) createEditor(structuredClone(plan.exercises).map(exercise => exercise.progression ? { ...exercise, progression: { ...exercise.progression, id: data.newId(), cursor: 0, confirmed: false } } : exercise), `${plan.name} 副本`); break;
      case 'open-progression':
      case 'draft-action-history': {
        const index = Number(button.dataset.index);
        const item = structuredClone(editor.draft.exercises[index]);
        const parentScroll = root.querySelector('.plan-editor-sheet .sheet-content').scrollTop;
        if (action === 'open-progression' && !item.progression) configureProgression(item, 'performance');
        openModal(action === 'open-progression' ? 'progression-rule' : action, { index, item, parentScroll });
        break;
      }
      case 'progression-help': {
        const help = root.querySelector('#rule-help');
        help.open = !help.open;
        if (help.open) help.scrollIntoView({ block: 'nearest' });
        break;
      }
      case 'apply-progression': {
        const { index, item } = modal;
        const error = root.querySelector('#rule-error');
        const invalid = root.querySelector('[data-progression-field]:invalid');
        try {
          if (invalid) throw new Error('请填写完整的递增参数，并核对数值范围。');
          const rule = progression.validate(item.progression, true);
          progression.prescription(rule);
          progression.prescription(rule, rule.stages.length * 2 - 1);
          const warmups = item.rows.filter(row => row.type === 'warmup').length;
          if (rule.stages.some(stage => stage.sets + warmups > 20)) throw new Error('热身组和正式组合计最多 20 组。');
          rule.confirmed = true;
          editor.draft.exercises[index].progression = rule;
          returnToPlanEditor();
        } catch (problem) {
          error.hidden = false;
          error.textContent = problem.message;
          if (invalid) {
            invalid.setAttribute('aria-invalid', 'true');
            invalid.focus();
          }
        }
        break;
      }
      case 'progression-mode': {
        const item = modal.item;
        const mode = button.dataset.mode;
        if (progressionMode(item.progression) === mode) break;
        configureProgression(item, mode);
        renderModal();
        break;
      }
      case 'apply-rule-preset': {
        const presets = [
          { label: '增肌 8–12次', minReps: 8, reps: 12, delta: 2.5 },
          { label: '力量 5–8次', minReps: 5, reps: 8, delta: 2.5 },
          { label: '轻量 10–15次', minReps: 10, reps: 15, delta: 1.25 },
        ];
        const p = presets[Number(button.dataset.preset)];
        if (!p || !modal?.item?.progression) break;
        const rule = modal.item.progression;
        rule.minReps = p.minReps;
        rule.stages[0].reps = p.reps;
        rule.resetReps = p.minReps;
        rule.cycleWeightDelta = data.assisted(modal.item) ? -p.delta : p.delta;
        editProgression(modal.item);
        renderModal();
        toast(`已应用「${p.label}」策略`);
        break;
      }
      case 'toggle-draft-perset': {
        const index = Number(button.dataset.index);
        const item = editor.draft.exercises[index];
        item.perSetEdit = !item.perSetEdit;
        renderModal();
        break;
      }
      case 'set-exercise-feeling': {
        const idx = Number(button.dataset.index);
        const val = button.dataset.feeling;
        const exercise = session?.exercises[idx];
        if (!exercise || !review.feelings[val]) break;
        exercise.feeling = exercise.feeling === val ? null : val;
        if (session === activeWorkout) persist();
        refreshWorkout();
        break;
      }
      case 'rate-record-exercise': {
        const idx = Number(button.dataset.index);
        const val = button.dataset.feeling;
        const rec = modal?.record;
        if (!rec || !rec.exercises?.[idx] || !review.feelings[val]) break;
        const updatedExercises = rec.exercises.map((ex, i) => i === idx ? { ...ex, feeling: val } : ex);
        let updated = { ...rec, exercises: updatedExercises };
        let nextPlans = plans;
        if (canUpdatePlanFromRecord(updated) && updatedExercises[idx].progressionRun?.rule.mode === 'performance') {
          const rated = progression.rate(nextPlans, updated, val);
          updated = rated.record;
          nextPlans = rated.plans;
        }
        updated.review = buildRecordReview(updated, nextPlans, updated.review?.condition || null);
        const nextHistory = history.map(item => item.id === updated.id ? updated : item);
        if (!persist({ history: nextHistory, plans: nextPlans })) break;
        plans = nextPlans;
        history = nextHistory;
        modal.record = updated;
        renderModal();
        break;
      }
      case 'set-row-rpe': {
        const idx = Number(button.dataset.index), r = Number(button.dataset.row), val = Number(button.dataset.rpe);
        const row = session.exercises[idx].rows[r];
        row.rpe = row.rpe === val ? null : val;
        if (session === activeWorkout) persist();
        renderModal();
        break;
      }
      case 'quick-weight-step': {
        const stepVal = Number(button.dataset.step);
        const actionId = root.querySelector('#step-action').value;
        const weightSteps = { ...settings.weightSteps, [actionId]: stepVal };
        const updated = { ...settings, weightSteps };
        if (!persist({ settings: updated })) break;
        settings = updated;
        renderModal();
        toast(`已设为 ${stepVal} kg`);
        break;
      }
      case 'quick-strength-action': {
        const name = button.dataset.name;
        if (!name || !modal?.strengthDraft) break;
        modal.strengthDraft.name = name;
        renderModal();
        root.querySelector('#strength-weight')?.focus({ preventScroll: true });
        break;
      }
      case 'add-progression-stage':
      case 'remove-progression-stage': {
        const item = modal.item;
        const stages = item.progression.stages;
        if (action === 'add-progression-stage') {
          if (stages.length >= 12) break;
          stages.push({ ...stages.at(-1) });
        } else {
          if (stages.length === 1) break;
          stages.splice(Number(button.dataset.stage), 1);
        }
        editProgression(item);
        renderModal();
        break;
      }
      case 'remove-progression': {
        const item = editor.draft.exercises[modal.index];
        let target;
        try { if (item.progression) target = progression.prescription(item.progression); } catch { /* Keep original rows for unfinished rules. */ }
        if (target) item.rows = [...item.rows.filter(row => row.type === 'warmup'), ...Array.from({ length: target.sets }, () => ({ type: 'normal', weight: target.weight, reps: target.minReps ?? target.reps }))];
        delete item.progression;
        returnToPlanEditor();
        break;
      }
      case 'share-plan': if (plan) {
        const text = `${plan.name}\n${plan.exercises.map(exercise => `${exercise.name}：${exercise.sets} 组，${exercise.setsList?.length ? exercise.setsList.map((row, i) => `第${i + 1}组 ${row.type === 'warmup' ? '热身 ' : ''}${data.loadDescription(exercise,row.weight)} × ${row.reps}次`).join('；') : `${data.loadDescription(exercise,exercise.weight)} × ${exercise.reps}次`}${exercise.rest != null ? `，组间休息 ${exercise.rest} 秒` : ''}`).join('\n')}`;
        if (navigator.share) navigator.share({ title: plan.name, text }).catch(error => { if (error.name !== 'AbortError') toast('分享失败，请重试'); });
        else openModal('share-plan', { text });
        break;
      }
      case 'copy-share-text': {
        const text = modal?.text || '';
        if (!text) break;
        const done = () => toast('计划文本已复制到剪贴板');
        if (navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(() => {
            const box = root.querySelector('.share-text');
            if (box) { box.select(); document.execCommand('copy'); done(); }
          });
        } else {
          const box = root.querySelector('.share-text');
          if (box) { box.select(); document.execCommand('copy'); done(); }
        }
        break;
      }
      case 'delete-plan': if (plan) confirmAction('删除该计划？', '已保存的训练历史和进行中训练会保留。', '删除计划', () => {
        const nextPlans = plans.filter(item => item.id !== plan.id);
        if (!persist({ plans: nextPlans })) return;
        plans = nextPlans; closeModal(); render(); toast('计划已删除');
      }, true); break;
      case 'input-method': editor.method = button.dataset.method; renderModal(); break;
      case 'fill-ai-preset': {
        const preset = presetsForEditor()[Number(button.dataset.preset)];
        if (!preset || editor.busy) break;
        editor.prompt = preset.text;
        editor.parseError = '';
        editor.localOnly = false;
        rememberPlanDraft();
        renderModal();
        root.querySelector('[data-action="generate"]')?.focus({ preventScroll: true });
        toast(`已填入「${preset.label}」示例，点击整理即可查看效果`);
        break;
      }
      case 'generate':
        if (editor.prompt.trim() && editor.draft.exercises.length) {
          confirmAction('用整理结果替换当前动作？', '已填写的训练组将被替换。', '替换动作', generateDraft, true, '保留动作');
        } else generateDraft();
        break;
      case 'live-settings': deviceWorkout?.openLiveSettings(); break;
      case 'add-draft': openLibrary('draft'); break;
      case 'remove-draft': {
        const index = Number(button.dataset.index);
        const action = editor.draft.exercises[index];
        confirmAction(`移除${action.name || '这个动作'}？`, `该动作的 ${action.rows.length} 组计划数据将被移除。`, '移除动作', () => {
          editor.draft.exercises.splice(index, 1);
          renderModal();
          root.querySelector(`#draft-name-${index}, [data-action="add-draft"]`).focus();
        }, true);
        break;
      }
      case 'add-draft-set': {
        const index = Number(button.dataset.index);
        const rows = editor.draft.exercises[index].rows;
        if (rows.length >= 20) break;
        rows.push({ ...rows.at(-1) });
        renderModal();
        const added = root.querySelector(`[data-plan-row="${index}:${rows.length - 1}"] button`);
        added.focus({ preventScroll: true });
        added.scrollIntoView({ block: 'nearest' });
        break;
      }
      case 'remove-draft-set': {
        const index = Number(button.dataset.index), set = Number(button.dataset.row);
        const rows = editor.draft.exercises[index].rows;
        if (rows.length <= 1) break;
        rows.splice(set, 1);
        renderModal();
        const next = rows.length > 1
          ? `[data-plan-row="${index}:${Math.min(set, rows.length - 1)}"] button`
          : `[data-action="add-draft-set"][data-index="${index}"]`;
        const focus = root.querySelector(next) || root.querySelector(`[data-action="open-progression"][data-index="${index}"]`);
        focus?.focus({ preventScroll: true });
        break;
      }
      case 'save-plan': saveDraft(); break;
      case 'resolve-exercise': {
        const index = Number(button.dataset.index);
        const exercise = (modal.type === 'create' ? editor.draft.exercises : modal.record.exercises)[index];
        if (!data.isPendingAction(exercise?.actionId)) break;
        const scroller = root.querySelector('.plan-editor-sheet .sheet-content') || root.querySelector('.sheet');
        openModal('resolve-action', { origin: modal, index, exercise, query: '', updatePlan: false, scrollTop: scroller.scrollTop });
        break;
      }
      case 'resolve-to-action': {
        const item = [...data.library, ...customActions].find(entry => entry.id === id);
        if (item) resolveExercise(item);
        break;
      }
      case 'resolve-as-custom': resolveExercise(data.customAction(modal.exercise.name)); break;
      case 'plan': if (plan) openModal('plan', { plan }); break;
      case 'instant-quick': if (plan) quickComplete(plan); break;
      case 'quick-separate':
        confirmAction('另记一次训练？', '这次只保存计划名和日期，进行中训练会保留。', '确认记录', () => saveQuickRecord(modal.plan));
        break;
      case 'quick-convert': {
        const groups = activeWorkout.exercises.reduce((sum, exercise) => sum + exercise.rows.filter(row => row.done).length, 0);
        confirmAction('将本次转为快速记录？', `将清除进行中的详细进度（已完成 ${groups} 组），仅保存计划名和日期。`, '转为快速记录', () => saveQuickRecord(modal.plan, true), true, '返回');
        break;
      }
      case 'start': if (plan) startTraining(plan); break;
      case 'temporary':
        if (activeWorkout?.temporary) resumeTraining();
        else startTraining({ id: null, name: '临时训练', exercises: [] }, true);
        break;
      case 'resume-training': resumeTraining(); break;
      case 'workout-action-detail': {
        const idx = Number(button.dataset.index);
        const ex = session?.exercises[idx];
        if (!ex) break;
        trainingScroll = root.querySelector('.workout-sheet .sheet-content')?.scrollTop || 0;
        const found = [...data.library, ...customActions].find(entry => entry.id === ex.actionId) || data.customAction(ex.name, ex.actionId);
        libraryState = { ...libraryState, target: 'workout-detail' };
        openModal('action-detail', { item: found });
        break;
      }
      case 'replace-exercise': {
        const idx = Number(button.dataset.index ?? modal?.index);
        openLibrary('replace', idx);
        break;
      }
      case 'toggle-workout-clock': {
        if (!activeWorkout || session !== activeWorkout || modal?.type !== 'training') break;
        const now = Date.now();
        const prior = activeWorkout.clock;
        activeWorkout.clock = { accumulatedMs: flow.elapsedMs(activeWorkout, now), runningSince: prior.runningSince == null ? now : null };
        if (!persist()) { activeWorkout.clock = prior; break; }
        refreshWorkoutBar();
        refreshWorkout();
        root.querySelector('[data-action="toggle-workout-clock"]')?.focus({ preventScroll: true });
        break;
      }
      case 'pause-training': pauseTraining(); break;
      case 'cancel-training':
        if (session !== activeWorkout) { requestDismiss(); break; }
        confirmAction('结束并取消本次训练？', '已记录的未保存进度将被清除', '取消训练', () => {
          if (!persist({ activeWorkout: null })) return;
          stopRest(); activeWorkout = null; session = null; closeModal(); render(); toast('未保存的进度已清除');
        }, true, '继续训练');
        break;
      case 'add-exercise': trainingScroll = root.querySelector('.workout-sheet .sheet-content').scrollTop; openLibrary('session'); break;
      case 'back-training': returnToTraining(); break;
      case 'edit-exercise': trainingScroll = root.querySelector('.workout-sheet .sheet-content').scrollTop; openModal('edit-exercise', { index: Number(button.dataset.index) }); break;
      case 'save-exercise': {
        const name = root.querySelector('#exercise-name').value.trim();
        if (!name) { toast('请输入动作名称'); break; }
        const exercise = session.exercises[modal.index];
        if (data.key(name) !== data.key(exercise.name)) {
          const identity = data.matchPlanAction(name, customActions);
          if (identity.actionId !== exercise.actionId) { exercise.rows.forEach(row => { row.previous = null; }); delete exercise.progressionRun; }
          delete exercise.candidateIds;
          Object.assign(exercise, identity);
        }
        if (session === activeWorkout) persist();
        returnToTraining();
        break;
      }
      case 'delete-exercise': {
        const index = modal.index;
        confirmAction('删除本次动作？', '该动作的本次记录将被移除', '删除', () => {
          session.exercises.splice(index, 1);
          session.cursor = null;
          if (session === activeWorkout) {
            if (restTimer?.index === index) stopRest();
            else if (restTimer?.index > index) restTimer.index--;
            persist();
          }
          returnToTraining();
        }, true);
        break;
      }
      case 'remove-set': {
        const index = Number(button.dataset.index);
        const row = Number(button.dataset.row);
        confirmAction('移除当前组？', '该组的本次记录将被移除', '移除', () => {
          const exercise = session.exercises[index];
          exercise.rows.splice(row, 1);
          if (!session.editingHistory) exercise.rows.forEach((item, position) => { item.setIndex = position; });
          session.cursor = null;
          if (session === activeWorkout) {
            if (restTimer?.index === index) {
              if (restTimer.set === row) stopRest();
              else if (restTimer.set > row) restTimer.set--;
            }
            persist();
          }
          renderModal();
          const next = exercise.rows.length ? `[data-set-key="${index}:${Math.min(row, exercise.rows.length - 1)}"] .set-number` : `[data-action="add-set"][data-index="${index}"]`;
          root.querySelector(next).focus({ preventScroll: true });
        }, true);
        break;
      }
      case 'temporary-ai': createEditor([], session.name, null, 'temporary'); editor.method = 'ai'; renderModal(); break;
      case 'nudge-weight': {
        const input = button.closest('.wr-set').querySelector('[data-field="weight"]');
        if (input.validity.badInput || !input.validity.valid) { input.reportValidity(); break; }
        const value = Math.round(((input.valueAsNumber || 0) + Number(button.dataset.delta)) * 100) / 100;
        if (value < 0 || value > 1000) break;
        input.value = String(value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        button.focus({ preventScroll: true });
        break;
      }
      case 'add-set': {
        const index = Number(button.dataset.index);
        const exercise = session.exercises[index];
        if (exercise.rows.length >= 20) { toast('每个动作最多 20 组'); break; }
        const previous = exercise.rows.at(-1);
        const newSetIndex = exercise.rows.length;
        const nextIndex = Math.max(-1, ...exercise.rows.map((row, position) => row.setIndex ?? position)) + 1;
        exercise.rows.push({ ...data.normalizeRow({ weight: previous?.weight ?? null, reps: previous?.reps ?? null }), setIndex: nextIndex, done: Boolean(session.editingHistory) });
        if (!flow.currentPosition(session)) session.cursor = { index, set: newSetIndex };
        if (session === activeWorkout) persist();
        renderModal();
        const added = root.querySelector(`[data-set-key="${index}:${newSetIndex}"] .set-number`);
        added.focus({ preventScroll: true });
        added.scrollIntoView({ block: 'nearest' });
        break;
      }
      case 'dock-complete':
      case 'flow-confirm':
      case 'flow-skip': {
        const dock = action === 'dock-complete';
        if (action === 'flow-confirm' && document.activeElement?.matches?.('input, textarea, select')) document.activeElement.blur();
        const workout = dock ? activeWorkout : session;
        const index = button.dataset.index != null ? Number(button.dataset.index) : null;
        const set = button.dataset.row != null ? Number(button.dataset.row) : null;
        const exercise = index != null ? workout?.exercises[index] : null;
        const row = exercise && set != null ? exercise.rows[set] : null;
        if (!row) break;
        const previousRow = dock ? { ...row } : null;
        const previousCursor = workout.cursor;
        if (dock) {
          const current = flow.currentPosition(workout);
          if (modal || restTimer || current?.index !== index || current.set !== set) break;
          if (!flow.validSet(row)) {
            resumeTraining();
            const field = row.weight == null || row.weight < 0 || row.weight > 1000 ? 'weight' : 'reps';
            root.querySelector(`[data-session="${index}"][data-row="${set}"][data-field="${field}"]`)?.focus();
            toast('请先补齐本组的实际重量和次数');
            break;
          }
        }
        if (action !== 'flow-skip') {
          if (row.done) {
            row.done = false; row.skipped = false; row.changed = false; row.confirmedValues = null;
            if (session === activeWorkout && restTimer?.index === index && restTimer.set === set) stopRest();
          }
          else {
            if (!flow.validSet(row)) { toast('请检查重量、次数和 RPE（1–10），自重动作可填 0 kg'); break; }
            row.done = true; row.skipped = false; row.changed = false; row.confirmedValues = { weight: row.weight, reps: row.reps };
            if (workout === activeWorkout) autoStartTempClock(workout);
            if (workout === activeWorkout) {
              if (flow.currentPosition(workout)) startRest(exercise.rest ?? defaultRest, index, set);
              else stopRest();
              navigator.vibrate?.(10);
              if (data.isPR(exercise, row, history)) toast('新纪录！本组已完成');
            }
          }
        } else {
          row.done = false; row.skipped = !row.skipped; row.changed = false; row.confirmedValues = null;
          row.expanded = false;
        }
        flow.advance(workout, { index, set });
        if (workout === activeWorkout) {
          if (!persist() && dock) {
            Object.assign(row, previousRow);
            workout.cursor = previousCursor;
            stopRest();
          }
          refreshWorkoutBar();
        }
        if (action === 'flow-skip') {
          renderModal();
          root.querySelector(`[data-action="row-options"][data-index="${index}"][data-row="${set}"]`).focus({ preventScroll: true });
        } else if (!dock) refreshWorkout();
        break;
      }
      case 'finish': finishTraining(); break;
      case 'verify-exercises': {
        if (!record || !data.needsActionCheck(record)) break;
        const verified = { ...record, actionsVerified: true };
        rebuildReview(verified);
        const nextHistory = history.map(item => item.id === record.id ? verified : item);
        if (!persist({ history: nextHistory })) break;
        history = nextHistory;
        modal.record = verified;
        renderModal();
        break;
      }
      case 'strength-calculator': openModal('strength-calculator', { strengthDraft: { name: '' } }); break;
      case 'save-strength': {
        if (modal?.type !== 'strength-calculator' || !modal.strengthCalculated || modal.strengthSaved) break;
        const { entry } = strengthValues(modal.strengthDraft);
        if (!entry) break;
        const estimate = review.maxWeight(entry.actionId, entry.weight, entry.reps);
        if (estimate == null) break;
        const now = new Date();
        const next = [...strengthEntries, { ...entry, id: data.newId(), date: dateKey(now), savedAt: now.toISOString(), estimate }];
        if (!persist({ strengthEntries: next })) break;
        strengthEntries = next;
        insightState.strengthActionId = entry.actionId;
        modal.strengthSaved = true;
        updateStrengthForm(true);
        break;
      }
      case 'rate-training': {
        const feeling = button.dataset.value, record = modal?.record;
        if (modal?.type !== 'complete' || !review.feelings[feeling] || record.review?.condition === feeling) break;
        let plan = plans.find(p => p.id === record.planId);
        for (const change of record.review?.planChanges || []) plan = review.adjustPlan(plan, change, true);
        const changes = review.proposals(record, history, plan, feeling, settings.weightSteps);
        saveReview({ condition: feeling, adviceVersion: 6, weightSteps: settings.weightSteps, advice: review.nextAdvice(record, history, plan, feeling, changes, settings.weightSteps), changes: [] }, plan);
        break;
      }
      case 'review-adjust': {
        const record = modal.record;
        if (!canUpdatePlanFromRecord(record)) break;
        const result = currentAdvice(record);
        const plan = plans.find(p => p.id === record.planId);
        const choices = result.planChanges || [];
        const chosen = choices.find(c => c.actionId === id);
        const option = chosen || review.proposals(record, history, plan, result.condition, settings.weightSteps).find(c => c.actionId === id);
        if (!option) break;
        const updated = review.adjustPlan(plan, option, Boolean(chosen));
        if (!updated || updated === plan) { toast('计划目标已变更，请查看当前计划'); break; }
        const planChanges = chosen ? choices.filter(c => c.actionId !== id) : [...choices, option];
        const changes = [...planChanges, ...review.proposals(record, history, updated, result.condition, settings.weightSteps)];
        saveReview({ ...result, planChanges, weightSteps: settings.weightSteps, advice: review.nextAdvice(record, history, updated, result.condition, changes, settings.weightSteps) }, updated);
        break;
      }
      case 'temporary-to-plan': {
        const completed = modal.record;
        createEditor(completed.exercises.map(exercise => ({ ...exerciseIdentity(exercise), rest: exercise.rest, sets: exercise.rows.length, setsList: exercise.rows.map(row => ({ weight: row.weight, reps: row.reps, type: row.type })) })), completed.name);
        break;
      }
      case 'history':
        calendarOriginScroll = window.scrollY;
        calendar.date = dateKey();
        calendar.view = 'day';
        page = 'calendar';
        render(true);
        window.scrollTo(0, 0);
        break;
      case 'calendar-back': page = 'profile'; render(true); window.scrollTo(0, calendarOriginScroll); break;
      case 'calendar-view': calendar.view = button.dataset.view; render(); break;
      case 'calendar-today': calendar.date = dateKey(); calendar.view = 'day'; render(); break;
      case 'calendar-step': {
        const [year, month] = calendar.date.split('-').map(Number);
        const step = Number(button.dataset.step);
        calendar.date = dateKey(calendar.view === 'year' ? new Date(year + step, month - 1, 1) : new Date(year, month - 1 + step, 1));
        render();
        break;
      }
      case 'calendar-day': calendar.day = button.dataset.date; calendarDayScroll = 0; returnToCalendarDay(); break;
      case 'calendar-add':
        if (calendar.day <= dateKey()) { calendarDayScroll = root.querySelector('.calendar-day-list')?.scrollTop ?? calendarDayScroll; openModal('calendar-add'); }
        break;
      case 'save-backfill':
      case 'detail-backfill': {
        if (calendar.day > dateKey()) break;
        const linkedPlan = plans.find(item => item.id === root.querySelector('#backfill-plan').value);
        const name = root.querySelector('#record-name').value.trim() || linkedPlan?.name || '临时训练';
        if (action === 'detail-backfill') {
          session = { name, planId: linkedPlan?.id || null, date: calendar.day, backfill: true,
            exercises: (linkedPlan?.exercises || []).map(exercise => ({ ...data.identify(exercise, customActions), rest: exercise.rest ?? null, rows: planRowSpec(exercise).map(spec => ({ ...data.normalizeRow(spec), done: false })) })) };
          openModal('training');
        } else {
          const nextHistory = [...history, { id: data.newId(), planId: linkedPlan?.id || null, name, date: calendar.day, mode: 'quick' }];
          if (!persist({ history: nextHistory })) break;
          history = nextHistory; render(); returnToCalendarDay(); toast('训练已补记');
        }
        break;
      }
      case 'calendar-detail':
        if (record) {
          calendarDayScroll = root.querySelector('.calendar-day-list')?.scrollTop ?? calendarDayScroll;
          openModal('record', { record });
        }
        break;
      case 'supplement': if (record) { calendar.day = record.date; editRecord(record); } break;
      case 'calendar-edit': if (record) { calendar.day = record.date; if (record.mode === 'quick') openModal('calendar-quick', { record }); else editRecord(record); } break;
      case 'save-quick-name': {
        const name = root.querySelector('#record-name').value.trim() || (!modal.record.planId ? '临时训练' : '');
        if (!name) { toast('请输入计划名'); break; }
        const nextHistory = history.map(item => item.id === modal.record.id ? { ...item, name } : item);
        if (!persist({ history: nextHistory })) break;
        history = nextHistory;
        render();
        returnToCalendarDay();
        toast('记录已更新');
        break;
      }
      case 'calendar-delete':
        if (record) confirmAction('删除这次训练？', `${record.date} ${record.name}，删除后将更新日历和报表`, '删除', () => {
          const nextHistory = history.filter(item => item.id !== record.id);
          if (!persist({ history: nextHistory })) return;
          calendar.day = record.date; history = nextHistory; render(); returnToCalendarDay(); toast('训练记录已删除');
        }, true);
        break;
      case 'library-favorites': discoverState.favorite = !discoverState.favorite; refreshDiscover(); break;
      case 'library-demos': discoverState.demos = !discoverState.demos; refreshDiscover(); break;
      case 'toggle-demo': {
        const stopped = button.closest('figure').classList.toggle('paused');
        button.setAttribute('aria-pressed', String(!stopped));
        button.textContent = stopped ? '播放演示' : '暂停演示';
        break;
      }
      case 'clear-picker-search': {
        const input = root.querySelector('#picker-search');
        input.value = '';
        input.focus({ preventScroll: true });
        updatePicker('');
        break;
      }
      case 'picker-show-all':
        libraryState.showAll = !libraryState.showAll;
        updatePicker(libraryState.query);
        root.querySelector('[data-action="picker-show-all"]').focus({ preventScroll: true });
        break;
      case 'action-detail': {
        if (!modal && page === 'discover') libraryState = discoverState;
        const available = libraryState.target === 'browse' ? customActions : pickerContext().customActions;
        const item = [...data.library, ...available].find(candidate => candidate.id === id);
        if (item) {
          if (modal?.type === 'action-picker') {
            libraryState.resultScroll = root.querySelector('#picker-results').scrollTop;
            libraryState.detailId = id;
          }
          openModal('action-detail', { item });
        }
        break;
      }
      case 'select-action': {
        const item = [...data.library, ...pickerContext().customActions].find(candidate => candidate.id === id);
        if (item) chooseAction(item);
        break;
      }
      case 'create-picker-action': {
        const name = root.querySelector('#picker-search').value.trim();
        if (name) chooseAction(data.action(name, pickerContext().customActions) || data.customAction(name));
        break;
      }
      case 'clear-library-search': {
        discoverState.query = '';
        const input = root.querySelector('#library-search');
        if (input) { input.value = ''; input.focus({ preventScroll: true }); }
        const clearBtn = root.querySelector('.feature-search .picker-clear');
        if (clearBtn) clearBtn.hidden = true;
        refreshDiscover();
        break;
      }
      case 'open-custom-action-sheet':
        libraryState = discoverState;
        openModal('create-custom-action', { initialName: '' });
        root.querySelector('#custom-action-name')?.focus();
        break;
      case 'create-discover-query-action': {
        libraryState = discoverState;
        const name = discoverState.query.trim();
        if (!name) break;
        const item = data.action(name, customActions) || data.customAction(name);
        const nextActions = rememberCustomActions([{ actionId: item.id, name: item.name }]);
        if (!persist({ customActions: nextActions })) break;
        customActions = nextActions;
        discoverState.query = '';
        render();
        chooseAction(item);
        toast(`已创建自定义动作「${item.name}」`);
        break;
      }
      case 'create-custom-action': {
        libraryState = discoverState;
        const name = root.querySelector('#custom-action-name').value.trim();
        if (!name) { toast('请输入动作名称'); break; }
        const muscle = root.querySelector('#custom-action-new-muscle')?.value || '';
        const existing = data.action(name, customActions);
        const item = existing || { ...data.customAction(name), primaryMuscle: muscle };
        const nextActions = existing ? customActions : [...customActions, item];
        if (!persist({ customActions: nextActions })) break;
        customActions = nextActions;
        closeModal();
        render();
        chooseAction(item);
        toast(existing ? `动作库已有「${item.name}」` : `已创建「${item.name}」`);
        break;
      }
      case 'delete-custom-action': {
        const target = customActions.find(item => item.id === id);
        if (!target) break;
        confirmAction(`删除「${target.name}」？`, '将从自定义动作库移除，已保存的历史训练记录不受影响。', '删除动作', () => {
          const nextActions = customActions.filter(item => item.id !== id);
          const nextFavorites = favorites.filter(fav => fav !== id);
          if (!persist({ customActions: nextActions, favorites: nextFavorites })) return;
          customActions = nextActions;
          favorites = nextFavorites;
          closeModal();
          refreshDiscover();
          toast(`已删除「${target.name}」`);
        }, true);
        break;
      }
      case 'favorite-action': favorites = favorites.includes(id) ? favorites.filter(value => value !== id) : [...favorites, id]; persist(); renderModal(); break;
      case 'reduce-rest': adjustRest(-restStep); break;
      case 'extend-rest': adjustRest(restStep); break;
      case 'skip-rest': if (restTimer) { stopRest(); persist(); refreshWorkoutBar(); } break;
      case 'set-exercise-rest': {
        const exercise = session.exercises[Number(button.dataset.index)];
        exercise.rest = Number(button.dataset.seconds);
        exercise.restCustom = false;
        if (session === activeWorkout) persist();
        renderModal();
        break;
      }
      case 'custom-exercise-rest': {
        const index = Number(button.dataset.index);
        session.exercises[index].restCustom = true;
        renderModal();
        root.querySelector(`[data-exercise-rest="${index}"]`)?.focus({ preventScroll: true });
        break;
      }
      case 'restore-previous': {
        const row = session.exercises[Number(button.dataset.index)].rows[Number(button.dataset.row)];
        if (row.previous) {
          Object.assign(row, row.previous, { skipped: false, source: 'history', confirmedValues: row.done ? { ...row.previous } : null });
          if (session === activeWorkout) persist();
          renderModal();
          root.querySelector(`[data-action="restore-previous"][data-index="${button.dataset.index}"][data-row="${button.dataset.row}"]`)?.focus({ preventScroll: true });
        }
        break;
      }
      case 'row-options': {
        const row = session.exercises[Number(button.dataset.index)].rows[Number(button.dataset.row)];
        row.expanded = !row.expanded;
        renderModal();
        root.querySelector(`[data-action="row-options"][data-index="${button.dataset.index}"][data-row="${button.dataset.row}"]`).focus({ preventScroll: true });
        if (row.expanded) root.querySelector(`[data-set-key="${button.dataset.index}:${button.dataset.row}"] .row-options`)?.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
        break;
      }
      case 'insights': openModal('insights'); break;
      case 'insight-period': insightState.period = button.dataset.value; renderModal(); break;
      case 'body': openModal('body'); break;
      case 'save-body': saveBody(); break;
      case 'delete-body': confirmAction('删除身体记录？', '此条身体数据与进度照片将被删除', '删除', () => {
        const nextEntries = bodyEntries.filter(item => item.id !== id);
        if (!persist({ bodyEntries: nextEntries })) return;
        bodyEntries = nextEntries;
        renderModal();
      }, true); break;
      case 'settings': openModal('settings'); break;
      case 'save-weight-step': {
        const input = root.querySelector('#weight-step');
        if (!input.checkValidity()) { input.reportValidity(); break; }
        const id = root.querySelector('#step-action').value;
        const weightSteps = { ...settings.weightSteps };
        if (input.value === '') delete weightSteps[id];
        else weightSteps[id] = input.valueAsNumber;
        const updated = { ...settings, weightSteps };
        if (!persist({settings: updated})) break;
        settings = updated;
        toast('已保存该动作的调重档位');
        break;
      }
      case 'toggle-setting': {
        const key = button.dataset.key;
        const nextSettings = { ...settings, [key]: !settings[key] };
        if (!persist({ settings: nextSettings })) break;
        settings = nextSettings;
        render();
        root.querySelector(`[data-key="${key}"]`)?.focus({ preventScroll: true });
        break;
      }
      case 'data-settings': openModal('data-settings'); break;
      case 'reset-demo-data':
        confirmAction('恢复示例记录？', '将恢复内置的 4 条近期训练记录与 1RM 趋势数据。', '恢复', () => {
          const seed = createDemoSeed();
          if (!persist({ plans: seed.plans, history: seed.history, activeWorkout: null, customActions: [], favorites: [], bodyEntries: [], strengthEntries: seed.strengthEntries })) return;
          stopRest(); plans = seed.plans; history = seed.history; activeWorkout = null; session = null; customActions = []; favorites = []; bodyEntries = []; strengthEntries = seed.strengthEntries;
          closeModal(); render(); toast('已恢复示例记录');
        });
        break;
      case 'clear-all-data':
        confirmAction('清空全部训练记录？', '将清除所有训练历史、自定义动作与进行中训练，仅保留默认计划。', '清空记录', () => {
          const freshPlans = initialPlans.map(plan => ({ ...plan, exercises: plan.exercises.map(exercise => data.identify(exercise)) }));
          if (!persist({ plans: freshPlans, history: [], activeWorkout: null, customActions: [], favorites: [], bodyEntries: [], strengthEntries: [] })) return;
          stopRest(); plans = freshPlans; history = []; activeWorkout = null; session = null; customActions = []; favorites = []; bodyEntries = []; strengthEntries = [];
          closeModal(); render(); toast('已清空训练记录');
        }, true);
        break;
      case 'append-backup': appendBackup(modal.backup); break;
      case 'restore-backup': restoreBackup(modal.backup); break;
      case 'export-data': {
        const contents = JSON.stringify({ ...stored, schemaVersion: 3, exportedAt: new Date().toISOString(), plans, history, activeWorkout, customActions, favorites, bodyEntries, strengthEntries, settings }, null, 2);
        const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }));
        const link = document.createElement('a'); link.href = url; link.download = `简炼备份-${dateKey()}.json`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        break;
      }
      case 'export-csv': {
        const lines = [['日期', '计划', '动作', '组', '重量或估算负荷(kg)', '次数', 'RPE', '备注', '辅助(kg)', '本次体重(kg)', '组类型']];
        history.filter(item => item.mode === 'detail').forEach(item => item.exercises.forEach(exercise => exercise.rows.forEach((row, i) => lines.push([item.date, item.name, exercise.name, i + 1, data.effectiveLoad(exercise,row.weight) ?? '', row.reps ?? '', row.rpe ?? '', row.note ?? '', data.assisted(exercise) ? row.weight : '', exercise.bodyWeight ?? '', data.types[row.type || 'normal']]))));
        const csv = lines.map(line => line.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
        const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
        const link = document.createElement('a'); link.href = url; link.download = `简炼记录-${dateKey()}.csv`; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        break;
      }
    }
  });

  document.addEventListener('keydown', event => {
    if (!modal || confirmation) return;
    if (event.key === 'Enter' && event.target.id === 'picker-search' && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      root.querySelector('.picker-select, .picker-custom-button')?.focus();
      return;
    }
    if (event.key === 'Enter' && event.target.matches('[data-set-input]') && !event.isComposing) {
      event.preventDefault();
      const inputs = [...root.querySelectorAll('.sheet [data-set-input]')];
      const next = inputs[inputs.indexOf(event.target) + 1];
      if (next) next.focus();
      else event.target.blur();
      return;
    }
    if (event.key === 'Escape') { event.preventDefault(); requestDismiss(); return; }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(root.querySelectorAll('.sheet button, .sheet input, .sheet textarea, .sheet select')).filter(element => !element.disabled && !element.closest('[hidden]'));
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement.classList.contains('sheet'))) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  });

  render();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { syncDeviceWorkout(); updateElapsed(); updateRest(); } });
  if (restTimer) { updateRest(); if (restTimer) restInterval = setInterval(updateRest, 250); }
  if (storageIssue) toast('历史存储读取失败，原始内容已保留，请先检查浏览器数据');
})();
