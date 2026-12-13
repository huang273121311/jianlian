(() => {
  function validSet(row) { return window.jianlianData.validRow(row); }

  function previousExercise(actionId, records) {
    if (window.jianlianData.isPendingAction(actionId)) return null;
    for (const record of records) {
      const exercise = record.exercises?.find(item => window.jianlianData.identify(item).actionId === actionId);
      if (exercise) return { exercise, date: record.date };
    }
    return null;
  }

  function detailRecords(history, today) {
    return history.filter(record => record.mode === 'detail' && record.date <= today && !window.jianlianData.needsActionCheck(record))
      .reverse().sort((a, b) => b.date.localeCompare(a.date));
  }

  function latestSets(actionId, history, today) {
    return previousExercise(actionId, detailRecords(history, today))?.exercise.rows?.filter(validSet) || [];
  }

  function prepareExercises(plan, history, today) {
    const records = detailRecords(history, today);
    return plan.exercises.map(exercise => {
      const identity = window.jianlianData.identify(exercise);
      const record = previousExercise(identity.actionId, records);
      const previous = record?.exercise;
      const actual = new Map(previous?.rows?.map((row, index) => [row.setIndex ?? index, row]));
      return {
        name: exercise.name,
        actionId: identity.actionId,
        candidateIds: identity.candidateIds,
        ...(exercise.progressionRun ? { progressionRun: structuredClone(exercise.progressionRun) } : {}),
        ...(window.jianlianData.assisted(identity) ? { bodyWeight: exercise.bodyWeight ?? null } : {}),
        rest: exercise.rest ?? previous?.rest ?? previous?.rows?.find(row => row.rest != null)?.rest ?? null,
        rows: Array.from({ length: exercise.sets }, (_, index) => {
          const matched = actual.get(index);
          const spec = exercise.setsList?.[index] ?? exercise;
          const fallback = { weight: spec.weight ?? null, reps: spec.reps ?? null };
          const useHistory = matched && validSet(matched) && (matched.type || 'normal') === (spec.type || 'normal');
          return {
            weight: fallback.weight ?? (useHistory ? matched.weight : null),
            reps: fallback.reps ?? (useHistory ? matched.reps : null),
            source: useHistory && (fallback.weight == null || fallback.reps == null) ? 'history' : 'plan',
            previous: useHistory ? { weight: matched.weight, reps: matched.reps } : null,
            type: spec.type || 'normal', rpe: null, note: '',
            done: false,
          };
        }),
      };
    });
  }

  function nextPosition(exercises, after) {
    const pending = exercises.flatMap((exercise, index) => exercise.rows
      .map((row, set) => ({ row, index, set }))
      .filter(({ row }) => !row.done && !row.skipped));
    if (!after) return pending[0];
    return pending.find(item => item.index > after.index || item.index === after.index && item.set > after.set) || pending[0];
  }

  function currentPosition(workout) {
    const { exercises, cursor } = workout;
    const row = cursor && exercises[cursor.index]?.rows[cursor.set];
    return row && !row.done && !row.skipped ? { ...cursor, row } : nextPosition(exercises);
  }

  function advance(workout, position) {
    const next = nextPosition(workout.exercises, position);
    workout.cursor = next ? { index: next.index, set: next.set } : null;
  }

  function elapsedMs(workout, now = Date.now()) {
    const clock = workout.clock;
    return (clock?.accumulatedMs || 0) + (clock?.runningSince != null ? Math.max(0, now - clock.runningSince) : 0);
  }

  function formatDuration(ms) {
    const seconds = Math.floor(ms / 1000);
    return seconds < 60 ? `${seconds}s` : `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, '0')}s`;
  }

  function renderWorkout(workout, context) {
    const { actionButton, icon } = context;
    const selection = currentPosition(workout);
    const rows = workout.exercises.flatMap(exercise => exercise.rows);
    const complete = rows.filter(row => row.done).length;
    const volume = workout.exercises.reduce((total, ex) => total + ex.rows.reduce((sum,row) => {
      const values = row.done && row.confirmedValues;
      return values ? sum + (window.jianlianData.effectiveLoad(ex, values.weight) ?? 0) * values.reps : sum;
    },0),0);
    const baseline = context.history.filter(record => record.id !== workout.recordId && record.date <= (workout.date || context.dateKey()));
    const prRows = new Set();
    workout.exercises.forEach((exercise, index) => exercise.rows.forEach((row, set) => {
      if (!row.done) return;
      const actual = { ...row, ...row.confirmedValues };
      if (window.jianlianData.isPR(exercise, actual, baseline)) prRows.add(`${index}:${set}`);
    }));
    const earlier = workout.planId ? detailRecords(baseline.filter(item => item.planId === workout.planId), workout.date || context.dateKey()) : [];
    return `<div class="wr-stats${workout.editRecord || workout.backfill ? ' history-stats' : ''}" aria-label="训练统计">
      ${workout.editRecord || workout.backfill ? '' : context.actionButton('toggle-workout-clock',
        `<strong data-workout-elapsed>${formatDuration(elapsedMs(workout))}</strong><span>${workout.clock?.runningSince != null ? '暂停计时' : workout.clock?.accumulatedMs != null ? '继续计时' : '开始计时'}</span>`, 'wr-clock')}
      <div><strong>${volume} <small>kg</small></strong><span>训练量</span></div>
      <div><strong>${complete} / ${rows.length}</strong><span>组数</span></div>
    </div>
    <div class="wr-cards">${workout.exercises.map((exercise, index) => renderCard(exercise, index, selection, { ...context, prRows, editingHistory: workout.editingHistory, earlier, targets: workout.loadTargets || [] })).join('') || `<div class="wr-empty">${icon('dumbbell')}<p>还没有动作，点击下方「添加动作」开始。</p></div>`}</div>
    <div class="wr-table-actions">
      ${actionButton('add-exercise', `${icon('plus')}添加动作`, 'secondary wr-wide')}
      ${workout.temporary && !workout.editRecord && !workout.backfill ? actionButton('temporary-ai', `${icon('spark')}文字整理`, 'secondary wr-wide') : ''}
    </div>`;
  }

  function renderCard(exercise, index, selection, context) {
    const { actionButton, icon, escapeHTML } = context;
    const confirmed = exercise.rows.filter(row => row.done).length;
    const target = context.targets.find(item => item.actionId === exercise.actionId);
    const previous = context.earlier.find(record => record.exercises?.some(ex => ex.actionId === exercise.actionId && ex.rows?.some(r => !r.type || r.type === 'normal')));
    const confirmedRows = exercise.rows.filter(row => row.done && (!row.type || row.type === 'normal')).map(row => ({ ...row, ...row.confirmedValues }));
    const fallback = !context.editingHistory && window.jianlianReview.missedTrial(target, previous, confirmedRows);
    const pending = exercise.rows.some(row => !row.done && !row.skipped && (!row.type || row.type === 'normal'));
    const scheduled = exercise.progressionRun;
    const restPresets = [60, 90, 120, 180];
    const restEffective = exercise.rest ?? exercise.rows.find(row => row.rest != null)?.rest ?? 90;
    const restCustom = Boolean(exercise.restCustom) || !restPresets.includes(restEffective);
    let progressionHint = '';
    if (scheduled?.rule.mode === 'performance') {
      const { target, rule } = scheduled;
      const load = window.jianlianData.assisted(exercise) ? '辅助重量' : '重量';
      const change = target.reps < (target.goalReps ?? target.reps) ? '下次保持重量，提高每组次数目标'
        : `下次${load}${rule.cycleWeightDelta > 0 ? '增加' : '减少'} ${Math.abs(rule.cycleWeightDelta)} kg`;
      progressionHint = `全部正式组做到 ${target.reps} 次${target.requireEasy ? '且练后反馈轻松' : ''}，${change}。`;
    } else if (scheduled) {
      progressionHint = scheduled.rule.advanceOn === 'target_met' ? '全部目标组次完成后推进。' : '完成训练后推进。';
    }
    return `<section class="wr-card">
      <header class="wr-card-head">
        ${actionButton('workout-action-detail', `<span class="wr-thumb" aria-hidden="true">${icon('dumbbell')}</span><span class="wr-card-title"><h3>${escapeHTML(exercise.name)}${icon('info')}</h3><small>${confirmed} / ${exercise.rows.length} 组已完成${exercise.feeling && window.jianlianReview?.feelings?.[exercise.feeling] ? ` · ${window.jianlianReview.feelings[exercise.feeling]}` : ''}${window.jianlianData.isPendingAction(exercise.actionId) ? ' · 动作待确认' : ''}</small></span>`, 'wr-card-trigger', `data-index="${index}" aria-label="查看${escapeHTML(exercise.name)}演示与记录"`)}
        ${actionButton('edit-exercise', icon('more'), 'icon-button wr-more', `data-index="${index}" aria-label="编辑或替换${escapeHTML(exercise.name)}"`)}
      </header>
      ${context.assistanceControls(exercise,index,'session')}
      ${scheduled ? `<p class="helper">${scheduled.rule.mode === 'performance' ? '本次目标' : '周期目标'} ${escapeHTML(window.jianlianProgression.describe(scheduled.target))}。${progressionHint}</p>` : ''}
      <p class="helper trial-hint" ${fallback && pending ? '' : 'hidden'}>${fallback && pending ? `试重未达到每组 ${target.reps} 次。休息充分后，剩余组可退回上次完成目标的 ${fallback} kg；若动作仍变形就收组。` : ''}</p>
      <div class="wr-table${context.editingHistory ? ' history-table' : ''}">
        <div class="wr-tr wr-th" aria-hidden="true"><span>组</span><span>上次</span><span>${window.jianlianData.assisted(exercise) ? '辅助 kg' : 'kg'}</span><span>次</span><span>${context.editingHistory ? '' : '完成'}</span></div>
        ${exercise.rows.map((row, set) => renderRow(exercise, index, set, row, selection, context)).join('')}
      </div>
      <div class="wr-exercise-feeling${confirmed === exercise.rows.length && !exercise.feeling ? ' is-ready' : ''}" role="group" aria-label="${escapeHTML(exercise.name)}动作体感" ${!context.editingHistory && confirmed > 0 ? '' : 'hidden'}><span class="wr-feeling-label">${confirmed === exercise.rows.length && !exercise.feeling ? '本动作体感' : '动作体感'}</span><div class="wr-feeling-pills">${[['easy', '轻松'], ['normal', '正常'], ['hard', '困难']].map(([val, label]) => actionButton('set-exercise-feeling', label, `wr-feeling-pill is-${val}${exercise.feeling === val ? ' selected' : ''}`, `data-index="${index}" data-feeling="${val}" aria-pressed="${exercise.feeling === val}"`)).join('')}</div></div>
      <div class="wr-exercise-rest"><span class="wr-rest-label">组间休息</span><div class="wr-rest-chips" role="group" aria-label="${escapeHTML(exercise.name)}组间休息">${restPresets.map(seconds => actionButton('set-exercise-rest', `${seconds}s`, `wr-rest-chip${!restCustom && restEffective === seconds ? ' selected' : ''}`, `data-index="${index}" data-seconds="${seconds}" aria-pressed="${!restCustom && restEffective === seconds}"`)).join('')}${actionButton('custom-exercise-rest', restCustom && !restPresets.includes(restEffective) ? `${restEffective}s` : '自定义', `wr-rest-chip${restCustom ? ' selected' : ''}`, `data-index="${index}" aria-pressed="${restCustom}"`)}</div>${restCustom ? `<label class="wr-rest-custom">自定义秒数<input type="number" min="0" max="${window.jianlianData.maxRest}" inputmode="numeric" enterkeyhint="done" data-exercise-rest="${index}" value="${exercise.rest ?? ''}" placeholder="90" aria-label="${escapeHTML(exercise.name)}自定义组间休息秒数"></label>` : ''}</div>
      ${actionButton('add-set', `${icon('plus')}添加组`, 'secondary wr-add-set', `data-index="${index}"`)}
    </section>`;
  }

  function renderRow(exercise, index, set, row, selection, context) {
    const { actionButton, icon, escapeHTML } = context;
    const active = selection?.index === index && selection?.set === set;
    const state = row.done ? 'done' : row.skipped ? 'skipped' : '';
    const prev = row.previous ? `${row.previous.weight}×${row.previous.reps}` : '—';
    const pr = context.prRows.has(`${index}:${set}`);
    const difference = row.previous && row.weight != null ? row.weight - row.previous.weight : 0;
    const rowAttrs = `data-index="${index}" data-row="${set}"`;
    return `<div class="wr-set" data-set-key="${index}:${set}"><div class="wr-tr ${state}${active && !context.editingHistory ? ' current' : ''}">
      ${actionButton('row-options', `${set + 1}`, 'wr-set-no set-number', `data-index="${index}" data-row="${set}" aria-expanded="${Boolean(row.expanded)}" aria-label="${escapeHTML(exercise.name)}第 ${set + 1} 组设置"`)}
      ${row.previous ? actionButton('restore-previous', `${escapeHTML(prev)}${difference ? `<small>${difference > 0 ? '↑' : '↓'} ${Math.abs(difference)}kg</small>` : ''}`, 'wr-prev previous-fill', `data-index="${index}" data-row="${set}" aria-label="回填上次${row.previous.weight}公斤${row.previous.reps}次"`) : `<span class="wr-prev">${escapeHTML(prev)}</span>`}
      <label class="wr-cell"><input type="number" min="0" max="1000" step="any" inputmode="decimal" enterkeyhint="next" data-set-input data-session="${index}" data-row="${set}" data-field="weight" value="${row.weight ?? ''}" placeholder="—" aria-label="${escapeHTML(exercise.name)}第 ${set + 1} 组${window.jianlianData.assisted(exercise) ? '辅助重量' : '重量'}"></label>
      <label class="wr-cell"><input type="number" min="1" max="200" step="1" inputmode="numeric" enterkeyhint="next" data-set-input data-session="${index}" data-row="${set}" data-field="reps" value="${row.reps ?? ''}" placeholder="—" aria-label="${escapeHTML(exercise.name)}第 ${set + 1} 组次数"></label>
      ${context.editingHistory ? '<span></span>' : actionButton('flow-confirm', `<span class="wr-check-circle">${icon('check')}</span>`, `wr-check${row.done ? ' checked' : ''}`, `data-index="${index}" data-row="${set}" aria-label="${row.done ? '撤销完成' : '完成'}${escapeHTML(exercise.name)}第 ${set + 1} 组" aria-pressed="${row.done}"`)}
    </div>
    <div class="wr-weight-steps${context.nudgeKey === `${index}:${set}` ? ' open' : ''}" data-key="${index}:${set}" role="group" aria-label="${escapeHTML(exercise.name)}第 ${set + 1} 组重量微调">${[-1.25, 1.25].map(delta => actionButton('nudge-weight', `${delta < 0 ? '−' : '+'}1.25 kg`, 'wr-weight-step', `${rowAttrs} data-delta="${delta}" aria-label="第 ${set + 1} 组重量${delta < 0 ? '减少' : '增加'} 1.25 公斤"`)).join('')}</div>
    <div class="row-meta-bar">${window.jianlianData.assisted(exercise) ? `<small data-load-preview="${set}">${window.jianlianData.loadDescription(exercise,row.weight)}</small>` : ''}${row.type && row.type !== 'normal' || row.rpe || row.note ? `<small>${window.jianlianData.types[row.type] || '正式'}${row.rpe ? ` · RPE ${row.rpe}` : ''}${row.note ? ' · 有备注' : ''}</small>` : ''}${pr ? '<strong class="pr-tag">新纪录</strong>' : ''}</div>
    ${row.expanded ? `<div class="row-options"><label style="grid-column:1 / -1">组类型<select class="input" data-session="${index}" data-row="${set}" data-field="type">${Object.entries(window.jianlianData.types).map(([value, label]) => `<option value="${value}" ${(row.type || 'normal') === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label><div class="row-rpe"><span>本组体感（选填）</span><div class="rpe-chips" role="group" aria-label="本组体感">${[[7, '轻松 7'], [8, '适中 8'], [9, '吃力 9'], [10, '力竭 10']].map(([val, label]) => actionButton('set-row-rpe', label, `rpe-chip${row.rpe === val ? ' selected' : ''}`, `${rowAttrs} data-rpe="${val}" aria-pressed="${row.rpe === val}"`)).join('')}</div></div><label class="row-note">本组备注<input class="input" maxlength="200" data-session="${index}" data-row="${set}" data-field="note" value="${escapeHTML(row.note || '')}" placeholder="选填"></label><div class="row-options-actions">
      ${!context.editingHistory && !row.done ? actionButton('flow-skip', row.skipped ? '恢复本组' : '跳过本组', 'secondary', rowAttrs) : ''}
      ${actionButton('remove-set', '删除本组', 'destructive-button', rowAttrs)}
    </div></div>` : ''}</div>`;
  }

  window.jianlianSetFlow = { prepareExercises, latestSets, currentPosition, advance, validSet, renderWorkout, elapsedMs, formatDuration };
})();
