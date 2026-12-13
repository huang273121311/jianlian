const { test } = require('node:test');
const assert = require('node:assert/strict');
global.window = {};
for (const script of ['exercise-sample', 'training-data', 'progression', 'workout', 'training-review']) require('../' + script + '.js');
const data = window.jianlianData;
const progression = window.jianlianProgression;
const cycle = '杠铃卧推，起始80kg，这次做5×7，第二次做5×5 +5kg，第三次做5×3 再+5kg，第四次做5×1 再+5kg，四个为一循环，第二个小循环重新回到最开始的重量，每组动作都比第一个循环多做一个，重量依旧是5kg 5kg的递增';

function fixture(text = cycle) {
  const [exercise] = data.parsePlanLocally(text);
  exercise.progression.confirmed = true;
  return { id: 'plan', name: '周期卧推', exercises: [exercise] };
}

function complete(plan, repetitions) {
  const session = { planId: plan.id, exercises: window.jianlianSetFlow.prepareExercises(progression.materialize(plan), [], '2026-12-05') };
  const record = { id: data.newId(), planId: plan.id, date: '2026-12-05', mode: 'detail', exercises: session.exercises.map(ex => ({ ...ex,
    rows: ex.rows.map((row, index) => ({ ...row, reps: repetitions ?? row.reps, setIndex: index })) })) };
  const update = progression.advance([plan], session, record);
  record.progressionResults = update.results;
  return { plan: update.plans[0], session, record };
}

test('linear schedule keeps sets and reps and adds 2.5kg after each successful session', () => {
  let plan = fixture('杠铃卧推，起始40kg，每次8×8，每次增加2.5kg');
  for (const weight of [40, 42.5, 45]) {
    assert.equal(progression.materialize(plan).exercises[0].weight, weight);
    assert.equal(progression.materialize(plan).exercises[0].sets, 8);
    plan = complete(plan).plan;
  }
});

test('weekly load-rule wording is recognized while ordinary plans still reject hallucinated progression', () => {
  const input = `卧推
训练频率：每周2次，如周一/周四
· 正式组：3组×5次
· 起始重量：55kg
· 加重规则：本周两次都完成3×5，且最后一组RPE≤8，下周加2.5kg
· 组间休息：3–5分钟`;
  assert.equal(progression.intent(input), true);
  assert.equal(progression.intent('卧推3组5次，55kg'), false);
  assert.equal(data.planInput(input).rest, 240);
});

test('unsupported workflow progression preserves editable base draft and warning', async () => {
  const input = `卧推
训练频率：每周2次，如周一/周四
· 正式组：3组×5次
· 起始重量：55kg
· 加重规则：本周两次都完成3×5，且最后一组RPE≤8，下周加2.5kg
· 组间休息：3–5分钟`;
  const result = await data.organizePlanText(input, [], data.planInput(input).rest, async () => new Response(JSON.stringify({
    default_rest_seconds: null,
    exercises: [{
      raw_name: '卧推', sets: 3, reps: 5, weight_kg: 55, rest_seconds: null, rows: [],
      progression: {
        base_weight_kg: 55, stages: [{ sets: 3, reps: 5, weight_offset_kg: 0, source_quote: '正式组：3组×5次' }],
        cycle_weight_delta_kg: 2.5, cycle_rep_delta: 0, advance_on: 'target_met',
        cycle_rule_quote: '下周加2.5kg', questions: ['需要每周两次都完成，且最后一组 RPE≤8'],
      },
    }],
  }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
  assert.equal(result.route, 'dify');
  assert.equal(result.exercises.length, 1);
  assert.equal(result.exercises[0].name, '卧推');
  assert.equal(data.isPendingAction(result.exercises[0].actionId), true);
  assert.equal(result.exercises[0].sets, 3);
  assert.equal(result.exercises[0].reps, 5);
  assert.equal(result.exercises[0].weight, 55);
  assert.equal(result.exercises[0].rest, 240);
  assert.equal(result.exercises[0].progression, undefined);
  assert.match(result.exercises[0].progressionWarning, /设置递增规则/);
});

test('an invalid progression quote degrades to its base prescription', () => {
  const input = '杠铃卧推，每周加2.5kg，4组×8次，起始重量60kg';
  const [exercise] = data.workflowPlan({ exercises: [{
    raw_name: '杠铃卧推', sets: 4, reps: 8, weight_kg: 60, rest_seconds: null, rows: [],
    progression: {
      base_weight_kg: 60, stages: [{ sets: 4, reps: 8, weight_offset_kg: 0, source_quote: '不存在的引用' }],
      cycle_weight_delta_kg: 2.5, cycle_rep_delta: 0, advance_on: 'target_met',
      cycle_rule_quote: '每周加2.5kg', questions: [],
    },
  }] }, input);
  assert.equal(exercise.sets, 4);
  assert.equal(exercise.reps, 8);
  assert.equal(exercise.weight, 60);
  assert.equal(exercise.progression, undefined);
  assert.match(exercise.progressionWarning, /设置递增规则/);
});

test('four-phase schedule resets load each cycle and adds a rep to every phase', () => {
  let plan = fixture();
  const actual = [];
  for (let i = 0; i < 9; i++) {
    const ex = progression.materialize(plan).exercises[0];
    actual.push([ex.weight, ex.sets, ex.reps]);
    plan = complete(plan).plan;
  }
  assert.deepEqual(actual, [[80,5,7], [85,5,5], [90,5,3], [95,5,1], [80,5,8], [85,5,6], [90,5,4], [95,5,2], [80,5,9]]);
});

test('missed reps repeat phase, retry cannot advance twice, explicit completed policy advances', () => {
  const plan = fixture();
  const failed = complete(plan, 3);
  assert.equal(failed.plan.exercises[0].progression.cursor, 0);
  assert.equal(failed.record.progressionResults[0].advanced, false);
  const success = complete(plan);
  assert.equal(success.plan.exercises[0].progression.cursor, 1);
  assert.equal(progression.advance([success.plan], success.session, success.record).plans[0].exercises[0].progression.cursor, 1);
  plan.exercises[0].progression.advanceOn = 'training_completed';
  assert.equal(complete(plan, 3).plan.exercises[0].progression.cursor, 1);
});

test('missing weight, unconfirmed schedule and equipment mismatch require correction', () => {
  const [ex] = data.parsePlanLocally('杠铃卧推，每次8×8，每次增加2.5kg');
  assert.equal(ex.progression.baseWeight, null);
  assert.throws(() => progression.materialize({ exercises: [ex] }), /起始重量/);
  ex.progression.baseWeight = 40;
  assert.throws(() => progression.materialize({ exercises: [ex] }), /确认/);
  ex.progression.confirmed = true;
  ex.progression.cursor = 1;
  assert.throws(() => progression.materialize({ exercises: [ex] }, { [ex.actionId]: 5 }), /档位不匹配/);
});

test('partial, conditional and conflicting descriptions defer instead of dropping information', () => {
  for (const text of [
    '杠铃卧推，每次8×8，每次增加2.5kg，如果很累就不加',
    '杠铃卧推，每次8×8，每次增加2.5kg，深蹲5组5次',
    '平板卧推，飞鸟，反向飞鸟 起始60kg，做3组，每组8-10次，等全部轻松做到每组10次再增加2.5kg',
    cycle.replace('四个为一循环', '三个为一循环'),
    '杠铃卧推，每次8×8，每次减少2.5kg',
    cycle + '，第三循环改为每组10次',
    cycle.replace('重量依旧是5kg 5kg', '重量依旧是10kg 10kg'),
  ]) {
    assert.equal(data.parsePlanLocally(text), null);
    assert.throws(() => data.parsePlan(text), /周期/);
  }
});

test('workflow must provide explicit progression with source evidence and valid numbers', () => {
  const [base] = data.workflowPlan({ exercises: [{ raw_name: '杠铃卧推', sets: 5, reps: 7, weight_kg: 80 }] }, cycle);
  assert.equal(base.sets, 5);
  assert.equal(base.progression, undefined);
  assert.match(base.progressionWarning, /设置递增规则/);
  const value = { base_weight_kg: 80, stages: [
    { sets:5, reps:7, weight_offset_kg:0, source_quote:'这次做5×7' },
    { sets:5, reps:5, weight_offset_kg:5, source_quote:'第二次做5×5 +5kg' },
    { sets:5, reps:3, weight_offset_kg:10, source_quote:'第三次做5×3 再+5kg' },
    { sets:5, reps:1, weight_offset_kg:15, source_quote:'第四次做5×1 再+5kg' },
  ], cycle_weight_delta_kg:0, cycle_rep_delta:1, advance_on:'target_met', questions:[], cycle_rule_quote:'每组动作都比第一个循环多做一个' };
  const [ex] = data.workflowPlan({ exercises: [{ raw_name:'杠铃卧推', progression:value }] }, cycle);
  assert.equal(ex.progression.stages[1].weightOffset, 5);
  assert.equal(ex.progression.origin, 'ai');
  assert.equal(progression.fromWorkflow({ ...value, stages:value.stages.slice(0,2) }, cycle), null);
  assert.equal(progression.fromWorkflow({ ...value, questions:['每个循环有几次？'] }, cycle), null);
  assert.equal(progression.fromWorkflow({ ...value, cycle_rule_quote:'虚构原文' }, cycle), null);
  assert.equal(progression.fromWorkflow({ ...value, cycle_rep_delta:1.5 }, cycle), null);
});

test('scheduled actions produce cycle advice and do not trigger generic load proposals', () => {
  const start = fixture();
  const { plan, record } = complete(start);
  assert.deepEqual(window.jianlianReview.targets(plan), []);
  const advice = window.jianlianReview.nextAdvice(record, [record], plan, 'easy', [], {});
  assert.match(advice[0], /85 kg · 5 组 × 5 次/);
  assert.doesNotMatch(advice[0], /相同目标下再次/);
});

const performanceText = '我想重点练胸肌，目前卧推能做60kg，平时一般做3组，每组8-10次。我希望接下来两个月能慢慢增加重量，但是不想每次训练都加重量，感觉状态好的时候再加就行。如果某次训练最后一组只能做6次，那下次就先保持原来的重量。等我能比较轻松地完成每组10次之后，再增加2.5kg。前期先以60kg开始，后面根据实际表现调整，尽量不要安排得太激进';

test('within-session load increases become five rows without a cross-session cycle', () => {
  const text = '平板卧推 5×5 起始80kg 每组递增2.5kg';
  for (const exercises of [data.parsePlanLocally(text), data.parsePlan(text), data.workflowPlan({ exercises: [{ raw_name:'平板卧推', progression:{} }] }, text)]) {
    assert.equal(exercises.length, 1);
    assert.equal(exercises[0].progression, undefined);
    assert.deepEqual(exercises[0].setsList.map(row => [row.weight, row.reps]), [[80,5], [82.5,5], [85,5], [87.5,5], [90,5]]);
  }
});

test('performance-based plan preserves the range and waits for all sets plus easy feedback', () => {
  const plan = fixture(performanceText);
  const target = progression.materialize(plan).exercises[0];
  assert.equal(target.progression.mode, 'performance');
  assert.equal(target.weight, 60);
  assert.equal(target.rows, undefined);
  assert.equal(target.setsList[0].reps, 8);
  assert.equal(target.progressionRun.target.reps, 10);
  assert.match(progression.describe(target.progressionRun.target), /3 组 × 8–10 次/);
  const finished = complete(plan, 10);
  assert.equal(finished.plan.exercises[0].progression.cursor, 0);
  const rated = progression.rate([finished.plan], finished.record, 'easy');
  assert.equal(progression.materialize(rated.plans[0]).exercises[0].weight, 62.5);
  assert.match(progression.advice(rated.record.exercises[0], rated.record), /下次增加 2.5 kg/);
  assert.equal(progression.rate(rated.plans, rated.record, 'easy').plans[0].exercises[0].progression.cursor, 1);
  const changed = progression.rate(rated.plans, rated.record, 'hard');
  assert.equal(changed.plans[0].exercises[0].progression.cursor, 0);
});

test('last set of six, normal feedback, partial rows and changed weights keep the load', () => {
  for (const scenario of ['last-six', 'normal', 'missing', 'changed-weight']) {
    const finished = complete(fixture(performanceText), 10);
    const rows = finished.record.exercises[0].rows;
    if (scenario === 'last-six') rows[2].reps = 6;
    if (scenario === 'missing') rows.pop();
    if (scenario === 'changed-weight') rows[2].weight = 57.5;
    const rated = progression.rate([finished.plan], finished.record, scenario === 'normal' ? 'normal' : 'easy');
    assert.equal(progression.materialize(rated.plans[0]).exercises[0].weight, 60, scenario);
  }
});

test('older feedback and edited history cannot rewrite a later performance prescription', () => {
  const first = complete(fixture(performanceText), 10);
  const rated = progression.rate([first.plan], first.record, 'easy');
  const second = complete(rated.plans[0], 8);
  const oldChange = progression.rate([second.plan], rated.record, 'hard');
  assert.equal(progression.materialize(oldChange.plans[0]).exercises[0].weight, 62.5);
  const locked = progression.rate([first.plan], { ...first.record, progressionFeedbackLocked:true }, 'easy');
  assert.equal(locked.plans[0].exercises[0].progression.cursor, 0);
});

test('extra performance conditions and a second action defer for interpretation', () => {
  for (const source of [performanceText + '，同时需要睡眠8小时', performanceText + '，深蹲3组5次', performanceText.replace('再增加2.5kg', '再增加5kg') + '，每周加2.5kg']) {
    assert.equal(data.parsePlanLocally(source), null);
  }
});

test('manually disabling easy feedback advances on all target reps and describes the chosen condition', () => {
  const plan = fixture(performanceText);
  plan.exercises[0].progression.requireEasy = false;
  plan.exercises[0].progression.origin = 'manual';
  const finished = complete(plan, 10);
  assert.equal(progression.materialize(finished.plan).exercises[0].weight, 62.5);
  assert.doesNotMatch(progression.advice(finished.record.exercises[0], finished.record), /反馈轻松/);
  const rated = progression.rate([finished.plan], finished.record, 'normal');
  assert.equal(progression.materialize(rated.plans[0]).exercises[0].weight, 62.5);
});

test('manual performance rules can reduce machine assistance after meeting targets', () => {
  const plan = fixture(performanceText);
  const exercise = plan.exercises[0];
  exercise.actionId = 'assisted-pullup';
  exercise.name = '辅助引体向上';
  Object.assign(exercise.progression, { origin:'manual', baseWeight:20, cycleWeightDelta:-5 });
  const finished = complete(plan, 10);
  const rated = progression.rate([finished.plan], finished.record, 'easy');
  assert.equal(progression.materialize(rated.plans[0]).exercises[0].weight, 15);
  assert.match(progression.advice(rated.record.exercises[0], rated.record), /辅助重量减少 5 kg/);
  assert.throws(() => progression.validate({ ...exercise.progression, cycleWeightDelta:0 }), /按表现/);
});

test('double progression repeats a missed target, advances reps, and resets after adding weight', () => {
  const plan = fixture(performanceText);
  const exercise = plan.exercises[0];
  Object.assign(exercise.progression, { repIncrement: 1, resetReps: 7 });
  const next = current => {
    const target = progression.materialize(current).exercises[0];
    return [target.weight, target.reps];
  };
  assert.deepEqual(next(plan), [60, 8]);
  const missed = complete(plan, 6);
  assert.deepEqual(next(progression.rate([missed.plan], missed.record, 'easy').plans[0]), [60, 8]);
  const first = complete(plan);
  assert.deepEqual(next(first.plan), [60, 9]);
  assert.match(progression.advice(first.record.exercises[0], first.record), /每组目标增加至 9 次/);
  assert.deepEqual(next(progression.advance([first.plan], first.session, first.record).plans[0]), [60, 9]);
  const second = complete(first.plan);
  assert.deepEqual(next(second.plan), [60, 10]);
  const goal = complete(second.plan);
  assert.deepEqual(next(progression.rate([goal.plan], goal.record, 'normal').plans[0]), [60, 10]);
  const increased = progression.rate([goal.plan], goal.record, 'easy');
  assert.deepEqual(next(increased.plans[0]), [62.5, 7]);
  assert.deepEqual(next(complete(increased.plans[0]).plan), [62.5, 8]);
  assert.deepEqual(next(progression.rate(increased.plans, increased.record, 'normal').plans[0]), [60, 10]);
});
