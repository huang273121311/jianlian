(() => {
  const data = window.jianlianData;
  const starterIds = ['bench-press', 'lat-pulldown', 'squat', 'cable-row', 'shoulder-press'];

  function pickerResults(context, state) {
    const { customActions, escapeHTML: e, actionButton: b, icon, recentIds } = context;
    const all = [...data.library, ...customActions];
    const byId = new Map(all.map(item => [item.id, item]));
    const recent = recentIds.map(id => byId.get(id)).filter(Boolean);
    const query = state.query.trim();
    const matching = query ? data.searchActions(all, query) : [];
    const items = query ? matching : state.showAll ? all : recent.length ? recent : starterIds.map(id => byId.get(id));
    const title = query ? '搜索结果' : state.showAll ? '全部动作' : recent.length ? '最近使用' : '常用动作';
    const custom = query && !data.action(query, customActions)
      ? b('create-picker-action', `${icon('plus')}<span>使用「${e(query)}」创建自定义动作</span>`, 'picker-custom-button') : '';
    const controls = query ? '' : b('picker-show-all', state.showAll ? '返回推荐' : '查看全部', 'picker-list-control');
    return {
      body: `<div class="picker-list-heading"><h3>${title}</h3>${controls}</div>
        ${items.length ? `<ul class="picker-list">${items.map(item => {
          const id = `data-id="${e(item.id)}"`;
          const meta = item.isCustom ? [item.primaryMuscle, item.equipment, '自定义'] : [item.primaryMuscle, item.equipment];
          return `<li class="picker-row">
            ${b('select-action', `<span class="picker-row-label"><strong>${e(item.name)}</strong><small>${e(meta.filter(Boolean).join(' · '))}</small></span>${icon('plus')}`, 'picker-select', `${id} aria-label="添加${e(item.name)}"`)}
            ${b('action-detail', icon('info'), 'picker-detail', `${id} aria-label="查看${e(item.name)}详情"`)}
          </li>`;
        }).join('')}</ul>` : '<p class="picker-empty">没有找到匹配的动作。</p>'}`,
      custom,
      status: query ? `找到 ${items.length} 个动作` : '',
    };
  }

  function picker(context, state) {
    const { escapeHTML: e, actionButton: b, icon } = context;
    const results = pickerResults(context, state);
    return `<div class="picker-search">${icon('search')}<input id="picker-search" type="text" inputmode="search" autocomplete="off" enterkeyhint="search" maxlength="40" placeholder="输入动作名称或别名" value="${e(state.query)}" aria-label="搜索动作名称或别名" aria-controls="picker-results">${b('clear-picker-search', icon('close'), 'picker-clear', `aria-label="清除搜索" ${state.query ? '' : 'hidden'}`)}</div>
      <p id="picker-status" class="sr-only" role="status">${results.status}</p>
      <div id="picker-results" class="picker-results">${results.body}</div>
      <div id="picker-custom" class="picker-custom" ${results.custom ? '' : 'hidden'}>${results.custom}</div>`;
  }

  function libraryResults(context, state) {
    const { escapeHTML: e, actionButton: b, customActions, favorites, icon } = context;
    const all = [...data.library, ...customActions];
    const query = data.key(state.query);
    const items = all.filter(item => (!query || [item.name, item.englishName, ...(item.aliases || [])].some(name => data.key(name).includes(query))) && (!state.demos || item.demo) && (!state.muscle || item.primaryMuscle === state.muscle) && (!state.equipment || item.equipment === state.equipment) && (!state.favorite || favorites.includes(item.id)))
      .sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)) || Number(Boolean(b.demo)) - Number(Boolean(a.demo)));
    return `<div class="feature-section-head"><span>${items.length} 个动作</span><div class="library-toggles">${b('library-demos', '有演示', 'chip' + (state.demos ? ' active' : ''), `aria-pressed="${state.demos}"`)}${b('library-favorites', '已收藏', 'chip' + (state.favorite ? ' active' : ''), `aria-pressed="${state.favorite}"`)}</div></div>
      <div id="library-items">${items.map(item => {
        const id = `data-id="${e(item.id)}"`;
        const thumb = item.demo ? `<span class="library-thumb"><img loading="lazy" src="assets/exercise-library/${e(item.demo.images[0])}" alt=""></span>` : `<i class="library-thumb empty-thumb">${icon('dumbbell')}</i>`;
        return `<article class="library-item">${b('action-detail', `${thumb}<span><strong>${e(item.name)}</strong><small>${e(item.primaryMuscle || item.secondaryMuscles?.join(' / ') || (item.isCustom ? '未分类' : '综合肌群'))}${item.equipment ? ` · ${e(item.equipment)}` : item.isCustom ? ' · 自定义动作' : ''}${item.demo ? ' · 动态演示' : ''}</small></span>${icon('chevron')}`, 'library-item-main', id)}</article>`;
      }).join('') || (state.query.trim() ? `<div class="feature-empty"><p>没有找到「${e(state.query.trim())}」</p>${b('create-discover-query-action', `${icon('plus')}使用「${e(state.query.trim())}」创建自定义动作`, 'picker-custom-button')}</div>` : '<p class="feature-empty">没有匹配的动作。</p>')}</div>`;
  }

  function library(context, state) {
    const { escapeHTML: e, actionButton: b, customActions, icon } = context;
    const all = [...data.library, ...customActions];
    const filterOptions = (field, selected) => [...new Set(all.map(item => item[field]).filter(Boolean))]
      .map(value => `<option value="${e(value)}" ${selected === value ? 'selected' : ''}>${e(value)}</option>`).join('');
    return `<div class="feature-search">${icon('search')}<input class="input" id="library-search" type="search" placeholder="搜索动作" value="${e(state.query)}" aria-label="搜索动作">${b('clear-library-search', icon('close'), 'picker-clear', `aria-label="清除搜索" ${state.query ? '' : 'hidden'}`)}</div>
      <div class="library-filters"><label>肌群<select id="library-muscle" class="input"><option value="">全部肌群</option>${filterOptions('primaryMuscle', state.muscle)}</select></label><label>器械<select id="library-equipment" class="input"><option value="">全部器械</option>${filterOptions('equipment', state.equipment)}</select></label></div>
      <div id="discover-items">${libraryResults(context, state)}</div>`;
  }
  function actionDetail(context, item) {
    const { escapeHTML: e, actionButton: b, history, favorites, customActions } = context;
    const pr = data.records(history, item.id);
    const bestLoadReps = pr.repsByWeight.get(pr.maxWeight);
    const recent = [...pr.sets].reverse().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    const since = new Date(); since.setMonth(since.getMonth() - 3);
    const series = data.trend(history, item.id, context.dateKey(since));
    const replacements = item.primaryMuscle ? data.library.filter(other => other.id !== item.id && other.primaryMuscle === item.primaryMuscle) : [];
    const demo = item.demo;
    const saved = !item.isCustom || customActions.some(action => action.id === item.id);
    const muscles = [...new Set([item.primaryMuscle, ...data.library.map(action => action.primaryMuscle)].filter(Boolean))];
    const muscleEditor = item.isCustom && saved
      ? `<section class="insight-card"><label class="field" for="custom-action-muscle" style="margin-top:0">主要肌群（选完自动保存）</label><select id="custom-action-muscle" class="input"><option value="">暂不分类</option>${muscles.map(muscle => `<option value="${e(muscle)}" ${item.primaryMuscle === muscle ? 'selected' : ''}>${e(muscle)}</option>`).join('')}</select></section>` : '';
    const paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tags = item.isCustom
      ? `${item.primaryMuscle ? `<span>${e(item.primaryMuscle)}</span>` : ''}<span>自定义动作</span>`
      : `<span>${e(item.primaryMuscle || item.secondaryMuscles?.join(' / ') || '综合肌群')}</span>${item.equipment ? `<span>${e(item.equipment)}</span>` : ''}`;
    return `${demo ? `<figure class="exercise-demo${paused ? ' paused' : ''}">
      <div class="demo-frames" role="img" aria-label="${e(item.name)}起始和结束姿势演示">${demo.images.map(image => `<img src="assets/exercise-library/${e(image)}" alt="">`).join('')}</div>
      ${b('toggle-demo', paused ? '播放演示' : '暂停演示', 'text-button demo-playback', `aria-pressed="${!paused}"`)}
      <figcaption>演示图：Everkinetic，来自 <a href="https://wger.de/en/exercise/${demo.exerciseId}/view/" target="_blank" rel="noopener noreferrer">wger</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a></figcaption>
    </figure>` : ''}
      ${item.englishName ? `<p class="helper" lang="en">${e(item.englishName)}</p>` : ''}
      <div class="feature-tags">${tags}</div>${item.secondaryMuscles?.length ? `<p class="helper">辅助肌群 ${e(item.secondaryMuscles.join('、'))}</p>` : ''}
      ${muscleEditor}
      ${saved ? b('favorite-action', favorites.includes(item.id) ? '取消收藏' : '收藏动作', 'secondary', `data-id="${e(item.id)}"`) : ''}
      ${pr.sets.length ? `<div class="feature-stats"><div><strong>${pr.maxWeight}<small> kg</small></strong><span>最大重量</span></div><div><strong>${pr.maxVolume}<small> kg</small></strong><span>最高单次训练量</span></div></div>
        ${bestLoadReps != null ? `<details class="insight-card"><summary>各重量最多次数</summary>${[...pr.repsByWeight].sort((a, b) => b[0] - a[0]).map(([weight, reps]) => `<div class="actual-row"><span>${weight} kg</span><strong>${reps} 次</strong></div>`).join('')}</details><section class="insight-card"><h3>最近 5 组成绩</h3>${recent.map(row => `<div class="actual-row"><span>${e(row.date)}</span><strong>${row.assistanceKg != null ? '辅助 ' + row.assistanceKg + ' kg · 估算负荷 ' : ''}${row.weight} kg × ${row.reps} 次</strong></div>`).join('')}</section>` : ''}
        <section class="insight-card"><h3>近 3 个月估算 1RM</h3>${lineChart(series, 'kg', e)}<p class="helper">Epley 估算，仅统计 1–12 次的负重正式组，自重动作按次数记录。</p></section>` : '<p class="helper" style="margin-top:16px">完成该动作的训练记录后，最大重量、训练量与 1RM 趋势将自动显示在这里。</p>'}
      ${replacements.length ? `<h3 class="feature-heading">同肌群动作</h3>${replacements.map(other => b('action-detail', other.name, 'secondary', `data-id="${e(other.id)}"`)).join('')}` : ''}
      ${item.isCustom && saved && context.libraryTarget === 'browse' ? b('delete-custom-action', '删除自定义动作', 'destructive-button', `data-id="${e(item.id)}"`) : ''}
      ${['browse', 'workout-detail'].includes(context.libraryTarget) ? '' : b('select-action', '添加此动作', 'primary', `data-id="${e(item.id)}"`)}`;
  }
  function lineChart(series, unit, e) {
    if (!series.length) return '<p class="feature-empty">记录详细训练后，趋势会显示在这里。</p>';
    return `<canvas class="trend-canvas" width="700" height="300" data-series="${e(JSON.stringify(series))}" role="img" aria-label="${e(series.map(point => `${point.date} ${point.value.toFixed(1)}${unit}`).join('，'))}"></canvas><div class="chart-axis"><span>${series[0].date.slice(5)}</span><strong>${series.at(-1).value.toFixed(1)} ${unit}</strong><span>${series.at(-1).date.slice(5)}</span></div>`;
  }
  function volume(context, period) {
    const today = new Date(`${context.dateKey()}T00:00:00`);
    let start, previousStart;
    if (period === 'month') {
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      previousStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    } else {
      start = new Date(today); start.setDate(start.getDate() - (start.getDay() + 6) % 7);
      previousStart = new Date(start); previousStart.setDate(start.getDate() - 7);
    }
    const sum = (from, to) => data.rows(context.history).filter(row => row.date >= context.dateKey(from) && row.date < context.dateKey(to)).reduce((total, row) => total + row.weight * row.reps, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    return { current: sum(start, tomorrow), previous: sum(previousStart, start) };
  }
  function insights(context, state) {
    const { actionButton: b, escapeHTML: e } = context;
    const totals = volume(context, state.period);
    const previousText = totals.previous ? `${((totals.current - totals.previous) / totals.previous * 100).toFixed(1)}%` : '暂无上期基线';
    const saved = [...context.strengthEntries].sort((a, b) => Date.parse(a.savedAt) - Date.parse(b.savedAt));
    const actions = new Map(saved.map(item => [item.actionId, item.name]));
    const selected = actions.has(state.strengthActionId) ? state.strengthActionId : saved.at(-1)?.actionId;
    const entries = saved.filter(item => item.actionId === selected);
    const series = entries.map(item => ({ date: item.date, time: Date.parse(item.savedAt), value: item.estimate }));
    const latest = entries.at(-1);
    const recordedActions = [...new Map(data.rows(context.history).filter(row => !data.isPendingAction(row.actionId)).map(row => [row.actionId, row.name]))];
    const actionId = state.actionId || recordedActions[0]?.[0];
    const since = new Date(); since.setMonth(since.getMonth() - 3);
    const muscleStart = new Date(); muscleStart.setDate(muscleStart.getDate() - 6);
    const muscles = new Map(['胸部', '背部', '肩部', '腿部', '臀部', '核心', '肱二头肌', '肱三头肌'].map(name => [name, 0]));
    data.rows(context.history).filter(row => row.date >= context.dateKey(muscleStart) && row.date <= context.dateKey()).forEach(row => {
      const item = [...data.library, ...context.customActions].find(candidate => candidate.id === row.actionId);
      if (item?.primaryMuscle) muscles.set(item.primaryMuscle, (muscles.get(item.primaryMuscle) || 0) + 1);
    });
    const maximum = Math.max(1, ...muscles.values());
    return `<div class="segmented two-cols">${[['week', '本周'], ['month', '本月']].map(([value, label]) => b('insight-period', label, state.period === value ? 'selected' : '', `data-value="${value}"`)).join('')}</div>
      <section class="insight-card"><div class="feature-section-head"><h3>训练量</h3><span>对比${state.period === 'week' ? '上周' : '上月'}</span></div><div class="insight-number">${totals.current.toLocaleString()}<small> kg</small></div><p class="helper">上期 ${totals.previous.toLocaleString()} kg · ${previousText}</p><p class="helper">按详细记录的重量 × 次数计算</p></section>
      <section class="insight-card"><h3>极限重量趋势</h3>${latest ? `<label class="field" for="saved-strength-action">动作</label><select class="input" id="saved-strength-action">${[...actions].map(([id, name]) => `<option value="${e(id)}" ${id === selected ? 'selected' : ''}>${e(name)}</option>`).join('')}</select>${lineChart(series, 'kg', e)}<p class="helper">最近保存 · ${e(latest.date)} · ${latest.weight} kg × ${latest.reps} 次 · 共 ${entries.length} 条记录</p>` : '<p class="feature-empty">在「训练极限估算」保存一次结果，这里就会显示第一个数据点。</p>'}</section>
      <section class="insight-card">
        <h3>近 7 天肌群分布</h3>
        <div class="muscle-figures">
          <figure class="muscle-figure"><img src="assets/muscle-map/muscles-front.svg" width="724" height="1448" alt="人体正面的胸肌、肩肌、手臂、腹肌和腿部肌肉"><figcaption>正面</figcaption></figure>
          <figure class="muscle-figure"><img src="assets/muscle-map/muscles-back.svg" width="724" height="1448" alt="人体背面的背肌、手臂、臀肌和腿部肌肉"><figcaption>背面</figcaption></figure>
        </div>
        <div class="muscle-map">${[...muscles].map(([name, count]) => `<div style="--intensity:${count / maximum}"><span>${name}</span><strong>${count}<small> 组</small></strong></div>`).join('')}</div>
        <p class="helper">按主要肌群计组数，辅助肌群展示在动作详情中。</p>
      </section>${recordedActions.length ? `<section class="insight-card"><h3>训练组估算趋势</h3><label class="field" for="insight-action">动作</label><select class="input" id="insight-action">${recordedActions.map(([id, name]) => `<option value="${e(id)}" ${id === actionId ? 'selected' : ''}>${e(name)}</option>`).join('')}</select>${lineChart(data.trend(context.history, actionId, context.dateKey(since)), 'kg', e)}<p class="helper">近 3 个月 · 按负重正式组的重量和次数估算 1RM</p></section>` : ''}`;
  }
  function body(context) {
    const { bodyEntries, escapeHTML: e, actionButton: b, dateKey } = context;
    const entries = [...bodyEntries].sort((a, b) => a.date.localeCompare(b.date));
    return `<section class="insight-card"><h3>体重趋势</h3>${lineChart(entries.filter(item => item.weight != null).map(item => ({ date: item.date, value: item.weight })), 'kg', e)}</section>
      <section class="insight-card"><h3>记录身体数据</h3><label class="field" for="body-date">日期</label><input class="input" id="body-date" type="date" max="${dateKey()}" value="${dateKey()}"><div class="body-fields">${[['weight', '体重 kg'], ['fat', '体脂 %'], ['waist', '腰围 cm'], ['chest', '胸围 cm'], ['hip', '臀围 cm']].map(([id, name]) => `<label>${name}<input class="input" id="body-${id}" type="number" min="0" step="0.1" inputmode="decimal" placeholder="选填"></label>`).join('')}</div><label class="field" for="body-photo">进度照片（选填，保存在本机）</label><input id="body-photo" type="file" accept="image/*">${b('save-body', '保存本次记录', 'primary')}</section>
      ${entries.length ? `<div class="feature-section-head"><h3>身体记录</h3><span>${entries.length} 次</span></div>${entries.slice().reverse().map(item => `<section class="body-entry"><div><strong>${e(item.date)}</strong><p>${[['weight', 'kg'], ['fat', '% 体脂'], ['waist', 'cm 腰围'], ['chest', 'cm 胸围'], ['hip', 'cm 臀围']].filter(([key]) => item[key] != null).map(([key, unit]) => `${item[key]} ${unit}`).join(' · ')}</p></div>${b('delete-body', '删除', 'destructive-button', `data-id="${e(item.id)}" aria-label="删除 ${e(item.date)} 的身体记录"`)}</section>`).join('')}` : ''}
      ${entries.filter(item => item.photo).length ? `<h3 class="feature-heading">进度照片对比</h3><div class="body-photos">${entries.filter(item => item.photo).map(item => `<figure><img src="${e(item.photo)}" alt="${e(item.date)}进度照片"><figcaption>${e(item.date)}</figcaption></figure>`).join('')}</div>` : ''}`;
  }
  function drawCharts(root) {
    root.querySelectorAll('canvas[data-series]').forEach(canvas => {
      const series = JSON.parse(canvas.dataset.series);
      const context = canvas.getContext('2d');
      const values = series.map(point => point.value);
      const low = Math.min(...values) * .92;
      const high = Math.max(...values) * 1.08 || 1;
      const times = series.map(point => point.time ?? new Date(`${point.date}T12:00:00`).getTime());
      const first = Math.min(...times), range = Math.max(...times) - first || 1;
      const points = series.map((point, i) => ({ x: series.length === 1 ? 350 : 30 + (times[i] - first) / range * 640, y: 260 - (point.value - low) / (high - low || 1) * 220 }));
      context.strokeStyle = '#ffffff16'; context.lineWidth = 1;
      [40, 150, 260].forEach(y => { context.beginPath(); context.moveTo(30, y); context.lineTo(670, y); context.stroke(); });
      context.strokeStyle = '#66adff'; context.lineWidth = 5; context.lineJoin = 'round'; context.beginPath();
      points.forEach((point, i) => i ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y)); context.stroke();
      context.fillStyle = '#b4d7ff'; points.forEach(point => { context.beginPath(); context.arc(point.x, point.y, 6, 0, Math.PI * 2); context.fill(); });
    });
  }
  window.jianlianFeatures = { picker, pickerResults, library, libraryResults, actionDetail, insights, body, drawCharts };
})();
