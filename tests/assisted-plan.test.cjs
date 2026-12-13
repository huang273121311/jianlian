const { test } = require('node:test');
const assert = require('node:assert/strict');
global.window = {};
for (const script of ['exercise-sample','training-data','workout','training-review']) require('../' + script + '.js');
const data = window.jianlianData;
const bench = '平板卧推七组前两组。为热身用20kg，热身后五组。用55kg进行正式组的训练正式组，一组5次';
const dip = '双杠臂屈伸五组。用辅助器的做，辅助器插片到17.5kg一组做10次';

test('machine prefixes and stack labels use assistance across local and workflow routes', () => {
  for (const [text, rawName, expected] of [
    ['辅助机双杠臂屈伸 插片重量10kg','双杠臂屈伸','assisted-dip'],
    ['用辅助机 引体向上 配重片重量为10公斤','引体向上','assisted-pullup'],
    ['引体向上辅助机，插片10kg','引体向上辅助机','assisted-pullup'],
    ['辅助机双杠臂屈伸，练下胸，插片重量10kg','辅助机双杠臂屈伸','assisted-dip-chest'],
  ]) {
    const local = data.parsePlanLocally(text);
    const remote = data.workflowPlan({exercises:[{raw_name:rawName,weight_kg:10}]},text,[]);
    for (const [entry] of [local, remote]) {
      assert.equal(entry.actionId,expected);
      assert.equal(entry.weight,10);
      assert.equal(entry.reps,null);
      assert.equal(entry.sets,1);
      assert.equal(data.effectiveLoad({...entry,bodyWeight:65},entry.weight),55);
      assert.equal(data.effectiveLoad({...entry,bodyWeight:65},20),45);
    }
  }
  const [pulldown] = data.parsePlanLocally('高位下拉 插片重量10kg');
  assert.equal(pulldown.actionId,'lat-pulldown');
  assert.equal(data.effectiveLoad({...pulldown,bodyWeight:65},10),10);
});

test('split warm-ups from working sets, preserving missing reps and adjacent exercises', () => {
  const exercises = data.parsePlanLocally(bench + '。。' + dip + '。悍马上斜卧推固定器械，用25kg做，四组，一组8次');
  assert.equal(exercises.length,3);
  const [press, assisted, incline] = window.jianlianSetFlow.prepareExercises({exercises},[],'2026-12-04');
  assert.deepEqual(press.rows.map(r => [r.type,r.weight,r.reps]), [
    ...Array(2).fill(['warmup',20,null]), ...Array(5).fill(['normal',55,5])
  ]);
  assert.equal(assisted.actionId,'assisted-dip');
  assert.deepEqual(assisted.rows.map(r => [r.weight,r.reps]),Array(5).fill([17.5,10]));
  assert.deepEqual(incline.rows.map(r => [r.weight,r.reps]),Array(4).fill([25,8]));
});

test('recover explicit warm-ups even when a workflow flattened the sets', () => {
  const [exercise] = data.workflowPlan({exercises:[{raw_name:'平板卧推',sets:7,reps:5,weight_kg:55,rows:[]}]},bench,[]);
  assert.deepEqual(exercise.setsList.slice(0,2),Array(2).fill({type:'warmup',weight:20,reps:null}));
  assert.throws(() => data.parsePlanLocally('平板卧推七组前两组为热身用20kg，热身后六组55kg'),/组数/);
});

test('legacy working summaries extend warm-up rows and complete mixed rows take precedence', () => {
  const text = '辅助引体向上热身一组，插片40kg做十次，正式两组，每组八次，辅助25kg';
  const warmup = { type: 'warmup', weight_kg: 40, reps: 10 };
  const working = { type: 'normal', weight_kg: 25, reps: 8 };
  for (const rows of [[warmup], [warmup, working, working]]) {
    const [exercise] = data.workflowPlan({
      exercises: [{ raw_name: '辅助引体向上', sets: 2, weight_kg: 25, reps: 8, rows }],
    }, text);
    assert.equal(exercise.sets, 3);
    assert.equal(data.assisted(exercise), true);
    assert.deepEqual(exercise.setsList, [
      { type: 'warmup', weight: 40, reps: 10 },
      { type: 'normal', weight: 25, reps: 8 },
      { type: 'normal', weight: 25, reps: 8 },
    ]);
  }
});

test('adjacent warm-up and formal entries for the same exercise combine into a single exercise', () => {
  const [exercise, extra] = data.workflowPlan({
    exercises: [
      { raw_name: '胸推机', sets: 1, reps: 12, rows: [{ type: 'warmup', reps: 12 }] },
      { raw_name: '正式胸推机', sets: 2, reps: 8, weight_kg: 65 },
    ],
  }, '胸推机热身1组，每组12次。正式胸推机2组×8次，65kg。');
  assert.equal(extra, undefined);
  assert.equal(exercise.name, '胸推机');
  assert.equal(exercise.sets, 3);
  assert.deepEqual(exercise.setsList.map(row => row.type), ['warmup', 'normal', 'normal']);
});

test('local colloquial parsing keeps modifiers and only valid variants become custom actions', () => {
  const [row, pulldown] = data.parsePlanLocally('我想做单臂哑铃划船四组，每组十下；再来个高位下拉呀3组哈');
  assert.equal(row.name, '单臂哑铃划船');
  assert.match(row.actionId, /^custom:/);
  assert.equal(row.reps, 10);
  assert.equal(pulldown.actionId, 'lat-pulldown');
  assert.equal(data.parsePlanLocally('我明天买火锅食材'), null);
});

test('assisted chest dips retain the machine setting and use the historical body weight for volume', () => {
  const [ex] = data.parsePlanLocally(dip + '，练下胸，体重65kg');
  assert.equal(ex.actionId,'assisted-dip-chest');
  assert.equal(data.effectiveLoad(ex,17.5),47.5);
  assert.equal(data.effectiveLoad({...ex,bodyWeight:null},17.5),null);
  const record = {id:'test',mode:'detail',exercises:[{...ex,rows:[{weight:17.5,reps:10}]}]};
  assert.equal(data.records([record],ex.actionId).maxVolume,475);
  assert.equal(record.exercises[0].rows[0].weight,17.5);
  assert.deepEqual(window.jianlianReview.targets({exercises:[ex]}),[]);
});
