(() => {
  function header(title, training = false) {
    const today = new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
    return `<header class="jr-header">
      <div class="jr-mast"><span class="jr-brand"><span class="jr-mark" aria-hidden="true">简</span>简炼</span></div>
      <div class="jr-title"><h1>${title}</h1>${training ? `<time>${today}</time>` : ''}</div>
    </header>`;
  }

  function planRow(plan, { history, activeWorkout, dateKey, actionButton, icon, escapeHTML }) {
    const name = escapeHTML(plan.name);
    const id = `data-id="${escapeHTML(plan.id)}"`;
    const todayCount = history.filter(item => item.planId === plan.id && item.date === dateKey()).length;
    const isRunning = activeWorkout?.planId === plan.id;
    const sets = plan.exercises.reduce((total, exercise) => total + exercise.sets, 0);
    const scheduled = plan.exercises.filter(exercise => exercise.progression).map(exercise => {
      try { return `${exercise.name}下次 ${window.jianlianProgression.describe(window.jianlianProgression.prescription(exercise.progression))}`; }
      catch (error) { return `${exercise.name} ${error.message}`; }
    });
    return `<article class="jr-plan" data-plan-id="${escapeHTML(plan.id)}">
      <div class="jr-plan-heading">${actionButton('plan', `<span class="jr-plan-meta"><strong>${name}${isRunning ? '<span class="jr-active-badge">进行中</span>' : ''}</strong><small>${plan.exercises.length} 个动作<span>·</span>${sets} 组${todayCount ? `<span>·</span>今日 ${todayCount} 次` : ''}</small></span>`, 'jr-plan-name', `${id} aria-label="查看 ${name} 详情"`)}${actionButton('plan-menu', icon('more'), 'icon-button jr-plan-more', `${id} aria-label="管理 ${name}"`)}</div>
      ${window.jianlianData.needsActionCheck(plan) ? actionButton('edit-plan', '核对计划动作 · ' + [...new Set(plan.exercises.map(exercise => escapeHTML(exercise.name)))].join('、'), 'text-button', id) : ''}
      ${scheduled.map(line => `<p class="helper">${escapeHTML(line)}</p>`).join('')}
      <div class="jr-plan-actions">${actionButton('start', isRunning ? '继续训练' : '开始训练', `jr-start${isRunning ? ' is-active' : ''}`, `${id} aria-label="${isRunning ? '继续' : '开始'} ${name}"`)}${actionButton('instant-quick', `${icon('check')}<span>快速记录</span>`, 'jr-quick', `${id} aria-label="快速记录 ${name}"`)}</div>
    </article>`;
  }

  function renderTraining(context) {
    const { plans, actionButton, icon } = context;
    return `${header('开始训练', true)}
      <section class="jr-create" aria-label="创建与临时训练">
        ${actionButton('create', `<span class="jr-create-top"><span class="jr-create-icon">${icon('plus')}</span>${icon('chevron')}</span><strong>新建计划</strong>`, 'jr-create-row')}
        ${actionButton('temporary', `<span class="jr-create-top"><span class="jr-create-icon is-quick">${icon('dumbbell')}</span>${icon('chevron')}</span><strong>临时训练</strong>`, 'jr-create-row')}
      </section>
      <section class="jr-plans" aria-labelledby="jr-plans-title">
        <div class="jr-section-head"><h2 id="jr-plans-title">我的计划</h2><span>${plans.length} 份</span></div>
        <div class="jr-plan-list">${plans.map(plan => planRow(plan, context)).join('') || `<div class="empty">还没有计划${actionButton('create', '新建计划', 'text-button')}</div>`}</div>
      </section>`;
  }

  function renderDiscover(context, state) {
    return `${header('发现')}<section class="discover-library"><div class="discover-head"><h2>动作库</h2>${context.actionButton('open-custom-action-sheet', `${context.icon('plus')}自定义动作`, 'chip discover-custom-btn')}</div>${window.jianlianFeatures.library(context, state)}</section>`;
  }

  function renderProfile(context) {
    const { history, actionButton, icon, dateKey } = context;
    const now = new Date();
    const monthRecords = history.filter(item => item.date.startsWith(dateKey().slice(0, 7)));
    const logged = new Set(monthRecords.map(item => Number(item.date.slice(-2))));
    const offset = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7;
    const length = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const totalSessions = history.length;
    const totalDays = new Set(history.map(item => item.date)).size;
    const monthDays = logged.size;
    const mini = `<span class="pf-cal-head">
      <span class="pf-cal-month"><strong>${now.getMonth() + 1} 月</strong><span>${now.getFullYear()}</span></span>
      <span class="pf-cal-badge">本月 ${monthDays} 天 ${icon('chevron')}</span>
    </span>
    <span class="pf-cal-week" aria-hidden="true">${['一', '二', '三', '四', '五', '六', '日'].map(day => `<small>${day}</small>`).join('')}</span>
    <span class="pf-cal-grid" aria-hidden="true">${'<span></span>'.repeat(offset)}${Array.from({ length }, (_, i) => {
      const day = i + 1;
      return `<span class="${logged.has(day) ? 'logged' : ''}${day === now.getDate() ? ' today' : ''}">${day}</span>`;
    }).join('')}</span>
    <span class="pf-cal-link">查看完整日历 · 月报 · 年报</span>`;
    const weekDays = ['一', '二', '三', '四', '五', '六', '日'];
    const todayKey = dateKey();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
    const weekData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const sets = history.filter(item => item.date === key)
        .reduce((sum, item) => sum + (item.exercises?.reduce((s, exercise) => s + (exercise.rows?.length || 0), 0) || 0), 0);
      return { label: weekDays[i], sets, isToday: key === todayKey };
    });
    const maxSets = Math.max(1, ...weekData.map(item => item.sets));
    const chart = `<section class="pf-group pf-chart-card" aria-label="本周训练量">
      <div class="pf-chart-head"><h3>本周训练量</h3><span>${weekData.reduce((sum, item) => sum + item.sets, 0)} 组</span></div>
      <div class="pf-bars">${weekData.map(item => `<div class="pf-bar-col${item.isToday ? ' today' : ''}"><span class="pf-bar-num">${item.sets || ''}</span><div class="pf-bar-track"><div class="pf-bar${item.sets ? ' has' : ''}" style="--h:${item.sets ? Math.max(12, Math.round(item.sets / maxSets * 100)) : 0}%"></div></div><small>${item.label}</small></div>`).join('')}</div>
    </section>`;
    return `${header('个人中心')}
      <section class="pf-group pf-hero-strip" aria-label="用户信息与累计统计">
        <div class="pf-hero-user">
          <div class="pf-avatar" role="img" aria-label="默认用户头像">简</div>
          <div class="pf-account-meta"><h2>简炼用户</h2><p>本机记录</p></div>
        </div>
        <div class="pf-hero-stats" aria-label="训练统计">
          <div class="pf-hero-stat"><strong>${totalSessions}</strong><span>次训练</span></div>
          <div class="pf-hero-divider" aria-hidden="true"></div>
          <div class="pf-hero-stat"><strong>${totalDays}</strong><span>天打卡</span></div>
        </div>
      </section>
      <div class="pf-section-head pf-section-head-tight"><h2>训练日历</h2><span>每日记录 · 月报 · 年报</span></div>
      ${actionButton('history', mini, 'pf-group pf-calendar-card', 'aria-label="查看完整训练日历"')}
      <div class="pf-section-head"><h2>训练与成长</h2><span>基于实际记录</span></div>
      <section class="profile-tools">${[['insights', 'level', '训练分析', '个人纪录 · 1RM · 肌群'], ['strength-calculator', 'goal', '训练极限估算', '单组表现 · 估算 1RM']].map(([action, symbol, title, description]) => actionButton(action, `<span class="profile-tool-icon">${icon(symbol)}</span><strong>${title}</strong><small>${description}</small>`, 'profile-tool')).join('')}</section>
      ${chart}
      <div class="pf-section-head"><h2>设置</h2></div>
      <section class="pf-group pf-settings">${actionButton('settings', `${icon('clock')}<span class="pf-setting-meta"><strong>训练设置</strong><small>调重档位 · 休息提醒</small></span>${icon('chevron')}`, 'pf-setting-row')}${actionButton('data-settings', `${icon('lock')}<span class="pf-setting-meta"><strong>数据导入与导出</strong><small>备份 · 迁移 · 换机</small></span>${icon('chevron')}`, 'pf-setting-row')}</section>
      <p class="pf-footnote">${icon('lock')}数据保存在当前浏览器，可随时导入导出</p>`;
  }

  function renderWorkoutBar({ workout, actionButton, icon, escapeHTML }) {
    const current = window.jianlianSetFlow.currentPosition(workout);
    const exercise = current && workout.exercises[current.index];
    const resting = workout.restTimer && current;
    const position = current ? `第 ${current.set + 1} 组 / 共 ${exercise.rows.length} 组` : '';
    const clockLabel = workout.clock?.runningSince != null ? '训练中' : workout.clock?.accumulatedMs != null ? '计时已暂停' : '待计时';
    const elapsed = window.jianlianSetFlow.formatDuration(window.jianlianSetFlow.elapsedMs(workout));
    const detail = exercise ? `${resting ? '下一组 · ' : ''}${escapeHTML(exercise.name)} · ${position}` : workout.exercises.length ? '查看并完成训练' : '添加第一个动作';
    const summary = `<strong>${clockLabel} <span data-workout-elapsed>${elapsed}</span></strong><span>${detail}</span>${resting ? '<strong>组间休息 <span data-rest-countdown></span></strong>' : ''}`;
    let controls = '';
    if (resting) controls = `<div class="dock-rest-controls">${actionButton('reduce-rest','−15 秒','rest-action','aria-label="减少 15 秒"')}${actionButton('extend-rest','+15 秒','rest-action','aria-label="增加 15 秒"')}${actionButton('skip-rest','跳过','rest-action rest-skip','aria-label="跳过本次休息"')}</div>`;
    else if (exercise) controls = actionButton('dock-complete','完成本组','dock-complete', `data-index="${current.index}" data-row="${current.set}"`);
    return `<aside class="workout-bar glass${resting ? ' is-resting' : ''}" aria-label="进行中训练"><button type="button" class="workout-summary" data-action="resume-training" aria-label="展开训练详情"><span class="dock-heading">${summary}</span>${icon('chevron')}</button>${controls}</aside>`;
  }

  window.jianlianDesign = { renderTraining, renderDiscover, renderProfile, renderWorkoutBar };
})();
