(() => {
  const feelings = { easy: '轻松', normal: '正常', hard: '困难' };
  const conditions = { ...feelings, good: '状态良好', tired: '明显疲劳', pain: '出现疼痛或不适' };
  const painRegions = { shoulder: '肩部', elbow: '肘部', wrist: '手腕 / 手', hip: '髋部', knee: '膝部', ankle: '脚踝 / 足部', back: '腰背部', neck: '颈部', chest: '胸部', abdomen: '腹部', other: '其他 / 多个部位' };
  const painStates = { resolved: '不适已缓解', ongoing: '仍有不适或反复出现', injury: '剧痛或活动受限' };
  function maxWeight(actionId, weight, reps) {
    const data = window.jianlianData;
    const equipment = data.library.find(ex => ex.id === actionId)?.equipment;
    if (['自重', '弹力带'].includes(equipment) || !(weight > 0)) return null;
    if (reps === 1) return weight;
    if (reps <= 10) return Math.max(weight, Math.round(data.estimate({ weight, reps })));
    // Mayhew's bench press equation uses repetitions to failure at one load.
    if (actionId !== 'bench-press' || reps > 20) return null;
    return Math.round(100 * weight / (52.2 + 41.9 * Math.exp(-0.055 * reps)));
  }

  function peak(record) {
    const rows = (record.exercises || []).flatMap(exercise => exercise.rows);
    const scores = rows.map(row => row.rpe).filter(value => Number.isFinite(value) && value >= 1 && value <= 10);
    return { value: scores.length ? Math.max(...scores) : null, complete: rows.length > 0 && scores.length === rows.length };
  }

  function peakLabel(record, rir) {
    const { value, complete } = peak(record);
    const estimated = Number.isInteger(rir) && rir >= 0 && rir <= 3 ? 10 - rir : null;
    if (complete || value === 10) return '本次最高 RPE · ' + value + '（逐组记录）';
    if (estimated != null && (value == null || estimated >= value)) return '本次最高 RPE 约 ' + estimated + '（自评估算）';
    if (rir === 4 && value == null) return '最吃力组的 RPE 约为 6 或更低（自评估算）';
    if (value != null) return '已记录组最高 RPE · ' + value + '（部分组已评分）';
    return '最高 RPE 暂无数据';
  }

  function targets(plan) {
    return plan.exercises.flatMap(exercise => {
      if (exercise.progression || exercise.progressionRun) return [];
      if (window.jianlianData.assisted(exercise)) return [];
      const rows = Array.from({ length: exercise.sets }, (_, i) => exercise.setsList?.[i] ?? exercise).filter(r => !r.type || r.type === 'normal');
      const first = rows[0];
      const { actionId } = window.jianlianData.identify(exercise);
      if (!first || window.jianlianData.isPendingAction(actionId) || !(first.weight > 0) || !(first.reps > 0)
        || !rows.every(row => row.weight === first.weight && row.reps === first.reps)) return [];
      return [{ actionId, name: exercise.name, sets: rows.length, weight: first.weight, reps: first.reps }];
    });
  }

  function sameTarget(a, b) {
    return a && b && a.actionId === b.actionId && a.weight === b.weight && a.reps === b.reps && a.sets === b.sets;
  }

  function performance(record, target) {
    const matches = record?.exercises?.filter(item => item.actionId === target.actionId) || [];
    const snapshots = record?.loadTargets?.filter(item => item.actionId === target.actionId) || [];
    if (matches.length !== 1 || snapshots.length !== 1 || !sameTarget(snapshots[0], target)) return null;
    const rows = comparableRows(matches[0]);
    if (!rows.length || !rows.every(row => row.weight === target.weight)) return null;
    const allSets = rows.length === target.sets && new Set(rows.map((row,i) => row.setIndex ?? i)).size === rows.length;
    const met = allSets && rows.every(row => row.reps >= target.reps);
    return { met, exceeded: met && rows.at(-1).reps >= target.reps + 1,
      hard: rows.some(row => row.rpe >= 9 || row.reps < target.reps) };
  }

  function priorRecords(record, history) {
    const position = history.findIndex(item => item.id === record.id);
    return history.filter((item, index) => item.id !== record.id && (item.date < record.date || item.date === record.date && (position < 0 || index < position)))
      .reverse().sort((a,b) => b.date.localeCompare(a.date));
  }

  function missedTrial(target, previous, rows) {
    if (!target || !previous || !rows.some(row => row.weight === target.weight && row.reps < target.reps)) return null;
    const priorTarget = previous.loadTargets?.find(item => item.actionId === target.actionId);
    if (!priorTarget || priorTarget.weight >= target.weight || priorTarget.reps !== target.reps || priorTarget.sets !== target.sets) return null;
    return performance(previous, priorTarget)?.met ? priorTarget.weight : null;
  }

  function exerciseFeeling(record, actionId, fallback) {
    const entry = (record?.exercises || []).find(item => window.jianlianData.identify(item).actionId === actionId && feelings[item.feeling]);
    return entry?.feeling || (feelings[fallback] ? fallback : null);
  }

  function proposals(record, history, plan, condition, steps) {
    if (!plan || record.mode !== 'detail' || window.jianlianData.needsActionCheck(record)) return [];
    const hasAnyFeeling = feelings[condition] || (record.exercises || []).some(ex => feelings[ex.feeling]);
    if (!hasAnyFeeling) return [];
    const priorSessions = priorRecords(record, history).filter(item => item.planId === plan.id && item.mode === 'detail' && !window.jianlianData.needsActionCheck(item))
      .map(record => ({ record, sets: workingSetsByAction(record) }));
    const actual = workingSetsByAction(record);
    return targets(plan).flatMap(target => {
      const exCondition = exerciseFeeling(record, target.actionId, condition);
      if (!exCondition) return [];
      const result = performance(record, target);
      const last = priorSessions.find(item => item.sets.has(target.actionId));
      const previous = last?.record;
      const currentRows = actual.get(target.actionId)?.rows || [];
      const matches = record.loadTargets?.filter(item => item.actionId === target.actionId) || [];
      const fallback = matches.length === 1 && sameTarget(matches[0], target) && record.exercises.filter(ex => ex.actionId === target.actionId).length === 1
        ? missedTrial(target, previous, currentRows) : null;
      if (fallback != null) return [{ ...target, nextWeight: fallback, missedTrial: true }];
      if (!result) return [];
      const prior = performance(previous, target);
      const prevCondition = exerciseFeeling(previous, target.actionId, previous?.review?.condition);
      const twiceEasy = prevCondition === 'easy' && exCondition === 'easy';
      const increase = exCondition === 'easy' && result.met && !result.hard && prior?.met && !prior.hard
        && (twiceEasy || result.exceeded && prior.exceeded && !['pain', 'tired', 'hard'].includes(prevCondition));
      const olderRows = last?.sets.get(target.actionId)?.rows;
      const fewerReps = olderRows?.length === currentRows.length && currentRows.length > 0
        && olderRows.every((row, i) => row.weight === currentRows[i].weight && (row.setIndex ?? i) === (currentRows[i].setIndex ?? i))
        && olderRows.reduce((sum, row) => sum + row.reps, 0) > currentRows.reduce((sum, row) => sum + row.reps, 0);
      const decrease = exCondition === 'hard' && (result.hard || fewerReps);
      if (!increase && !decrease) return [];
      const nextWeight = adjustedWeight(target.weight, increase, weightStep(target.actionId, steps));
      return nextWeight > 0 && nextWeight <= 1000 && nextWeight !== target.weight ? [{ ...target, nextWeight, twiceEasy: increase && twiceEasy }] : [];
    });
  }

  function adjustPlan(plan, change, undo = false) {
    if (!plan || !Number.isFinite(change.nextWeight) || change.nextWeight <= 0 || change.nextWeight > 1000) return plan;
    const expected = undo ? { ...change, weight: change.nextWeight } : change;
    const matches = plan.exercises.filter(ex => window.jianlianData.identify(ex).actionId === change.actionId);
    if (matches.length !== 1 || !targets(plan).some(target => sameTarget(target, expected))) return plan;
    const weight = undo ? change.weight : change.nextWeight;
    const exercises = plan.exercises.map(ex => ex !== matches[0] ? ex : ex.setsList
      ? { ...ex, weight, setsList: ex.setsList.map(row => !row.type || row.type === 'normal' ? { ...row, weight } : row) } : { ...ex, weight });
    return { ...plan, exercises, updatedAt: new Date().toISOString() };
  }

  function weightStep(actionId, steps) {
    const override = steps?.[actionId];
    if (Number.isFinite(override) && override > 0) return override;
    const item = window.jianlianData.library.find(ex => ex.id === actionId);
    if (['杠铃', '曲杆', '六角杠'].includes(item?.equipment)) return 2.5;
    if (['器械', '绳索'].includes(item?.equipment)) return 5;
    return null;
  }

  function adjustedWeight(weight, increase, step) {
    if (!step) return weight;
    const next = Math.round((weight + (increase ? step : -step)) * 100) / 100;
    return next > 0 && next <= 1000 ? next : weight;
  }

  function comparableRows(exercise) {
    return (exercise.rows || []).filter(row => (!row.type || row.type === 'normal') && window.jianlianData.validRow(row));
  }

  function workingSetsByAction(record) {
    const groups = new Map();
    for (const exercise of record.exercises || []) {
      const { actionId } = window.jianlianData.identify(exercise);
      const rows = comparableRows(exercise);
      if (!rows.length) continue;
      if (!groups.has(actionId)) groups.set(actionId, { name: exercise.name, actionId, bodyWeight: exercise.bodyWeight, rows: [] });
      groups.get(actionId).rows.push(...rows);
    }
    return groups;
  }

  function describeSets(rows) {
    const load = weight => weight ? weight + ' kg' : '自重';
    if (!rows.every(row => row.weight === rows[0].weight)) return rows.map(row => load(row.weight) + ' × ' + row.reps + ' 次').join('、');
    const counts = rows.every(row => row.reps === rows[0].reps) ? rows.length + ' 组 × ' + rows[0].reps + ' 次' : rows.map(row => row.reps).join(' / ') + ' 次';
    return load(rows[0].weight) + ' · ' + counts;
  }

  function warmupAdvice(ex, record, workingWeight, usedMuscles, step) {
    const data = window.jianlianData;
    const item = data.library.find(item => item.id === ex.actionId);
    const alreadyActive = item && usedMuscles.has(item.primaryMuscle);
    if (item) [item.primaryMuscle, ...(item.secondaryMuscles || [])].forEach(muscle => usedMuscles.add(muscle));
    const logged = (record.exercises || []).filter(entry => data.identify(entry).actionId === ex.actionId)
      .flatMap(entry => entry.rows || []).filter(row => row.type === 'warmup' && data.validRow(row));
    if (logged.length) {
      const usable = logged.filter(row => row.weight < workingWeight && row.reps <= 12 && !(row.rpe >= 8));
      if (usable.length) return `沿用已记录的${ex.name}热身（${usable.map(row => row.weight + ' kg × ' + row.reps + ' 次').join('、')}），无需额外添加。`;
    }
    if (ex.actionId === 'lateral-raise') return alreadyActive
      ? '按本次顺序，前面的训练已带到肩部。肩部活动顺畅时不必另加；若仍觉得僵，先做徒手侧平举 1 组 × 8 次。'
      : '先做徒手侧平举 1 组 × 8 次，再拿哑铃开始正式组。';
    if (!(workingWeight > 0) || item?.equipment === '自重' || item?.equipment === '弹力带') {
      const easy = ({ pullup: '脚辅助引体向上', pushup: '上斜俯卧撑' })[ex.actionId] || ex.name;
      return `先用轻松可控的幅度或阻力做${easy} 1 组 × 5 次，再进入正式组。`;
    }
    if (alreadyActive) return `前面的训练已带到这个部位。动作熟悉且活动顺畅时不必另加；需要适应器械时，先用轻档做${ex.name} 1 组 × 6 次。`;
    const isBarbell = item?.equipment === '杠铃';
    const lighter = fraction => {
      if (!step) return null;
      if (isBarbell) {
        const inc = Math.max(2.5, step);
        const raw = Math.round((workingWeight * fraction) / inc) * inc;
        if (workingWeight <= 20) return null;
        return Math.min(workingWeight - inc, Math.max(20, Math.round(raw * 100) / 100));
      }
      return Math.round((workingWeight - Math.max(1, Math.round(workingWeight * (1 - fraction) / step)) * step) * 100) / 100;
    };
    const light = lighter(.5), middle = lighter(.75);
    const second = isBarbell && workingWeight >= 35 && middle > light && middle < workingWeight ? `，再用 ${middle} kg 做 1 组 × 3 次` : '';
    return `若还没做专项热身，先做${ex.name}：${light > 0 ? light + ' kg' : isBarbell ? '空杆（20 kg）' : '选轻松的阻力'} × 6 次${second}。按实际器械选轻松的档位。`;
  }

  function nextAdvice(record, history, plan, feeling, changes, steps) {
    if (window.jianlianData.needsActionCheck(record)) return [];
    const prior = priorRecords(record, history);
    const samePlan = record.planId ? prior.filter(item => item.planId === record.planId) : [];
    if (record.mode === 'quick') {
      const ref = samePlan.find(item => item.mode === 'detail' && !window.jianlianData.needsActionCheck(item) && item.exercises?.some(ex => comparableRows(ex).length));
      const exercise = ref?.exercises.find(ex => comparableRows(ex).length);
      const name = exercise?.name;
      const intro = exercise ? `最近一次详记（${ref.date}）的${name}完成了 ${comparableRows(exercise).map(row => window.jianlianData.loadDescription(exercise,row.weight) + ' × ' + row.reps).join('、')}。` : '';
      const step = feeling === 'hard' ? '记录最先觉得吃力的那一组，按当天能稳定控制的重量开始。' : feeling === 'easy' ? '记录实际重量和次数，看看是否连续超过目标，再决定是否加重。' : '沿用熟悉的安排，记下一组实际表现，留作以后比较。';
      const priorFeeling = conditions[samePlan[0]?.review?.condition];
      const trend = priorFeeling ? `上次这份计划反馈为「${priorFeeling}」。` : '';
      return [`「${record.name}」本次为快速记录，缺少实际动作和组次，暂不能判断应增减多少 kg 或需补哪种热身。${trend}${intro}下次${name ? '从' + name + '开始，' : ''}${step}`];
    }
    const previousSessions = (record.planId ? samePlan : prior).filter(item => item.mode === 'detail' && !window.jianlianData.needsActionCheck(item))
      .map(record => ({ record, sets: workingSetsByAction(record) }));
    const usedMuscles = new Set();
    const findings = [...workingSetsByAction(record).values()].map(ex => {
      const rows = ex.rows;
      const scheduled = record.exercises.filter(item => item.actionId === ex.actionId && item.progressionRun);
      if (scheduled.length && window.jianlianProgression) return scheduled.map(exercise => window.jianlianProgression.advice(exercise, record)).join('\n');
      if (window.jianlianData.assisted(ex)) {
        const sets = rows.map(r => window.jianlianData.loadDescription(ex,r.weight) + ' × ' + r.reps + ' 次').join('、');
        return ex.name + '\n本次：' + sets + '。\n下次先沿用本次辅助档位。辅助越大，承担负荷越小。';
      }
      const targets = (record.loadTargets || []).filter(t => t.actionId === ex.actionId);
      const target = targets.length === 1 ? targets[0] : null;
      const uniform = rows.every(r => r.weight === rows[0].weight);
      const aligned = uniform && target && target.weight === rows[0].weight;
      const short = aligned && rows.some(r => r.reps < target.reps);
      const previous = !window.jianlianData.isPendingAction(ex.actionId) && previousSessions.find(item => item.sets.has(ex.actionId));
      const previousRows = previous?.sets?.get(ex.actionId)?.rows;
      const comparable = uniform && previousRows?.length === rows.length
        && previousRows.every((r,i) => r.weight === rows[i].weight && (r.setIndex ?? i) === (rows[i].setIndex ?? i));
      const reps = rows.map(r => r.reps);
      const delta = comparable ? reps.reduce((a,b) => a+b, 0) - previousRows.reduce((s,r) => s+r.reps,0) : null;
      const baseline = uniform ? `${rows[0].weight ? rows[0].weight + ' kg' : '自重'}，各组 ${reps.join(' / ')} 次` : rows.map(r => r.weight + ' kg × ' + r.reps).join('、');
      const comparison = delta == null ? '' : delta === 0 ? '与最近同重量、同组数记录持平。' : `比最近同重量、同组数记录合计${delta > 0 ? '多' : '少'} ${Math.abs(delta)} 次。`;
      const change = changes.find(c => c.actionId === ex.actionId);
      const exFeeling = exerciseFeeling(record, ex.actionId, feeling);
      if (!exFeeling) return null;
      const weight = rows[0].weight;
      const highEffort = rows.some(row => row.rpe >= 9);
      const step = weightStep(ex.actionId, steps);
      const fallback = missedTrial(target, previous?.record, rows);
      const next = change?.nextWeight ?? fallback ?? (uniform && weight > 0 && exFeeling === 'hard' && (short || highEffort || delta < 0) ? adjustedWeight(weight, false, step) : weight);
      const difference = Math.round((next - (fallback != null ? target.weight : weight)) * 100) / 100;
      let load = uniform ? weight > 0 ? `维持 ${weight} kg（调整 0 kg）` : '保持无外加重量（调整 0 kg）'
        : `沿用各组安排（每组调整 0 kg）：${baseline}`;
      if (difference) load = `${difference > 0 ? '增加' : '减少'} ${Math.abs(difference)} kg，下次试 ${next} kg`;
      const dose = aligned || fallback != null ? `，目标 ${target.sets} 组 × ${target.reps} 次` : uniform ? `，按本次 ${rows.length} 组、各组 ${reps.join(' / ')} 次起步` : '';
      let reason;
      if (fallback != null) {
        const miss = rows.find(row => row.weight === target.weight && row.reps < target.reps);
        reason = `试重 ${target.weight} kg 时有一组做了 ${miss.reps}/${target.reps} 次。下次从上次完成全部目标的 ${fallback} kg 开始；若仍难以保持动作质量，提前结束该组，不用补次数。`;
      }
      else if (difference > 0) reason = (change.twiceEasy ? '连续两次完成全部目标组次，两次反馈都是轻松。' : '连续两次完成全部目标组，末组还有超额次数。') + (difference / weight > .1 ? '这一档跨度较大，可先维持原重。' : '') + `热身后首组试 ${next} kg。能规范完成 ${change.reps} 次再继续用新重量；任何一组明显变形或做不足 ${change.reps} 次就收组，按实记录。休息充分后，剩余组退回 ${weight} kg；仍吃力就收组。若此次试重未达标，下一次先从 ${weight} kg 重新确认。`;
      else if (difference < 0) reason = `本次反馈困难，${short ? '有组次低于目标' : highEffort ? '有工作组 RPE 达到 9 或以上' : '同重量、同组数的总次数比上次少'}。按实际器械选接近的较轻档。`;
      else if (aligned && rows.length < target.sets) reason = `本次记录了 ${rows.length}/${target.sets} 个正式组，下次优先补齐记录并完成目标组数。`;
      else if (short) reason = '部分组次数低于目标，先尝试在原重下完成目标次数。';
      else if (exFeeling === 'hard' || highEffort) reason = '下次先观察热身和第一组的动作质量，若明显吃力就提前结束该组。';
      else if (!step && weight > 0 && ['easy','hard'].includes(exFeeling)) reason = '先在个人中心的训练设置里填写这个动作的最小调重档位，再按实际器械调整。';
      else if (exFeeling === 'easy' && aligned && performance(record, target)?.met) reason = '本次已轻松达标。下次在相同目标下再次完成全部组次并反馈轻松，即可建议加一档。';
      else if (exFeeling === 'easy') reason = '这次感觉轻松，但缺少可核对的同重量计划目标。下次按计划记录完整组次，再评估加重。';
      else reason = '下次先重复这次安排，记录末组次数以便比较。';
      const prevExFeeling = exerciseFeeling(previous?.record, ex.actionId, previous?.record?.review?.condition);
      const lastFeeling = conditions[prevExFeeling] || '未填感受';
      const lastLine = previousRows ? `上次（${previous.record.date}）：${describeSets(previousRows)} · ${lastFeeling}`
        : `上次：暂无${record.planId ? '这份计划中' : ''}该动作的详细记录`;
      return `${ex.name}\n${lastLine}\n本次：${describeSets(rows)} · ${feelings[exFeeling]}\n下次目标：${load}${dose}。\n${reason}${comparison}\n热身：${warmupAdvice(ex, record, uniform ? next : weight, usedMuscles, step)}`;
    }).filter(Boolean);
    return findings.length ? findings
      : (feelings[feeling] ? [`「${record.name}」这次感觉${feelings[feeling]}。没有可比较的正式组，下次先记录一个主动作的工作重量和实际次数。`] : []);
  }

  // Recheck the prescription so an intervening plan edit wins over an older suggestion.
  function applyOnce(plan, exercises, changes) {
    const current = targets(plan);
    let applied = 0;
    for (const change of changes || []) {
      if (!Number.isFinite(change.nextWeight) || change.nextWeight <= 0 || change.nextWeight > 1000) continue;
      const matching = exercises.filter(exercise => exercise.actionId === change.actionId);
      if (matching.length !== 1 || !current.some(item => sameTarget(item, change))) continue;
      for (const row of matching[0].rows) if (!row.type || row.type === 'normal') row.weight = change.nextWeight;
      applied++;
    }
    return applied;
  }

  window.jianlianReview = { feelings, conditions, painRegions, painStates, maxWeight, peakLabel, targets, proposals, nextAdvice, applyOnce, adjustPlan, weightStep, missedTrial, workingSetsByAction };
})();
