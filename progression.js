(() => {
  const intent = text => {
    const value = String(text || '').normalize('NFKC');
    const progressionLabel = /(?:加重|进阶|递增|递进)规则|循环|周期|递进/i.test(value);
    const loadChange = /(?:下周|每周|下次|连续.{0,6}次|达标|RPE.{0,6}|完成.{0,10}|每(?:次|场|练一次)|第[二三四五六七八九十\d]+次).{0,20}(?:加|增加|加重|递增|减重|减少|降低)\s*\d+(?:\.\d+)?\s*(?:kg|公斤|千克)/i.test(value);
    const explicitCycle = /每(?:次|场|练一次).{0,16}(?:加重|增加|递增|减重|减少|降低)|第[二三四五六七八九十\d]+次.{0,20}(?:kg|公斤|千克)|(?:等|当|完成|达到).{0,45}(?:之后|后|再).{0,8}(?:增加|加重)|(?:加|增加|加重|递增)\s*\d+(?:\.\d+)?\s*(?:kg|公斤|千克)/i.test(value);
    return progressionLabel || loadChange || explicitCycle;
  };
  const rounded = value => Math.round(value * 1000) / 1000;
  function declaredCycleLength(source) {
    const match = source.match(/([一二三四五六七八九十\d]+)\s*(?:个|次)?(?:为|是)?一(?:个)?循环/);
    if (!match) return null;
    return ({ 一:1, 二:2, 三:3, 四:4, 五:5, 六:6, 七:7, 八:8, 九:9, 十:10 })[match[1]] ?? Number(match[1]);
  }

  // Validated schedule data drives execution. Model output never becomes executable code.
  function validate(rule, requireWeight = false) {
    if (!rule || typeof rule !== 'object' || !Array.isArray(rule.stages) || !rule.stages.length || rule.stages.length > 12) throw new Error('周期安排需要 1 至 12 个训练阶段。');
    const bounded = (value, min, max, integer = false) => Number.isFinite(value) && value >= min && value <= max && (!integer || Number.isInteger(value));
    if (rule.baseWeight != null && !bounded(rule.baseWeight, 0, 1000) || requireWeight && rule.baseWeight == null) throw new Error('请填写周期的起始重量。');
    if (!bounded(rule.cycleWeightDelta, -1000, 1000) || !bounded(rule.cycleRepDelta, -199, 199, true)) throw new Error('请核对每个循环的重量与次数变化。');
    if (!['target_met', 'training_completed'].includes(rule.advanceOn)) throw new Error('请选择周期推进条件。');
    if (!Number.isSafeInteger(rule.cursor) || rule.cursor < 0) throw new Error('周期进度有误，请重新识别安排。');
    if (typeof rule.id !== 'string' || !rule.id || typeof rule.source !== 'string') throw new Error('周期缺少可追溯的原始安排。');
    if (rule.stages.some(stage => !bounded(stage.sets, 1, 20, true) || !bounded(stage.reps, 1, 200, true) || !bounded(stage.weightOffset, -1000, 1000))) throw new Error('请核对周期各阶段的组数、次数和重量。');
    if (rule.mode === 'performance' && (rule.stages.length !== 1 || !bounded(rule.minReps, 1, rule.stages[0].reps, true)
      || rule.cycleWeightDelta === 0 || rule.cycleRepDelta !== 0 || rule.stages[0].weightOffset !== 0
      || rule.advanceOn !== 'target_met' || typeof rule.requireEasy !== 'boolean')) throw new Error('请核对按表现进阶的次数范围和加重量。');
    if (rule.mode === 'performance' && (!bounded(rule.repIncrement ?? 0, 0, 199, true)
      || !bounded(rule.resetReps ?? rule.minReps, 1, rule.stages[0].reps, true))) throw new Error('请核对每次增加的次数和加重后重置的次数。');
    return rule;
  }

  function prescription(rule, cursor = rule.cursor) {
    validate(rule, true);
    if (!Number.isSafeInteger(cursor) || cursor < 0) throw new Error('周期进度有误。');
    let cycle = Math.floor(cursor / rule.stages.length);
    const phase = cursor % rule.stages.length;
    const stage = rule.stages[phase];
    let reps = stage.reps + cycle * rule.cycleRepDelta;
    const increment = rule.mode === 'performance' ? rule.repIncrement ?? 0 : 0;
    if (increment > 0) {
      const firstLength = Math.ceil((stage.reps - rule.minReps) / increment) + 1;
      const reset = rule.resetReps ?? rule.minReps;
      const repeatLength = Math.ceil((stage.reps - reset) / increment) + 1;
      cycle = cursor < firstLength ? 0 : 1 + Math.floor((cursor - firstLength) / repeatLength);
      const position = cycle === 0 ? cursor : (cursor - firstLength) % repeatLength;
      reps = Math.min(stage.reps, (cycle === 0 ? rule.minReps : reset) + position * increment);
    }
    const weight = rounded(rule.baseWeight + cycle * rule.cycleWeightDelta + stage.weightOffset);
    if (weight < 0 || weight > 1000 || reps < 1 || reps > 200) throw new Error('周期已超出可执行范围，请编辑后续安排。');
    return { cycle: cycle + 1, phase: phase + 1, weight, sets: stage.sets, reps,
      ...(rule.mode === 'performance' ? { mode: 'performance',
        minReps: increment > 0 ? reps : cycle > 0 ? rule.resetReps ?? rule.minReps : rule.minReps,
        goalReps: stage.reps, requireEasy: rule.requireEasy && reps === stage.reps } : {}) };
  }

  function singleAction(source, custom) {
    const matches = [...window.jianlianData.library, ...custom].flatMap(action => [action.name, ...(action.aliases || [])]
      .filter(name => name.length >= 2 && source.includes(name)).map(name => ({ name, actionId: action.id })));
    const names = [...new Set(matches.map(match => match.name))].filter(name => !matches.some(other => other.name !== name && other.name.includes(name)));
    if (names.length !== 1) return null;
    const matched = names[0];
    const withoutMatched = source.replaceAll(matched, ' ');
    if (/飞鸟|划船|深蹲|硬拉|推举|弯举|臂屈伸|侧平举|下拉|夹胸|面拉|推胸|腿举|卷腹|提踵|耸肩|卧推|引体|撑/.test(withoutMatched)) return null;
    const matchedIndex = source.indexOf(matched);
    const afterMatched = source.slice(matchedIndex + matched.length);
    const paramStart = afterMatched.search(/起始|初始|先以|先用|从|目前|能做|平时|每次|每组|做\s*\d+|练\s*\d+|完成\s*\d+|\d+\s*(?:[x*×组次]|kg|公斤|千克)/i);
    if (paramStart > 0) {
      const between = afterMatched.slice(0, paramStart).replace(/[\s,，、。;；:：·\-—]+/g, '');
      if (between && !/^(?:训练|计划|动作|安排|一般|大概|左右|目前|平时)+$/.test(between)) return null;
    }
    return window.jianlianData.matchPlanAction(matched, custom);
  }

  // This recognises an explicit rep range and an explicit easy-at-the-top increase.
  // Other conditional language continues to the model instead of losing conditions.
  function performancePlan(source, custom = [], rest = null) {
    const text = source.normalize('NFKC');
    if (/循环|热身|辅助|疼|痛|RPE|减重|降重|减少|减轻|降低|递减|每周|每月|停止|停训|连续|两次|加组|减组|睡眠|恢复|疲劳|日期|小时|分钟|休息|同时|必须|只有/i.test(text)) return null;
    const range = text.match(/每组\s*(\d+)\s*[-~～至到]\s*(\d+)\s*(?:次|下)/);
    const sets = text.match(/(?:做|练|完成)?\s*(\d+)\s*组/);
    const base = text.match(/(?:起始|初始|先以|先用|从|目前.{0,12}(?:能做|做))\s*(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)/i);
    const trigger = text.match(/(?:等|当)[^。\n]{0,30}轻松[^。\n]{0,20}每组\s*(\d+)\s*(?:次|下)[^。\n]{0,12}(?:再|才)\s*(?:增加|加重)\s*(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)/i);
    if (!range || !sets || !base || !trigger || Number(range[2]) !== Number(trigger[1])) return null;
    const holdClauses = text.match(/如果[^。\n]+/g) || [];
    if (holdClauses.some(clause => !/最后一组[^。\n]*只能做\s*\d+\s*次[^。\n]*下次[^。\n]*保持(?:原来)?的?重量/.test(clause))) return null;
    const quantities = [...text.matchAll(/(\d+)\s*(组|次|下)/g)];
    if (quantities.some(match => match[2] === '组' ? Number(match[1]) !== Number(sets[1])
      : Number(match[1]) !== Number(trigger[1]) && !holdClauses.some(clause => clause.includes(match[0]) && Number(match[1]) < Number(trigger[1])))) return null;
    const identity = singleAction(text, custom);
    if (!identity) return null;
    const loads = [...text.matchAll(/(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)/gi)].map(match => Number(match[1]));
    if (loads.some(load => load !== Number(base[1]) && load !== Number(trigger[2]))) return null;
    const rule = { id: window.jianlianData.newId(), baseWeight: Number(base[1]),
      stages: [{ sets: Number(sets[1]), reps: Number(trigger[1]), weightOffset: 0 }],
      cycleWeightDelta: Number(trigger[2]), cycleRepDelta: 0, advanceOn: 'target_met',
      mode: 'performance', minReps: Number(range[1]), requireEasy: true,
      cursor: 0, source, origin: 'local', confirmed: false };
    validate(rule);
    return [{ ...identity, sets: rule.stages[0].sets, reps: rule.minReps, weight: rule.baseWeight, rest, progression: rule }];
  }

  function ascendingSets(source, custom = [], rest = null) {
    const text = source.normalize('NFKC').replace(/[×✕＊]/g, 'x').trim();
    const match = text.match(/^(.+?)\s*(\d+)\s*[x*]\s*(\d+)\s*[,，]?\s*(?:起始|初始)(?:重量)?\s*(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)\s*[,，]?\s*每组(?:重量)?(?:递增|增加|加重)\s*(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)[。.]?$/i);
    if (!match) return null;
    const identity = window.jianlianData.matchPlanAction(match[1].trim(), custom);
    const sets = Number(match[2]), reps = Number(match[3]), weight = Number(match[4]), delta = Number(match[5]);
    if (sets < 1 || sets > 20 || reps < 1 || reps > 200 || weight + (sets - 1) * delta > 1000) throw new Error('请核对逐组递增的重量和组次。');
    return [{ ...identity, sets, reps, weight, rest,
      setsList: Array.from({ length: sets }, (_, index) => ({ type: 'normal', weight: rounded(weight + index * delta), reps })) }];
  }

  function fromWorkflow(value, source) {
    if (value == null) return null;
    try {
      if (!intent(source) || !Array.isArray(value.questions) || value.questions.length) return null;
      if (!value.cycle_rule_quote || !source.includes(value.cycle_rule_quote)
        || !Array.isArray(value.stages) || value.stages.some(stage => !stage.source_quote || !source.includes(stage.source_quote))) return null;
      const length = declaredCycleLength(source);
      if (length && value.stages.length !== length) return null;
      const rule = { id: window.jianlianData.newId(), baseWeight: value.base_weight_kg,
        stages: value.stages?.map(stage => ({ sets: stage.sets, reps: stage.reps, weightOffset: stage.weight_offset_kg })),
        cycleWeightDelta: value.cycle_weight_delta_kg, cycleRepDelta: value.cycle_rep_delta,
        advanceOn: value.advance_on, cursor: 0, source, origin: 'ai', confirmed: false };
      validate(rule);
      return rule;
    } catch {
      return null;
    }
  }

  function localPlan(source, custom = [], rest = null) {
    const performance = performancePlan(source, custom, rest);
    if (performance) return performance;
    if (!intent(source)) return null;
    const text = source.normalize('NFKC').replace(/[×✕＊]/g, 'x');
    // Conditional prescriptions and multiple actions belong to the workflow.
    if (/除非|如果|除外|不要|不加|感觉|RPE|按状态|热身|辅助|完成(?:即|就)|无论/i.test(text)) return null;
    const pairs = [...text.matchAll(/(\d+)\s*[x*]\s*(\d+)/gi)];
    if (!pairs.length) return null;
    const prefix = text.slice(0, pairs[0].index);
    const rawName = prefix.split(/[,，。\n]|起始|初始|基础|每次|这次|第一次/)[0].trim().replace(/(?:的)?(?:训练)?计划(?:是)?$/, '').trim();
    if (!rawName || rawName.length > 40 || /[\d]/.test(rawName)) return null;
    const identity = window.jianlianData.matchPlanAction(rawName, custom);
    if (identity.actionId.startsWith('custom:')) return null;
    const base = text.match(/(?:起始|初始|基础)(?:重量)?\s*(?:为|是|用)?\s*(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)/i);
    const baseWeight = base ? Number(base[1]) : null;
    let stages;
    let cycleWeightDelta = 0;
    let cycleRepDelta = 0;
    if (pairs.length === 1) {
      const delta = text.match(/每(?:次|场|练一次)\s*(?:训练)?\s*(?:重量)?\s*(?:增加|加重|递增)\s*(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)/i);
      if (!delta || /循环|周期|减重|减少|下次|第二|第三/.test(text)) return null;
      const residual = text.slice(rawName.length).replace(base?.[0] || /$^/, '').replace(pairs[0][0], '').replace(delta[0], '')
        .replace(/每次(?:做)?|的(?:训练)?计划(?:是)?|重量(?:的话|了话)?|做/g, '').replace(/[\s,，。:：]/g, '');
      if (residual) return null;
      stages = [{ sets: Number(pairs[0][1]), reps: Number(pairs[0][2]), weightOffset: 0 }];
      cycleWeightDelta = Number(delta[1]);
    } else {
      if (!/循环|周期/.test(text) || !/回到(?:最开始|最初|起始|初始|开始|原来)(?:的)?重量/.test(text)) return null;
      const rep = text.match(/每组.{0,24}(?:多做|增加)\s*([一二三\d]+)\s*(?:个|次)/);
      if (!rep) return null;
      cycleRepDelta = ({ 一: 1, 二: 2, 三: 3 })[rep[1]] ?? Number(rep[1]);
      let offset = 0;
      stages = pairs.map((pair, index) => {
        if (index) {
          const segment = text.slice(pair.index + pair[0].length, pairs[index + 1]?.index ?? text.length);
          const delta = segment.match(/(?:再\s*)?(?:\+|加重|增加|加)\s*(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)/i);
          if (!delta) return null;
          offset = rounded(offset + Number(delta[1]));
        }
        return { sets: Number(pair[1]), reps: Number(pair[2]), weightOffset: offset };
      });
      if (stages.some(stage => !stage)) return null;
      const recurring = text.match(/重量依旧是(.+)的递增/);
      if (recurring) {
        const deltas = [...recurring[1].matchAll(/(\d+(?:\.\d+)?)\s*(?:kg|公斤|千克)/gi)].map(match => Number(match[1]));
        if (!deltas.length || stages.slice(1).some((stage, index) => !deltas.every(delta => delta === rounded(stage.weightOffset - stages[index].weightOffset)))) return null;
      }
      const count = declaredCycleLength(text);
      if (count && count !== stages.length) return null;
      const compact = text.slice(rawName.length).replace(/[\s,，。:：]/g, '');
      const load = String.raw`\d+(?:\.\d+)?(?:kg|公斤|千克)`;
      const canonical = new RegExp([
        `^(?:(?:起始|初始|基础)(?:重量)?(?:为|是|用)?${load})?`,
        String.raw`(?:(?:第一次|这次)(?:做)?)?\d+[x*]\d+`,
        String.raw`(?:(?:第二次|第三次|第四次|第五次|第六次|下次)?(?:做)?\d+[x*]\d+(?:再)?(?:\+|增加|加重|加)` + load + ')+',
        String.raw`(?:[一二三四五六七八九十\d]+(?:个|次)?(?:为|是)?一(?:个)?循环|以上为一循环|一循环)?`,
        '(?:下一循环|第二个小循环|第二循环)(?:重新)?回到(?:最开始|最初|起始|初始|开始|原来)(?:的)?重量',
        String.raw`(?:每组|每组动作)(?:都)?(?:比第一个循环)?(?:多做|增加)[一二三\d]+(?:个|次)`,
        `(?:重量依旧是${load}(?:${load})?的递增)?$`,
      ].join(''), 'i');
      if (!canonical.test(compact)) return null;
      // A following action or an unhandled decrease must never silently disappear.
      if (/减重|减少|深蹲|硬拉|划船|下拉|侧平举/.test(text.slice(prefix.length))) return null;
    }
    const rule = { id: window.jianlianData.newId(), baseWeight, stages, cycleWeightDelta, cycleRepDelta,
      advanceOn: 'target_met', cursor: 0, source, origin: 'local', confirmed: false };
    validate(rule);
    return [{ ...identity, sets: stages[0].sets, reps: stages[0].reps, weight: baseWeight, rest, progression: rule }];
  }

  function materialize(plan, steps = {}) {
    return { ...plan, exercises: plan.exercises.map(exercise => {
      if (!exercise.progression) return exercise;
      const rule = validate(exercise.progression, true);
      if (!rule.confirmed) throw new Error(`请先确认${exercise.name}的周期排期。`);
      const target = prescription(rule);
      const step = steps[exercise.actionId];
      if (step > 0 && Math.abs((target.weight - rule.baseWeight) / step - Math.round((target.weight - rule.baseWeight) / step)) > 0.00001) throw new Error(`${exercise.name}本次目标 ${target.weight} kg 与已设置的 ${step} kg 调重档位不匹配，请编辑周期或器械档位。`);
      const warmups = exercise.setsList?.filter(row => row.type === 'warmup') || [];
      if (warmups.length + target.sets > 20) throw new Error(`${exercise.name}热身与正式组合计超过 20 组，请编辑安排。`);
      const working = Array.from({ length: target.sets }, () => ({ type: 'normal', weight: target.weight, reps: target.minReps ?? target.reps }));
      return { ...exercise, sets: warmups.length + target.sets, weight: target.weight, reps: target.minReps ?? target.reps,
        setsList: [...warmups, ...working], progressionRun: { ruleId: rule.id, cursor: rule.cursor, target, rule: structuredClone(rule) } };
    }) };
  }

  function advance(plans, session, record) {
    const results = [];
    const nextPlans = plans.map(plan => {
      if (plan.id !== session.planId) return plan;
      return { ...plan, exercises: plan.exercises.map(exercise => {
        const rule = exercise.progression;
        if (!rule) return exercise;
        const runs = session.exercises.filter(item => item.progressionRun?.ruleId === rule.id && item.actionId === exercise.actionId);
        const run = runs.length === 1 ? runs[0].progressionRun : null;
        if (!run || run.cursor !== rule.cursor) return exercise;
        const completed = record.exercises.filter(item => item.progressionRun?.ruleId === rule.id && item.actionId === exercise.actionId);
        const rows = completed.length === 1 ? completed[0].rows.filter(row => row.type !== 'warmup') : [];
        const target = run.target;
        const indices = new Set(rows.map(row => row.setIndex));
        const met = rows.length === target.sets && indices.size === rows.length && rows.every(row => row.weight === target.weight && row.reps >= target.reps);
        const advanced = rows.length > 0 && (rule.advanceOn === 'training_completed' || met) && !target.requireEasy;
        const updated = { ...rule, cursor: rule.cursor + Number(advanced),
          ...(rule.mode === 'performance' ? { lastRecordId: record.id } : {}) };
        let next = null;
        try { next = prescription(updated); } catch { /* The next start requires a revised schedule. */ }
        results.push({ ruleId: rule.id, name: exercise.name, actionId: exercise.actionId, advanced, met,
          target, next, cursor: rule.cursor, nextCursor: updated.cursor, advanceOn: rule.advanceOn });
        return { ...exercise, progression: updated };
      }) };
    });
    return { plans: nextPlans, results };
  }

  function rate(plans, record, feeling) {
    if (record.progressionFeedbackLocked) return { plans, record };
    const results = structuredClone(record.progressionResults || []);
    const nextPlans = plans.map(plan => plan.id !== record.planId ? plan : { ...plan, exercises: plan.exercises.map(exercise => {
      const rule = exercise.progression;
      if (rule?.mode !== 'performance' || rule.lastRecordId !== record.id) return exercise;
      const result = results.find(item => item.ruleId === rule.id);
      if (!result || ![result.cursor, result.cursor + 1].includes(rule.cursor)) return exercise;
      const completed = record.exercises.filter(item => item.progressionRun?.ruleId === rule.id && item.actionId === exercise.actionId);
      const rows = completed.length === 1 ? completed[0].rows.filter(row => row.type !== 'warmup') : [];
      result.met = rows.length === result.target.sets && new Set(rows.map(row => row.setIndex)).size === rows.length
        && rows.every(row => row.weight === result.target.weight && row.reps >= result.target.reps);
      const advanced = result.met && (!result.target.requireEasy || feeling === 'easy');
      const updated = { ...rule, cursor: result.cursor + Number(advanced) };
      result.advanced = advanced;
      result.nextCursor = updated.cursor;
      result.feeling = feeling;
      try { result.next = prescription(updated); } catch { result.next = null; }
      return { ...exercise, progression: updated };
    }) });
    return { plans: nextPlans, record: { ...record, progressionResults: results } };
  }

  function describe(target) {
    if (target.mode === 'performance') return `${target.weight} kg · ${target.sets} 组 × ${target.minReps === target.reps ? target.reps : `${target.minReps}–${target.reps}`} 次`;
    return `第 ${target.cycle} 循环 · 第 ${target.phase} 次 · ${target.weight} kg · ${target.sets} 组 × ${target.reps} 次`;
  }

  function advice(exercise, record) {
    const run = record.exercises?.find(item => item.progressionRun?.ruleId === exercise.progressionRun?.ruleId)?.progressionRun;
    if (!run) return null;
    const result = record.progressionResults?.find(item => item.ruleId === run.ruleId);
    if (!result) return `${exercise.name}\n本次周期目标 ${describe(run.target)}。\n本次目标已记录，请以计划中当前确认的排期为准。`;
    const condition = `全部组达到 ${run.target.reps} 次${run.target.requireEasy ? '且反馈轻松' : ''}`;
    const load = window.jianlianData.assisted(exercise) ? '辅助重量' : '重量';
    const change = `${window.jianlianData.assisted(exercise) ? '辅助重量' : ''}${run.rule.cycleWeightDelta > 0 ? '增加' : '减少'} ${Math.abs(run.rule.cycleWeightDelta)} kg`;
    const reason = run.rule.mode === 'performance'
      ? result.advanced ? result.next?.weight === result.target.weight
          ? `${condition}，下次保持${load}，每组目标增加至 ${result.next.reps} 次。`
          : `${condition}，下次${change}，次数重置为 ${result.next?.minReps ?? run.rule.minReps} 次。`
        : `${condition}后再推进，下次保持当前目标。`
      : result.advanced ? '本次已按确认的推进条件进入下一阶段。' : '本次未完成全部目标组次，下次重复本阶段。';
    return `${exercise.name}\n本次目标 ${describe(result.target)}。\n${reason}\n${result.next ? `下次目标：${describe(result.next)}。` : '后续安排已超出范围，请先编辑周期。'}\n训练中可按实际状态调整重量并记录。`;
  }

  window.jianlianProgression = { intent, validate, prescription, fromWorkflow, localPlan, ascendingSets, materialize, advance, rate, describe, advice };
})();
