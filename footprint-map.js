(() => {
  'use strict';
  const main = document.getElementById('main');
  if (!main) return;

  const places = [
    {key:'base',name:'综合基站',tier:1,x:45,y:44},
    {key:'garden',name:'社区花园',tier:2,x:39,y:64},
    {key:'building',name:'楼栋节点',tier:2,x:53,y:30},
    {key:'waterfront',name:'滨水步道',tier:3,x:78,y:55}
  ];
  const escape = value => String(value ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  function records() {
    try {
      const data = JSON.parse(localStorage.getItem('yuvion_garden_records') || '[]');
      return Array.isArray(data) ? data : [];
    } catch { return []; }
  }

  function nodeFor(record) {
    const savedNode = String(record?.node || record?.place || record?.location || record?.site || record?.station || '');
    if (places.some(place => place.key === savedNode)) return savedNode;
    if (/综合基站|基站/.test(savedNode)) return 'base';
    if (/社区花园|花园/.test(savedNode)) return 'garden';
    if (/楼栋|住宅/.test(savedNode)) return 'building';
    if (/滨水|步道|河岸/.test(savedNode)) return 'waterfront';
    const activity = String(record?.activity || record?.name || record?.type || '');
    if (/有氧|花园/.test(activity)) return 'garden';
    if (/抗阻|楼栋|训练/.test(activity)) return 'building';
    if (/滨水|放松|舒缓|压力/.test(activity)) return 'waterfront';
    return 'base';
  }

  function inPeriod(record, period) {
    const now = new Date();
    const start = new Date(now);
    start.setHours(0,0,0,0);
    if (period === 'week') start.setDate(start.getDate() - 6);
    if (period === 'month') start.setDate(start.getDate() - 29);
    const date = new Date(record.date);
    return !Number.isNaN(date.getTime()) && date >= start && date <= now;
  }

  function mapMarkup(data) {
    return `<img class="ux-footprint-plan-image" src="./assets/community-master-virtual.png" alt="社区虚拟空间平面图上的活动足迹" loading="eager" decoding="async">
      <span class="ux-footprint-map-label">COMMUNITY / ACTIVITY FOOTPRINT</span>
      ${places.map(place => {
        const matched = data.filter(record => nodeFor(record) === place.key);
        const latest = matched[0];
        const detail = latest ? `${latest.activity || latest.name || latest.type || '手动记录'} · ${latest.date || ''}` : '当前时段暂无记录';
        return `<button type="button" class="ux-foot-node tier-${place.tier} ${matched.length ? 'visited' : 'unvisited'}" data-foot-node="${place.key}" style="left:${place.x}%;top:${place.y}%" aria-label="${escape(place.name)}，${matched.length} 条记录，${escape(detail)}" aria-pressed="false"><i aria-hidden="true"></i><b>${matched.length || ''}</b><span>${escape(place.name)}</span></button>`;
      }).join('')}`;
  }

  function render() {
    const map = main.querySelector('.ux-footprint-map');
    if (!map) return;
    const period = main.querySelector('[data-period][aria-pressed="true"]')?.dataset.period || 'today';
    const selected = records().filter(record => inPeriod(record,period));
    const list = main.querySelector('.ux-footprint-list');
    if (list) {
      if (!selected.length) {
        list.innerHTML = '<div class="ux-empty">这个时间范围还没有节点记录。记录一次社区活动后，这里会出现你的足迹。</div>';
      } else {
        list.innerHTML = selected.map(record => {
          const place = places.find(item => item.key === nodeFor(record)) || places[0];
          const activity = escape(record.activity || record.name || record.type || '手动记录');
          const detail = escape(record.data || record.duration || '手动记录');
          return `<article><span>${escape(record.date || '')}</span><strong>${escape(place.name)}</strong><p>${activity} · ${detail}</p></article>`;
        }).join('');
      }
    }
    map.classList.add('ux-footprint-plan');
    map.innerHTML = mapMarkup(selected);
  }

  const observer = new MutationObserver(() => {
    if (main.querySelector('.ux-footprint-map') && !main.querySelector('.ux-footprint-map')?.classList.contains('ux-footprint-plan')) render();
  });
  observer.observe(main,{childList:true,subtree:true});
  document.addEventListener('click',event=>{
    const periodButton=event.target.closest('[data-period]');
    if (periodButton) { setTimeout(render,0); return; }
    const nodeButton=event.target.closest('[data-foot-node]');
    if (!nodeButton) return;
    main.querySelectorAll('[data-foot-node]').forEach(button=>button.setAttribute('aria-pressed',String(button===nodeButton)));
  });
  window.addEventListener('yuvion:record-saved',()=>setTimeout(render,0));
  document.addEventListener('DOMContentLoaded',()=>setTimeout(render,0));
  setTimeout(render,0);
})();
