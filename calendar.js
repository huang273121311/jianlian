(() => {
  const weekdays = ['一', '二', '三', '四', '五', '六', '日'];
  const countSets = record => record.mode === 'detail'
    ? record.exercises.reduce((sum, exercise) => sum + exercise.rows.length, 0)
    : 0;

  function monthGrid({ history, actionButton, dateKey, escapeHTML }, year, month) {
    const offset = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const length = new Date(year, month, 0).getDate();
    const cells = Math.ceil((length + offset) / 7) * 7;
    const today = dateKey();
    const byDate = new Map();
    for (const record of history) {
      if (!byDate.has(record.date)) byDate.set(record.date, []);
      byDate.get(record.date).push(record);
    }
    const days = Array.from({ length: cells }, (_, index) => {
      const date = new Date(year, month - 1, index - offset + 1);
      const key = dateKey(date);
      const day = date.getDate();
      const records = byDate.get(key) || [];
      const classes = `${date.getMonth() !== month - 1 ? ' outside' : ''}${key === today ? ' today' : ''}${records.length ? ' logged' : ''}`;
      const tags = records.slice(0, 2).map(record =>
        `<span class="calendar-tag${record.mode === 'detail' ? ' actual' : ''}">${escapeHTML(record.name)}</span>`).join('');
      const remaining = records.length - 2;
      return actionButton('calendar-day',
        `<span class="date-number">${day}</span>${tags}${remaining > 0 ? `<small>+${remaining}</small>` : ''}`,
        `calendar-day${classes}`,
        `data-date="${key}" aria-label="${key}，${records.length}次训练"${key === today ? ' aria-current="date"' : ''}`);
    });
    return `<span class="calendar-grid">
      ${weekdays.map(day => `<span class="calendar-weekday">${day}</span>`).join('')}${days.join('')}
    </span>`;
  }

  function renderDay(context) {
    const { actionButton, escapeHTML, calendar, icon } = context;
    const records = context.history.filter(record => record.date === calendar.day);
    const totals = new Map();
    const ordinals = new Map();
    for (const record of records) totals.set(record.name, (totals.get(record.name) || 0) + 1);
    const list = records.map(record => {
      const id = `data-id="${escapeHTML(record.id)}"`;
      const name = escapeHTML(record.name);
      const ordinal = (ordinals.get(record.name) || 0) + 1;
      ordinals.set(record.name, ordinal);
      const time = record.loggedAt ? new Date(record.loggedAt) : null;
      const suffix = time && !Number.isNaN(time.getTime()) ? ` · ${time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}` : totals.get(record.name) > 1 ? ` · 第 ${ordinal} 次` : '';
      const label = record.mode === 'quick' ? '快速记录' : `详细记录 · ${countSets(record)} 组`;
      return `<div class="calendar-record">
        ${actionButton('calendar-detail', `<span><strong>${name}</strong><small>${label}${suffix}</small></span>${icon('chevron')}`, 'calendar-record-open', id)}
      </div>`;
    }).reverse().join('');
    return `<div class="calendar-day-list"><p class="calendar-day-count">${records.length} 次训练</p>${list || '<p class="calendar-empty">当天没有训练记录</p>'}</div>`;
  }

  function report(records, annual, monthLength) {
    const counts = Array(annual ? 12 : Math.ceil(monthLength / 7)).fill(0);
    for (const record of records) {
      const [, month, day] = record.date.split('-').map(Number);
      const index = annual ? month - 1 : Math.floor((day - 1) / 7);
      counts[index] += 1;
    }
    const maximum = Math.max(1, ...counts);
    return `<div class="calendar-totals">
      <div><strong>${records.length}</strong><span>训练次数</span></div>
      <div><strong>${new Set(records.map(record => record.date)).size}</strong><span>训练天数</span></div>
    </div>
    <h3 class="report-heading">${annual ? '每月训练次数' : '月内训练次数分布'}</h3>
    <div class="calendar-bars" style="--periods:${counts.length}">${counts.map((count, index) => {
      const label = annual ? `${index + 1}` : `${index * 7 + 1}–${Math.min(index * 7 + 7, monthLength)}日`;
      return `<div><strong>${count}</strong><i class="${count ? '' : 'empty-bar'}" aria-hidden="true" style="--height:${100 * count / maximum}%"></i><span>${label}</span></div>`;
    }).join('')}</div>
    <p class="chart-caption">${records.length ? '快速记录与详细记录均计入训练次数与训练天数。' : '这段时间还没有训练记录。'}</p>`;
  }

  window.jianlianCalendar = {
    renderDay,
    render(context) {
      const { actionButton, icon, history, calendar } = context;
      const [year, month] = calendar.date.split('-').map(Number);
      const annual = calendar.view === 'year';
      const period = annual ? '年' : '月';
      const prefix = calendar.date.slice(0, annual ? 4 : 7) + '-';
      const records = history.filter(record => record.date.startsWith(prefix));
      return `<section class="training-calendar" aria-labelledby="calendar-heading">
        <div class="calendar-title">
          ${actionButton('calendar-back', '‹ 个人中心', 'calendar-text')}<h1 id="calendar-heading">训练日历</h1>
          ${actionButton('calendar-today', '回到今天', 'calendar-text')}
        </div>
        <div class="calendar-switch" role="group" aria-label="日历视图">
          ${[['day', '每日记录'], ['month', '月报'], ['year', '年报']].map(([view, label]) =>
            actionButton('calendar-view', label, calendar.view === view ? 'selected' : '',
              `data-view="${view}" aria-pressed="${calendar.view === view}"`)).join('')}
        </div>
        <div class="calendar-period">
          ${actionButton('calendar-step', icon('chevron'), 'calendar-prev', `data-step="-1" aria-label="上一${period}"`)}
          ${annual ? `<span class="calendar-year-label" aria-live="polite">${year} 年</span>` :
            `<label class="calendar-month-picker">
              <span>${year} 年 · ${month} 月</span>
              <input type="month" id="calendar-month" aria-label="跳转年月" value="${calendar.date.slice(0, 7)}">
            </label>`}
          ${actionButton('calendar-step', icon('chevron'), '', `data-step="1" aria-label="下一${period}"`)}
        </div>
        ${calendar.view === 'day'
          ? monthGrid(context, year, month)
          : report(records, annual, new Date(year, month, 0).getDate())}
      </section>`;
    },
  };
})();
