(() => {
  const definitions = [
    ['lat-pulldown', '高位下拉', '背部', ['肱二头肌'], '器械', ['下拉']],
    ['cable-row', '坐姿划船', '背部', ['肱二头肌'], '绳索', ['坐姿绳索划船']],
    ['bench-press', '杠铃卧推', '胸部', ['肩部', '肱三头肌'], '杠铃', ['卧推', '平板卧推', '杠铃平板卧推', 'Bench Press']],
    ['squat', '深蹲', '腿部', ['臀部'], '杠铃', ['杠铃深蹲']],
    ['rdl', '罗马尼亚硬拉', '腿部', ['臀部', '背部'], '杠铃', []],
    ['curl', '哑铃弯举', '肱二头肌', [], '哑铃', ['弯举']],
    ['lateral-raise', '哑铃侧平举', '肩部', [], '哑铃', ['侧平举']],
    ['crunch', '卷腹', '核心', [], '自重', []],
    ['leg-raise', '仰卧交替抬腿', '核心', [], '自重', ['抬腿']],
    ['pullup', '引体向上', '背部', ['肱二头肌'], '自重', ['引体']],
    ['pushup', '俯卧撑', '胸部', ['肱三头肌'], '自重', []],
    ['goblet-squat', '高脚杯深蹲', '腿部', ['臀部'], '哑铃', []],
    ['dumbbell-row', '哑铃划船', '背部', ['肱二头肌'], '哑铃', []],
    ['shoulder-press', '哑铃推举', '肩部', ['肱三头肌'], '哑铃', []],
    ['barbell-overhead-press', '杠铃肩上推举', '肩部', ['肱三头肌'], '杠铃', ['站姿杠铃推举', '站姿杠铃肩推', '杠铃过头推举']],
    ['machine-chest-press', '胸推机', '胸部', ['肩部', '肱三头肌'], '器械', ['器械推胸', '坐姿推胸机', '坐姿器械推胸']],
    ['seated-dumbbell-press', '哑铃坐姿推肩', '肩部', ['肱三头肌'], '哑铃', ['坐姿哑铃推肩', '坐姿哑铃推举', '哑铃坐姿推举']],
    ['seated-barbell-press', '杠铃坐姿推肩', '肩部', ['肱三头肌'], '杠铃', ['坐姿杠铃推肩', '坐姿杠铃推举', '杠铃坐姿推举']],
    ['cable-fly', '绳索飞鸟', '胸部', ['肩部'], '绳索', ['龙门架飞鸟', '绳索夹胸', '龙门架夹胸']],
    ['triceps-pushdown', '绳索下压', '肱三头肌', [], '绳索', []],
    ['hip-thrust', '臀推', '臀部', ['腿部'], '杠铃', []],
    ['dip-chest', '双杠臂屈伸（下胸）', '胸部', ['肱三头肌', '肩部'], '自重', ['下胸双杠臂屈伸']],
    ['assisted-dip', '辅助双杠臂屈伸', '', ['胸部', '肱三头肌'], '辅助机', ['辅助臂屈伸', '辅助机双杠臂屈伸', '辅助机臂屈伸', '辅助器双杠臂屈伸', '双杠臂屈伸辅助机', '器械辅助双杠臂屈伸']],
    ['assisted-dip-chest', '辅助双杠臂屈伸（下胸）', '胸部', ['肱三头肌', '肩部'], '辅助机', []],
    ['assisted-dip-triceps', '辅助双杠臂屈伸（肱三头肌）', '肱三头肌', ['胸部', '肩部'], '辅助机', []],
    ['assisted-pullup', '辅助引体向上', '背部', ['肱二头肌'], '辅助机', ['器械辅助引体向上', '辅助机引体向上', '辅助机引体', '辅助器引体向上', '引体向上辅助机', '引体辅助机']],
    ['machine-incline-press', '器械上斜卧推', '胸部', ['肩部', '肱三头肌'], '器械', ['悍马上斜卧推固定器械', '固定器械上斜卧推']],
  ];
  const builtIn = definitions.map(([id, name, primaryMuscle, secondaryMuscles, equipment, aliases]) => ({ id, name, primaryMuscle, secondaryMuscles, equipment, aliases }));
  const library = [...builtIn, ...window.jianlianExerciseSample].map(item => ({
    ...item,
    ...(item.id === 'fedb:Leg_Press' ? { aliases: [...item.aliases, '腿举机'] } : {}),
    demo: window.jianlianExerciseDemos[item.id] ?? null,
    isCustom: false,
  }));
  const types = { normal: '正式', warmup: '热身', drop: '递减', failure: '力竭', superset: '超级组' };
  const maxRest = 7200;
  const assisted = ex => ['assisted-dip','assisted-dip-chest','assisted-dip-triceps','assisted-pullup'].includes(ex.actionId);
  function effectiveLoad(ex, weight) {
    if (!assisted(ex)) return weight;
    if (!(ex.bodyWeight > 0) || !Number.isFinite(weight) || weight > ex.bodyWeight) return null;
    return Math.round((ex.bodyWeight - weight) * 100) / 100;
  }
  function loadDescription(ex, weight) {
    if (!assisted(ex)) return (weight ?? '—') + ' kg';
    const load = effectiveLoad(ex, weight);
    return '辅助 ' + (weight ?? '—') + ' kg' + (load == null ? '' : ' · 估算负荷 ' + load + ' kg');
  }
  const key = name => String(name || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase();
  const customId = name => `custom:${encodeURIComponent(key(name))}`;
  const customAction = (name, id = customId(name)) => ({ id, name, primaryMuscle: '', secondaryMuscles: [], equipment: '', demo: null, isCustom: true });
  const isPendingAction = id => typeof id === 'string' && id.startsWith('pending:');
  function action(name, custom = []) {
    const normalized = key(name);
    const items = [...library, ...custom];
    return items.find(item => key(item.name) === normalized)
      || items.find(item => item.aliases?.some(alias => key(alias) === normalized));
  }
  function newId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
  }
  function identify(exercise, custom = []) {
    const id = exercise.actionId;
    if (typeof id === 'string' && (isPendingAction(id) || id.startsWith('custom:') || library.some(item => item.id === id) || custom.some(item => item.id === id))) return { ...exercise };
    return { ...exercise, actionId: action(exercise.name, custom)?.id || customId(exercise.name) };
  }
  function needsActionCheck(record) {
    if (!record || record.actionsVerified || !record.exercises?.length) return false;
    // Only a single, explicit body-part title supports this check. Mixed routines and
    // custom exercises may legitimately use muscle groups we have no metadata for.
    const title = key(record.name).replace(/(?:训练(?:计划|日)?|计划|日)$/, '');
    const muscle = ({ 腹: '核心', 练腹: '核心', 腹部: '核心', 腹肌: '核心', 核心: '核心', 胸部: '胸部',
      背部: '背部', 腿部: '腿部', 臀部: '臀部', 肩部: '肩部' })[title];
    if (!muscle) return false;
    return record.exercises.every(exercise => {
      const item = library.find(entry => entry.id === identify(exercise).actionId);
      return item && item.primaryMuscle !== muscle && !item.secondaryMuscles?.includes(muscle);
    });
  }
  function searchActions(items, query) {
    const normalized = key(query);
    if (!normalized) return items;
    return items.map(item => {
      const name = key(item.name);
      const terms = [name, key(item.englishName), ...(item.aliases || []).map(key)];
      const rank = name === normalized ? 0 : terms.includes(normalized) ? 1
        : terms.some(term => term.startsWith(normalized)) ? 2
        : terms.some(term => term.includes(normalized)) ? 3 : -1;
      return { item, rank };
    }).filter(({ rank }) => rank >= 0).sort((a, b) => a.rank - b.rank).map(({ item }) => item);
  }
  function recentActionIds(sources, today, limit = 5) {
    const ids = new Set();
    const recent = sources.filter(source => !source.date || source.date <= today)
      .sort((a, b) => (b.updatedAt || b.loggedAt || b.date || '').localeCompare(a.updatedAt || a.loggedAt || a.date || ''));
    for (const source of recent) {
      for (const exercise of source.exercises || []) {
        if (!key(exercise.name)) continue;
        const { actionId } = identify(exercise);
        if (isPendingAction(actionId)) continue;
        ids.add(actionId);
        if (ids.size === limit) return [...ids];
      }
    }
    return [...ids];
  }
  function normalizeRow(row) {
    return { ...row, rpe: row.rpe ?? null, type: types[row.type] ? row.type : 'normal', note: row.note || '' };
  }
  function migrate(source) {
    const data = structuredClone(source);
    data.customActions ||= [];
    const normalize = exercise => {
      const value = identify(exercise, data.customActions);
      if (value.actionId.startsWith('custom:') && !data.customActions.some(item => item.id === value.actionId)) {
        data.customActions.push(customAction(value.name, value.actionId));
      }
      if (value.rows) value.rows = value.rows.map(normalizeRow);
      value.rest ??= value.rows?.find(row => row.rest != null)?.rest ?? null;
      return value;
    };
    data.plans = data.plans?.map(plan => ({ ...plan, exercises: plan.exercises.map(normalize) }));
    data.history = (data.history || []).map(record => ({ ...record, exercises: record.exercises?.map(normalize) }));
    if (data.activeWorkout) data.activeWorkout.exercises = data.activeWorkout.exercises.map(normalize);
    data.schemaVersion = 3;
    data.customActions ||= [];
    data.favorites ||= [];
    data.bodyEntries ||= [];
    data.strengthEntries = Array.isArray(data.strengthEntries) ? [...new Map(data.strengthEntries.filter(validStrengthEntry).map(item => [item.id, item])).values()] : [];
    data.feedbackDrafts ||= [];
    return data;
  }
  function validRow(row) {
    return Number.isFinite(row.weight) && row.weight >= 0 && row.weight <= 1000
      && Number.isInteger(row.reps) && row.reps > 0 && row.reps <= 200
      && (row.rpe == null || Number.isFinite(row.rpe) && row.rpe >= 1 && row.rpe <= 10);
  }
  function validStrengthEntry(item) {
    return item && typeof item.id === 'string' && item.id.length > 0 && typeof item.actionId === 'string' && item.actionId.length > 0
      && typeof item.name === 'string' && item.name.trim().length > 0 && typeof item.savedAt === 'string' && Number.isFinite(Date.parse(item.savedAt))
      && typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date)
      && validRow(item) && item.weight > 0 && Number.isFinite(item.estimate) && item.estimate > 0;
  }
  function rows(history) {
    return history.filter(record => record.mode === 'detail').flatMap(record => (record.exercises || []).flatMap(exercise => (exercise.rows || []).filter(validRow).map((row, index) => ({ ...row, ...(assisted(exercise) ? { assistanceKg: row.weight, weight: effectiveLoad(exercise,row.weight) } : {}), actionId: identify(exercise).actionId, name: exercise.name, date: record.date, recordId: record.id, setIndex: row.setIndex ?? index }))));
  }
  function records(history, actionId) {
    const sets = isPendingAction(actionId) ? [] : rows(history).filter(row => row.actionId === actionId && row.type !== 'warmup' && row.weight != null);
    const volumeByRecord = new Map();
    const repsByWeight = new Map();
    let maxWeight = 0;
    for (const row of sets) {
      maxWeight = Math.max(maxWeight, row.weight);
      volumeByRecord.set(row.recordId, (volumeByRecord.get(row.recordId) || 0) + row.weight * row.reps);
      repsByWeight.set(row.weight, Math.max(repsByWeight.get(row.weight) || 0, row.reps));
    }
    return { maxWeight, maxVolume: Math.max(0, ...volumeByRecord.values()), repsByWeight, sets };
  }
  function isPR(exercise, row, history) {
    if (!validRow(row) || row.type === 'warmup') return false;
    const previous = records(history, exercise.actionId || identify(exercise).actionId);
    if (!previous.sets.length) return false;
    const load = effectiveLoad(exercise,row.weight);
    if (load == null) return false;
    const reps = previous.repsByWeight.get(load);
    return load > previous.maxWeight || reps != null && row.reps > reps;
  }

  function workoutPRs(record, history) {
    const sets = rows([{ ...record, mode: 'detail' }]).filter(row => row.type !== 'warmup' && row.weight != null);
    const results = [];
    for (const id of new Set(sets.map(row => row.actionId))) {
      const actual = sets.filter(row => row.actionId === id);
      const previous = records(history, id);
      if (!previous.sets.length) continue;
      const name = actual[0].name;
      const weight = Math.max(...actual.map(row => row.weight));
      if (weight > previous.maxWeight) results.push(`${name} · 最大重量 ${weight} kg`);
      for (const load of new Set(actual.map(row => row.weight))) {
        const reps = Math.max(...actual.filter(row => row.weight === load).map(row => row.reps));
        const prior = previous.repsByWeight.get(load);
        if (prior != null && reps > prior) results.push(`${name} · ${load} kg × ${reps} 次，比纪录多 ${reps - prior} 次`);
      }
      const volume = actual.reduce((sum, row) => sum + row.weight * row.reps, 0);
      if (volume > previous.maxVolume) results.push(`${name} · 当次训练量 ${volume} kg`);
    }
    return results;
  }
  function estimate(row) {
    if (row.assistanceKg != null || row.weight <= 0 || row.reps > 12 || row.type === 'warmup') return null;
    return row.reps === 1 ? row.weight : row.weight * (1 + row.reps / 30);
  }
  function trend(history, actionId, since) {
    const daily = new Map();
    records(history, actionId).sets.filter(row => row.date >= since).forEach(row => {
      const value = estimate(row);
      if (value != null) daily.set(row.date, Math.max(daily.get(row.date) || 0, value));
    });
    return [...daily].map(([date, value]) => ({ date, value })).sort((a, b) => a.date.localeCompare(b.date));
  }
  function numberFromText(value) {
    if (!value) return null;
    if (/^\d+(\.\d+)?$/.test(value)) return Number(value);
    const digits = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
    if (/^[一二两三四五六七八九]?十[一二三四五六七八九]?$/.test(value)) {
      const [tens, ones] = value.split('十');
      return (tens ? digits[tens] : 1) * 10 + (ones ? digits[ones] : 0);
    }
    return digits[value] ?? null;
  }

  const numeral = '([零一二两三四五六七八九十\\d.]+)';
  const restLabel = '(?:组间|每组|各组)?\\s*休息';
  const restExpression = restLabel + '(?:的?时间|时长)?\\s*(?:设为|改为|改成|为|是|[:：])?\\s*' + numeral + '(?:\\s*[-–~至到]\\s*' + numeral + ')?\\s*(小时|钟头|分钟|分|秒钟|秒)';
  const restPattern = new RegExp(restExpression);
  const globalRestPattern = new RegExp('^\\s*[·•-]?\\s*(?:(?:每个动作|各个动作|各动作|所有(?:动作)?|全部(?:动作)?|平均|统一|默认)\\s*)?' + restExpression + '$');
  const planSeparator = /[\n,，;；。！？、]+|(?<=组)\s+(?=[\p{L}])/u;

  function restSeconds(match) {
    const amount = numberFromText(match?.[1]);
    if (!Number.isFinite(amount)) return null;
    const upper = match[2] ? numberFromText(match[2]) : amount;
    if (!Number.isFinite(upper) || upper < amount) return null;
    const normalizedAmount = match[2] ? (amount + upper) / 2 : amount;
    const unit = match[3] || match[2];
    return normalizedAmount * (unit === '小时' || unit === '钟头' ? 3600 : unit.startsWith('分') ? 60 : 1);
  }

  function planInput(text) {
    let name = '';
    let bodyWeight = null;
    const restByClause = new Map();
    const clauses = text.split(planSeparator).map(clause => clause.trim()).filter(Boolean);
    const training = clauses.filter(clause => {
      const body = clause.normalize('NFKC').match(/^(?:(?:我|本人)(?:的)?|本次)?体重\s*(?:是|为|为约|约)?\s*(\d+(?:\.\d+)?)\s*(kg|公斤|千克|斤)$/i);
      if (body) {
        const value = Number(body[1]) / (body[2] === '斤' ? 2 : 1);
        if (!(value > 0 && value <= 500) || bodyWeight != null && value !== bodyWeight) throw new Error('请确认本次体重。');
        bodyWeight = value;
        return false;
      }
      const title = clause.match(/^(?:(?:把|将)\s*)?(?:训练计划名称|计划名称|计划名|计划)\s*(?:设置为|设为|改成|改为|叫做|叫|命名为|为|是|[:：])\s*(.+)$/);
      if (title) {
        name = title[1].trim().replace(/^[「『“"‘']|[」』”"’']$/g, '').trim();
        if (name.length > 40) throw new Error('计划名称最多 40 个字符，请缩短后再整理。');
        return false;
      }
      const duration = restSeconds(clause.normalize('NFKC').match(globalRestPattern));
      if (duration != null) restByClause.set(clause, duration);
      return true;
    });
    const durations = [...new Set(restByClause.values())];
    if (durations.some(duration => !Number.isInteger(duration) || duration < 0 || duration > maxRest)) {
      throw new Error(`组间休息请输入 0 至 ${maxRest} 秒（2 小时）以内的整秒时长。`);
    }
    const rest = durations.length === 1 ? durations[0] : null;
    const remaining = rest == null ? training : training.filter(clause => !restByClause.has(clause));
    return { text: remaining.length === clauses.length ? text : remaining.join('，'), name, rest, bodyWeight };
  }
  const ambiguous = [
    [['坐姿推肩', '坐姿推举'], ['seated-dumbbell-press', 'seated-barbell-press']],
    [['飞鸟', '胸部飞鸟'], ['fedb:Dumbbell_Flyes', 'cable-fly', 'fedb:Butterfly']],
    [['卧推', '平板卧推'], ['bench-press', 'fedb:Dumbbell_Bench_Press']],
    [['硬拉'], ['fedb:Barbell_Deadlift', 'rdl', 'fedb:Trap_Bar_Deadlift']],
    [['双杠臂屈伸'], ['dip-chest', 'fedb:Dips_-_Triceps_Version']],
    [['腿弯举'], ['fedb:Lying_Leg_Curls', 'fedb:Seated_Leg_Curl']],
    [['肩推'], ['shoulder-press', 'barbell-overhead-press', 'seated-dumbbell-press', 'seated-barbell-press']],
  ];

  function actionCandidates(name, custom = []) {
    const normalized = key(name);
    const alternatives = ambiguous.find(([names]) => names.includes(normalized))?.[1] || [];
    const items = [...library, ...custom];
    const exact = items.filter(item => [item.name, item.englishName, ...(item.aliases || [])].some(term => key(term) === normalized));
    return [...new Map([...alternatives.map(id => library.find(item => item.id === id)), ...exact].filter(Boolean)
      .map(item => [item.id, item])).values()];
  }

  const spokenLead = /^(?:(?:帮我(?:记(?:一下)?|安排(?:一下|下)?|加(?:一下)?)|然后|接着|再来(?:一?个)?|再做|来(?:一?个)?|今天|这次|本次|我想|我要|想要|要练|打算|准备|我|做|练|要)\s*[:：]?\s*)+/;
  const spokenTail = /[呀啊吧呢哦嘛哈]+$/;
  const variantModifier = /上斜|下斜|反向|单臂|单手|单腿|胸托|跪姿|龙门架|悍马|史密斯|弹力带|固定|坐姿|站姿|俯身|仰卧|窄距|宽距|窄握|宽握|反握|对握|绳索|哑铃|杠铃|壶铃|器械|辅助|自重/;
  const variantExercise = /(?:卧推|推举|划船|飞鸟|侧平举|下拉|引体向上|卷腹|腿弯举|深蹲|硬拉|臂屈伸|面拉)$/;
  const isCustomVariant = name => variantModifier.test(name) && variantExercise.test(name);

  function fuzzyActionCandidates(name, custom = []) {
    const normalized = key(name);
    if (!normalized || normalized.length < 2) return [];
    const items = [...library, ...custom];
    const scored = [];
    const seen = new Set();
    const recordMatch = (item, matchedTerm) => {
      if (!item || seen.has(item.id)) return;
      const leftover = normalized.replace(matchedTerm, '');
      if (leftover.length > 2 || variantModifier.test(leftover)) return;
      seen.add(item.id);
      scored.push({ item, len: matchedTerm.length });
    };
    for (const [names, ids] of ambiguous) {
      const matched = names.find(term => term.length >= 2 && normalized.includes(term));
      if (!matched) continue;
      for (const id of ids) recordMatch(library.find(entry => entry.id === id), matched);
    }
    for (const item of items) {
      const terms = [item.name, ...(item.aliases || [])].map(key).filter(term => term.length >= 2 && normalized.includes(term));
      if (!terms.length) continue;
      const best = terms.sort((a, b) => b.length - a.length)[0];
      recordMatch(item, best);
    }
    if (!scored.length) return [];
    const maxLen = Math.max(...scored.map(entry => entry.len));
    return scored.filter(entry => entry.len === maxLen).slice(0, 6).map(entry => entry.item);
  }

  function matchPlanAction(name, custom) {
    const candidates = actionCandidates(name, custom);
    if (candidates.length > 1) return { name, actionId: 'pending:' + newId(), candidateIds: candidates.map(item => item.id) };
    if (candidates.length) return { name: candidates[0].name, actionId: candidates[0].id };
    const cleaned = name.replace(spokenLead, '').replace(spokenTail, '').trim();
    if (cleaned && cleaned !== name) {
      const stripped = actionCandidates(cleaned, custom);
      if (stripped.length > 1) return { name: cleaned, actionId: 'pending:' + newId(), candidateIds: stripped.map(item => item.id) };
      if (stripped.length) return { name: stripped[0].name, actionId: stripped[0].id };
    }
    const fuzzy = fuzzyActionCandidates(cleaned || name, custom);
    if (fuzzy.length) return { name: cleaned || name, actionId: 'pending:' + newId(), candidateIds: fuzzy.map(item => item.id) };
    const item = customAction(cleaned || name);
    return { name: item.name, actionId: item.id };
  }

  const localPlanFields = [
    [new RegExp('^' + numeral + '\\s*[×x*]\\s*' + numeral + '(?:\\s*次)?', 'i'),
      match => ({ sets: numberFromText(match[1]), reps: numberFromText(match[2]) })],
    [new RegExp('^(?:组数\\s*[:=]?\\s*)?' + numeral + '\\s*组'),
      match => ({ sets: numberFromText(match[1]) })],
    [new RegExp('^(?:(?:每组|各组|次数)\\s*[:=]?\\s*)?' + numeral + '\\s*(?:次|个|下)'),
      match => ({ reps: numberFromText(match[1]) })],
    [new RegExp('^(?:重量\\s*[:=]?\\s*)?' + numeral + '\\s*(kg|公斤|千克|斤)', 'i'),
      match => ({ weight_kg: (numberFromText(match[1]) ?? NaN) / (match[2] === '斤' ? 2 : 1) })],
    [/^重量\s*(?:到场再填|待填|留空|未定)/, () => ({ weight_kg: null })],
    [new RegExp('^' + restExpression), match => ({ rest_seconds: restSeconds(match) ?? NaN })],
  ];

  function readLocalPlanFields(text, exercise) {
    let remaining = text.trim().replace(spokenTail, '').replace(/就行$/, '').trim();
    while (remaining) {
      const field = localPlanFields.find(([pattern]) => pattern.test(remaining));
      if (!field) return false;
      const [pattern, read] = field;
      const match = remaining.match(pattern);
      const values = read(match);
      for (const [key, value] of Object.entries(values)) {
        if (Object.hasOwn(exercise, key) || value == null && key !== 'weight_kg' || value != null && !Number.isFinite(value)) return false;
        exercise[key] = value;
      }
      remaining = remaining.slice(match[0].length).trimStart();
    }
    return true;
  }

  // Keep all the clauses belonging to a named exercise together, including sentences
  // that describe warm-up sets and assist settings after the exercise name.
  function exerciseBlocks(text, custom) {
    const names = [...new Set([...library, ...custom].flatMap(ex => [ex.name, ...(ex.aliases || [])]).map(key))]
      .sort((a,b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/^(辅助机|辅助器)/,'$1\\s*'));
    const pattern = new RegExp('(?:^|[。；;，,、\\n]|然后|接着)\\s*(?:用|做)?\\s*(' + names.join('|') + ')', 'gi');
    const source = text.normalize('NFKC');
    const matches = [...source.matchAll(pattern)];
    if (!matches.length) return [{ text: source }];
    const blocks = [];
    const prefix = source.slice(0,matches[0].index).trim();
    if (prefix) blocks.push({ text: prefix });
    matches.forEach((match,i) => {
      const end = matches[i + 1]?.index ?? source.length;
      const tail = source.slice(match.index + match[0].length, end);
      blocks.push({ name: match[1], text: match[1] + tail, tail });
    });
    return blocks;
  }

  function explicitPrescription(block, rest, custom) {
    if (!block.name) return null;
    const compact = block.tail.replace(/[\s,，。；;、]/g,'');
    const n = '([零一二两三四五六七八九十\\d]+)';
    const kg = '(\\d+(?:\\.\\d+)?)\\s*(?:kg|公斤|千克)';
    const overall = compact.match(new RegExp('^(?:共|总共|一共)?' + n + '组'));
    const stages = compact.match(new RegExp('(?:前|先做|先)' + n + '组')) || compact.match(new RegExp('热身(?:组)?' + n + '组')) || compact.match(new RegExp(n + '组(?:为|做|是)?热身(?:组)?'));
    const after = compact.match(/热身后|后(?:面)?(?=[零一二两三四五六七八九十\d]+组)|(?:其余|剩余)|正式组?(?=[零一二两三四五六七八九十\d]+组)/);
    const loadOf = s => s.match(new RegExp(kg,'i'));
    const repsOf = s => s.match(new RegExp(n + '(?:次|下)'));
    const rowsFor = (count, s, type) => {
      const weight = loadOf(s), reps = repsOf(s);
      return Array.from({ length: count }, () => ({ weight: weight ? Number(weight[1]) : null, reps: numberFromText(reps?.[1]), type }));
    };
    if (stages && after && compact.includes('热身')) {
      const warmText = compact.slice(0, after.index), workText = compact.slice(after.index + after[0].length);
      const warm = numberFromText(stages[1]);
      const workCount = workText.match(new RegExp('^(?:做)?' + n + '组'));
      const total = overall && overall.index !== stages.index ? numberFromText(overall[1]) : null;
      const work = workCount ? numberFromText(workCount[1]) : total != null ? total - warm : null;
      if (!(work > 0 && warm > 0 && warm + work <= 20) || total != null && total !== warm + work)
        throw new Error('热身组与正式组的数量不一致，请核对总组数。');
      // Leave more complex per-set arrangements to the structured workflow.
      if ([warmText, workText].some(s => [...s.matchAll(new RegExp(kg,'gi'))].length !== 1 || [...s.matchAll(new RegExp(n+'(?:次|下)','g'))].length > 1)) return null;
      if (!/^[\d零一二两三四五六七八九十前后面为是用做组次下重公斤千克热身正式训练进行每各一共总先的其余剩然后接着\.kg]+$/i.test(compact)) return null;
      return { ...matchPlanAction(block.name, custom), sets: warm + work, rest,
        setsList: [...rowsFor(warm,warmText,'warmup'), ...rowsFor(work,workText,'normal')] };
    }
    return null;
  }

  function assistedIdentity(block) {
    if (!block.name || !/辅助/.test(block.text) || /弹力带|伙伴辅助|徒手辅助/.test(block.text)) return null;
    const candidates = actionCandidates(block.name, []);
    const isPullup = candidates.some(item => ['pullup','assisted-pullup'].includes(item.id));
    const isDip = candidates.some(item => ['dip-chest','fedb:Dips_-_Triceps_Version','assisted-dip','assisted-dip-chest','assisted-dip-triceps'].includes(item.id));
    if (!isPullup && !isDip) return null;
    const id = isPullup ? 'assisted-pullup' : /下胸|练胸|胸部/.test(block.text) ? 'assisted-dip-chest'
      : /三头/.test(block.text) ? 'assisted-dip-triceps' : 'assisted-dip';
    const { name } = library.find(item => item.id === id);
    const body = block.text.match(/体重\s*(?:为|是)?\s*(\d+(?:\.\d+)?)\s*(?:kg|千克|公斤)/i);
    return { actionId: id, name, ...(body ? { bodyWeight: Number(body[1]) } : {}) };
  }

  function spokenSets(block, rest, custom) {
    if (!block.name) return null;
    const identity = assistedIdentity(block) || (/双杠臂屈伸/.test(block.name) && /下胸|练胸/.test(block.tail)
      ? matchPlanAction('下胸双杠臂屈伸', custom) : matchPlanAction(block.name, custom));
    const tail = block.tail.replace(/体重\s*(?:为|是)?\s*\d+(?:\.\d+)?\s*(?:kg|千克|公斤)/gi,'')
      .replace(/(?:用来)?练(?:下胸|胸部|肱三头肌)|(?:目标|侧重)(?:是|为)?(?:下胸|胸部|肱三头肌)/g,'')
      .replace(/用辅助(?:器|机)(?:械)?(?:的做|做的?)|辅助(?:器|机)(?:械)?(?:插片)?(?:到|为|是)?|辅助(?:重量)?(?:为|是)?/g,'')
      .replace(/(?:插片|配重片?)(?:重量|重)?\s*(?:设为|设置为|为|是|到|[:：])?\s*(?=[零一二两三四五六七八九十\d])/g,'重量')
      .replace(/(?:一组|每组)(?:做)?(?=[零一二两三四五六七八九十\d]+(?:次|下))/g,'每组')
      .replace(/下(?=[，,。；;\s]|$)/g,'次').replace(/用(?=\s*\d)|做(?=[，,。；;\s]|$)/g,'');
    const fields = {};
    for (const clause of tail.split(planSeparator).map(s => s.trim()).filter(Boolean)) {
      if (!readLocalPlanFields(clause,fields)) return null;
    }
    return { ...identity, sets: fields.sets ?? 1, weight: fields.weight_kg ?? null, reps: fields.reps ?? null, rest: fields.rest_seconds ?? rest };
  }

  function parsePlanLocally(text, custom = [], rest = null) {
    const ascending = window.jianlianProgression?.ascendingSets(text, custom, rest);
    if (ascending) return ascending;
    if (window.jianlianProgression?.intent(text)) return window.jianlianProgression.localPlan(text, custom, rest);
    if (/热身|辅助|插片|配重|一组(?:做)?[零一二两三四五六七八九十\d]+次/.test(text)) {
      const entries = exerciseBlocks(text,custom).map(block => explicitPrescription(block,rest,custom) || spokenSets(block,rest,custom));
      if (entries.every(Boolean)) {
        if (entries.some(ex => !(ex.sets >= 1 && ex.sets <= 20) || ex.reps != null && !(ex.reps >= 1 && ex.reps <= 200) || ex.weight > 1000 || ex.setsList?.some(row => row.weight > 1000 || row.reps != null && !(row.reps >= 1 && row.reps <= 200)))) throw new Error('请核对组数、重量和次数。');
        return entries;
      }
    }
    // A partial match must leave the original text available for the workflow.
    const exercises = [];
    const clauses = text.split(planSeparator).map(clause => clause.normalize('NFKC').trim()).filter(Boolean);
    const isField = text => localPlanFields.some(([pattern]) => pattern.test(text));
    for (const clause of clauses) {
      if (actionCandidates(clause, custom).length) {
        exercises.push({ raw_name: clause });
        continue;
      }
      const line = clause.replace(spokenLead, '').replace(spokenTail, '').trim();
      if (!line) return null;
      if (line !== clause && actionCandidates(line, custom).length) {
        exercises.push({ raw_name: line });
        continue;
      }
      if (isField(line)) {
        const previous = exercises.at(-1);
        if (!previous || !readLocalPlanFields(line, previous)) return null;
        continue;
      }
      let exercise = null;
      for (let index = 1; index <= 40 && index < line.length; index++) {
        const fields = line.slice(index).replace(/^\s*:?\s*/, '');
        if (!isField(fields)) continue;
        const prefix = line.slice(0, index).trim();
        const raw_name = prefix.replace(/(?:来|做)$/, '').replace(spokenTail, '').trim();
        if (!actionCandidates(raw_name, custom).length && !isCustomVariant(raw_name)) continue;
        exercise = { raw_name };
        if (!readLocalPlanFields(fields, exercise)) return null;
        break;
      }
      if (!exercise) return null;
      exercises.push(exercise);
    }
    return exercises.length ? workflowPlan({ default_rest_seconds: rest, exercises }, text, custom) : null;
  }

  const workingLabel = /^正式(?:工作)?(?:组)?[：:\s]*/;

  function mergeWorkflowPhases(exercises, text, custom) {
    const merged = [];
    for (const item of exercises) {
      const raw = typeof item?.raw_name === 'string' ? item.raw_name.trim() : '';
      if (!raw || raw.length > 40 || !key(text).includes(key(raw))) {
        throw new Error('动作名称无法与原文核对，请检查原文。');
      }
      if (item.rows != null && !Array.isArray(item.rows)) throw new Error('逐组数据格式有误。');
      const name = raw.replace(workingLabel, '') || raw;
      const previous = merged.at(-1);
      const warmups = previous?.rows;
      const workingSets = Array.isArray(item.rows) && item.rows.length
        ? item.rows : Number.isInteger(item.sets) && item.sets > 0 && item.sets <= 20
          ? Array.from({ length: item.sets }, () => ({ type: 'normal', weight_kg: item.weight_kg, reps: item.reps })) : [];
      const identity = actionCandidates(name, custom);
      const previousIdentities = previous ? actionCandidates(previous.raw_name, custom) : [];
      const sameAction = previous && (key(previous.raw_name) === key(name)
        || identity.length === 1 && previousIdentities.some(candidate => candidate.id === identity[0].id)
          && (workingLabel.test(raw) || previousIdentities.length === 1));
      const onlyWarmups = Array.isArray(warmups) && warmups.length
        && warmups.every(row => row?.type === 'warmup')
        && (previous.sets == null || previous.sets === warmups.length
          && warmups.every(row => (previous.weight_kg == null || row.weight_kg === previous.weight_kg)
            && (previous.reps == null || row.reps === previous.reps)));
      if (sameAction && onlyWarmups && !previous.progression && !item.progression
          && workingSets.length && workingSets.every(row => row && (row.type == null || row.type === 'normal'))) {
        if (item.sets != null && item.sets !== workingSets.length) throw new Error('整理结果的正式组数与逐组数据不一致。');
        const rows = [...warmups, ...workingSets];
        merged[merged.length - 1] = { ...item, raw_name: name, sets: rows.length, rows };
      } else {
        merged.push({ ...item, raw_name: name });
      }
    }
    return merged;
  }

  function workflowPlan(result, text, custom = []) {
    if (!Array.isArray(result?.exercises) || !result.exercises.length || result.exercises.length > 30) {
      throw new Error('没有识别到可整理的动作，请检查原文。');
    }
    const number = (value, min, max, integer = true) => {
      if (value == null) return null;
      if (!Number.isFinite(value) || value < min || value > max || integer && !Number.isInteger(value)) {
        throw new Error('整理结果有超出范围的数值，请检查组数、重量或休息时间。');
      }
      return value;
    };
    const rest = number(result.default_rest_seconds, 0, maxRest);
    const ascending = window.jianlianProgression?.ascendingSets(text, custom, rest);
    if (ascending) return ascending;
    const hasProgression = window.jianlianProgression?.intent(text);
    const blocks = exerciseBlocks(text,custom || []);
    return mergeWorkflowPhases(result.exercises, text, custom).map(item => {
      const name = item.raw_name;
      const index = blocks.findIndex(block => key(block.name) === key(name)
        || assistedIdentity(block) && key(block.name).includes(key(name)) && /双杠臂屈伸|引体/.test(name));
      const block = index < 0 ? null : blocks.splice(index,1)[0];
      const duration = number(item.rest_seconds, 0, maxRest) ?? rest;
      if (item.progression != null) {
        const progression = window.jianlianProgression.fromWorkflow(item.progression, text);
        if (progression) {
          const first = progression.stages[0];
          return { ...matchPlanAction(name, custom), sets: first.sets, reps: first.reps,
            weight: progression.baseWeight == null ? null : progression.baseWeight + first.weightOffset,
            rest: duration, progression };
        }
      }
      const explicit = block && explicitPrescription(block,duration,custom);
      if (explicit) return explicit;
      if (block && /热身/.test(block.tail) && !item.rows?.some(row => row?.type === 'warmup')) throw new Error('原文含热身组，整理结果未区分组类型。请按「热身2组20kg，正式5组55kg，每组5次」填写后重试。');
      const summarySets = number(item.sets, 1, 20);
      const weight = number(item.weight_kg, 0, 1000, false);
      const reps = number(item.reps, 1, 200);
      const setsList = item.rows?.map(row => {
        if (!row || typeof row !== 'object') throw new Error('逐组数据格式有误。');
        if (row.type != null && !['warmup', 'normal'].includes(row.type)) throw new Error('逐组数据的组类型有误。');
        return { weight: number(row.weight_kg, 0, 1000, false), reps: number(row.reps, 1, 200), type: row.type ?? 'normal' };
      });
      const hasWarmups = setsList?.some(row => row.type === 'warmup');
      const hasWorkingSets = setsList?.some(row => row.type === 'normal');
      if (hasWarmups && !hasWorkingSets && summarySets != null) {
        // The current schema uses sets as total when every row is present.
        // Legacy responses may put working sets only in the summary.
        const warmupsOnly = summarySets === setsList.length
          && !/正式|工作组/.test(block?.tail ?? text)
          && setsList.every(row => (weight == null || row.weight === weight) && (reps == null || row.reps === reps));
        if (!warmupsOnly) {
          number(setsList.length + summarySets, 1, 20);
          for (let i = 0; i < summarySets; i++) setsList.push({ weight, reps, type: 'normal' });
        }
      } else if (!hasWarmups && setsList?.length && summarySets != null && summarySets !== setsList.length) {
        throw new Error('整理结果的组数与逐组数据不一致。');
      }
      const sets = number(setsList?.length || summarySets || 1, 1, 20);
      const assist = block && assistedIdentity(block);
      if (assist && !setsList?.length) {
        const local = spokenSets(block,duration,custom);
        if (local) return local;
      }
      return { ...(assist || matchPlanAction(name, custom)), sets, weight, reps, rest: duration, setsList,
        ...(hasProgression ? { progressionWarning: '已生成基础计划草稿，进阶规则含自定义条件，请点击「设置递增规则」手动确认' } : {}) };
    });
  }

  function parsePlan(text, custom = [], defaultRest = null) {
    const ascending = window.jianlianProgression?.ascendingSets(text, custom, defaultRest);
    if (ascending) return ascending;
    if (window.jianlianProgression?.intent(text)) {
      const plan = window.jianlianProgression.localPlan(text, custom, defaultRest);
      if (plan) return plan;
      throw new Error('这段周期需要 AI 核对，请补充各次组数、次数、起始重量、加重量和下一循环变化，再使用 AI 整理。');
    }
    if (/热身|辅助/.test(text)) {
      const parsed = parsePlanLocally(text, custom, defaultRest);
      if (parsed) return parsed;
      const blocks = exerciseBlocks(text, custom);
      return blocks.flatMap(block => {
        const specific = explicitPrescription(block,defaultRest,custom) || spokenSets(block,defaultRest,custom);
        if (specific) return [specific];
        if (/热身|辅助/.test(block.text)) throw new Error('这段安排未能区分各组，请分别写明热身、正式或辅助重量。原文已保留。');
        return parsePlan(block.text, custom, defaultRest);
      });
    }
    const segments = [];
    const clauses = text.normalize('NFKC').replace(/(?:然后|接着|再做)/g, '\n')
      .split(planSeparator);
    for (const original of clauses) {
      const clause = original.trim();
      if (!clause) continue;
      if (/^(?:每组|各组|每个动作|组间|休息|重量|次数)/.test(clause) && segments.length) segments[segments.length - 1] += ' ' + clause;
      else segments.push(clause);
    }
    const looksConversational = /(?:帮我|推荐|排一下|安排一下|怎么练|如何|给我|计划吗|可以吗)/.test(text)
      && !/\d+\s*(?:组|次|x|×|\*|kg|公斤|千克)/i.test(text)
      && ![...library, ...custom].some(item => [item.name, ...(item.aliases || [])].some(alias => alias.length >= 2 && text.includes(alias)));
    if (looksConversational) {
      throw new Error('暂未识别到具体训练动作。请按「动作 + 组数×次数」填写（如：卧推 4×8 60kg），或点上方示例一键体验。');
    }
    const exercises = segments.map(segment => {
      const raw = segment.replace(spokenLead, '').trim();
      const end = raw.search(new RegExp('\\s*' + numeral + '\\s*(?:组|次|kg|公斤|千克|斤)|\\s*' + restLabel, 'i'));
      const name = (end < 0 ? raw : raw.slice(0, end)).trim();
      if (!name) throw new Error('未识别到动作名称，请补充后重试。');
      const weightList = raw.match(/(\d+(?:\.\d+)?(?:\s*\/\s*\d+(?:\.\d+)?)+)\s*(?:kg|公斤|千克)/i)?.[1]?.split('/').map(Number);
      const reps = numberFromText(raw.match(new RegExp(numeral + '\\s*次'))?.[1]);
      const sets = numberFromText(raw.match(new RegExp(numeral + '\\s*组'))?.[1]) ?? weightList?.length ?? null;
      const weight = raw.match(new RegExp(numeral + '\\s*(kg|公斤|千克|斤)', 'i'));
      return { raw_name: name, sets, reps, weight_kg: weight && !weightList ? numberFromText(weight[1]) / (weight[2] === '斤' ? 2 : 1) : null,
        rest_seconds: restSeconds(raw.match(restPattern)), rows: weightList?.map(value => ({ weight_kg: value, reps })) };
    });
    return workflowPlan({ exercises, default_rest_seconds: defaultRest }, text, custom);
  }

  async function organizePlanText(text, custom, rest, requestPlan) {
    const local = parsePlanLocally(text, custom, rest);
    if (local || !requestPlan) return { route: 'local', exercises: local ?? parsePlan(text, custom, rest) };
    let response, payload;
    try {
      response = await requestPlan(text);
      payload = await response.json();
    } catch (cause) {
      throw Object.assign(new Error('云端智能整理服务暂时不可达，原文已保留，可使用本地规则整理。', { cause }), {
        code: 'CONNECTION_FAILED', allowLocalFallback: true,
      });
    }
    if (payload?.code === 'SEMANTIC_REJECT' || response.ok && Array.isArray(payload?.exercises) && !payload.exercises.length) {
      return { route: 'reject', exercises: [], payload };
    }
    if (!response.ok) {
      throw Object.assign(new Error(payload?.error || '智能整理服务暂时不可用。'), {
        code: payload?.code ?? response.status, payload, allowLocalFallback: payload?.code !== 'INVALID_OUTPUT',
      });
    }
    try {
      const exercises = workflowPlan({ ...payload, default_rest_seconds: rest ?? payload?.default_rest_seconds }, text, custom);
      return { route: 'dify', exercises, payload };
    } catch (error) {
      throw Object.assign(error, { route: 'dify', payload });
    }
  }

  window.jianlianData = { newId, library, types, key, action, customAction, assisted, effectiveLoad, loadDescription, identify, needsActionCheck, isPendingAction, matchPlanAction, parsePlanLocally, workflowPlan, organizePlanText, searchActions, recentActionIds, migrate, normalizeRow, validRow, validStrengthEntry, rows, records, isPR, workoutPRs, estimate, trend, planInput, parsePlan, maxRest };
})();
