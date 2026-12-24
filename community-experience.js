(() => {
  'use strict';
  const main = document.getElementById('main');
  if (!main) return;

  const asset = name => './assets/' + name;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  // Node labels and paired real/virtual scenes are explicitly aligned to the five map positions.
  // 01 and 04 are intentionally swapped: 01 = Digital Garden, 04 = Cyber Concierge.
  const nodes = [
    {
      key:'digital-garden', number:'01', title:'数字花园',
      english:'DIGITAL GARDEN',
      description:'以社区花园为日常健康活动的起点，将步行、停留和轻运动转化为可持续记录的数字生长体验。',
      realScene:'node-scene-01-real.webp',
      realAlt:'数字花园实体空间：社区中央花园中的大型绿色构筑物与环形活动场地',
      virtualScene:'node-scene-04-digital-garden.webp',
      virtualAlt:'数字花园数字映射：夜间花园、数字映射构筑物与居民运动场景',
      color:'242,139,164', baseCount:12, seed:0.6, position:[45.2,41.8]
    },
    {
      key:'quantum-movement', number:'02', title:'量子运动',
      english:'QUANTUM MOVEMENT',
      description:'将社区运动平台与动作识别、身体状态反馈相结合，支持拉伸、轻量训练和日常运动参与。',
      realScene:'node-scene-02-real.webp',
      realAlt:'量子运动实体空间：社区草坪中的智能运动平台、遮阳构架与环形运动设施',
      virtualScene:'node-scene-02-quantum-movement.webp',
      virtualAlt:'量子运动数字映射：社区花园中的智能运动平台、动作识别与运动反馈装置',
      color:'245,198,111', baseCount:8, seed:1.7, position:[52.6,30.8]
    },
    {
      key:'sound-healing', number:'03', title:'声波疗愈',
      english:'SOUND WAVE HEALING',
      description:'结合社区滨水环境与数字声景界面，通过声音节奏和环境感知，营造放松、停留与轻量互动体验。',
      realScene:'node-scene-03-real.webp',
      realAlt:'声波疗愈实体空间：环形装置与居民舒展、冥想的社区疗愈场景',
      virtualScene:'node-scene-03-sound-healing.webp',
      virtualAlt:'声波疗愈数字映射：环形声波装置、波形界面与休憩体验场景',
      color:'112,211,239', baseCount:15, seed:2.4, position:[80.5,34.3]
    },
    {
      key:'cyber-concierge', number:'04', title:'赛博管家',
      english:'CYBER COMMUNITY CONCIERGE',
      description:'社区公共交互与健康服务入口。整合社区导览、健康信息和服务提示，让居民更直观地了解可用资源。',
      realScene:'node-scene-04-real.webp',
      realAlt:'赛博管家实体空间：滨水社区广场中的双体智能交互装置与服务平台',
      virtualScene:'node-scene-01-cyber-concierge.webp',
      virtualAlt:'赛博管家数字映射：社区滨水公共空间中的智能交互装置、数字信息屏与人机服务场景',
      color:'242,139,164', baseCount:6, seed:3.1, position:[77.5,55.8]
    },
    {
      key:'light-healing', number:'05', title:'光波疗愈',
      english:'LIGHT WAVE HEALING',
      description:'通过柔和光感、环形光场与可感知的空间反馈，为社区居民提供短暂停留、舒缓和身心放松的场所。',
      realScene:'node-scene-05-real.webp',
      realAlt:'光波疗愈实体空间：绿色半透光顶与环形光感装置构成的社区休憩节点',
      virtualScene:'node-scene-05-light-healing.webp',
      virtualAlt:'光波疗愈数字映射：社区公共空间中的环形光感装置与数字光场体验',
      color:'245,198,111', baseCount:10, seed:4.2, position:[42.0,78.1]
    }
  ];

  const liveCounts = Object.fromEntries(nodes.map(node => [node.key,node.baseCount]));
  const liveSeries = Object.fromEntries(nodes.map(node => [
    node.key,
    Array.from({length:22},(_,index) =>
      clamp(Math.round(node.baseCount + Math.sin(index*.48+node.seed)*2.1 + Math.cos(index*.23+node.seed)*1.2),2,19)
    )
  ]));

  let activeNodeKey = nodes[0].key;
  let liveTimer = null;
  let lastTrigger = null;

  function mapPins() {
    return nodes.map(node => `
      <button type="button" class="ce4-map-pin" data-ce4-select-node="${node.key}"
        style="--node-x:${node.position[0]}%;--node-y:${node.position[1]}%;--node-rgb:${node.color}"
        aria-label="选择${node.title}节点" title="${node.number} ${node.title}">
        <span class="ce4-map-pin-ring"></span>
        <span class="ce4-map-pin-label">${node.title}</span>
      </button>`).join('');
  }

  function chartMarkup(node) {
    return `
      <div class="ce4-chart-block">
        <div class="ce4-chart-meta">
          <span>ONLINE TREND</span>
          <span data-ce4-update="${node.key}">刚刚更新</span>
        </div>
        <div class="ce4-chart-frame">
          <div class="ce4-chart-ylabels" aria-hidden="true"><span>20</span><span>10</span><span>0</span></div>
          <svg class="ce4-mini-chart" viewBox="0 0 360 64" role="img" aria-label="${node.title}在线人数变化趋势，纵轴范围0至20人">
            <defs>
              <linearGradient id="ce4-fill-${node.key}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="rgb(${node.color})" stop-opacity=".28"/>
                <stop offset="1" stop-color="rgb(${node.color})" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <path class="ce4-chart-grid" d="M0 6H360 M0 29H360 M0 52H360"/>
            <path class="ce4-chart-area" data-ce4-area="${node.key}" fill="url(#ce4-fill-${node.key})" d=""></path>
            <path class="ce4-chart-line" data-ce4-line="${node.key}" stroke="rgb(${node.color})" d=""></path>
            <circle class="ce4-chart-end" data-ce4-end="${node.key}" fill="rgb(${node.color})" r="3.5" cx="360" cy="30"></circle>
          </svg>
        </div>
        <div class="ce4-chart-axis"><span>30分钟前</span><span>15分钟前</span><span>现在</span></div>
      </div>`;
  }

  function nodeCard(node) {
    return `
      <article class="ce4-node-card" data-ce4-card="${node.key}" style="--node-rgb:${node.color}">
        <button type="button" class="ce4-card-scene" data-ce4-scene-open="${node.key}" aria-label="查看${node.title}对应的实体空间实景图">
          <img src="${asset(node.virtualScene)}" alt="${node.virtualAlt}" loading="eager" decoding="async">
          <span>虚拟效果 · 查看实景 <b>↗</b></span>
        </button>
        <div class="ce4-card-main">
          <button type="button" class="ce4-card-select" data-ce4-select="${node.key}" aria-pressed="false">
            <span class="ce4-card-title">
              <small>${node.number} / ${node.english}</small>
              <strong>${node.title}</strong>
            </span>
            <span class="ce4-online-count">
              <strong data-ce4-count="${node.key}">${liveCounts[node.key]}</strong>
              <small>人在线</small>
            </span>
          </button>
          ${chartMarkup(node)}
        </div>
      </article>`;
  }

  function page() {
    return `
      <div class="ce4-page" data-community-experience="true" data-redesign-route="community">
        <section class="ce4-community-section" aria-label="数字社区总体平面与五大节点在线监测">
          <header class="ce4-page-heading">
            <div class="ce4-heading-copy">
              <span>YUVION / DUAL REALM COMMUNITY NETWORK</span>
              <h1>数字社区节点总览</h1>
            </div>
            <div class="ce4-heading-metrics">
              <div><strong>05</strong><span>监测节点</span></div>
              <i></i>
              <div><strong>20<span>人</span></strong><span>人数显示上限</span></div>
            </div>
          </header>

          <div class="ce4-dashboard-layout">
            <section class="ce4-map-panel" aria-label="数字社区总平面图">
              <header class="ce4-panel-heading">
                <div><span>01 / DIGITAL MASTER PLAN</span><h2>数字社区总体平面</h2></div>
                <span class="ce4-panel-live"><i></i> 节点已连接</span>
              </header>
              <div class="ce4-map-image-wrap">
                <img class="ce4-master-map" src="${asset('community-digital-master-map.webp')}"
                  alt="数字社区总体平面图，包含道路、住宅组团、河流与五个彩色编号节点" decoding="async">
                <div class="ce4-map-interactions">${mapPins()}</div>
              </div>
              <footer class="ce4-map-footer">
                <span><i class="ce4-dot-pink"></i>空间体验</span>
                <span><i class="ce4-dot-yellow"></i>社区服务</span>
                <span><i class="ce4-dot-blue"></i>数字感知</span>
                <small>点击编号节点，定位右侧对应监测数据</small>
              </footer>
            </section>

            <section class="ce4-data-panel" aria-label="五大节点在线人数实时变化图">
              <header class="ce4-panel-heading ce4-data-heading">
                <div><span>02 / NODE LIVE DATA</span><h2>节点在线人数变化</h2></div>
                <span class="ce4-data-live"><i></i> LIVE DEMO</span>
              </header>
              <div class="ce4-node-list">${nodes.map(nodeCard).join('')}</div>
              <p class="ce4-data-disclaimer"><i></i> 在线人数为动态模拟演示数据，数值限定在20人以下；尚未连接真实社区设备或服务器。</p>
            </section>
          </div>
        </section>

        <div class="ce4-scene-modal" data-ce4-modal hidden aria-hidden="true"></div>
      </div>`;
  }

  function formatTime() {
    return new Date().toLocaleTimeString('zh-CN',{hour12:false});
  }

  function drawChart(node) {
    const values = liveSeries[node.key];
    if (!values) return;
    const width=360, top=6, bottom=52;
    const points=values.map((value,index)=>({
      x:index/(values.length-1)*width,
      y:bottom-(clamp(value,0,20)/20)*(bottom-top)
    }));
    const line='M'+points.map(point=>`${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' L');
    const area=`${line} L${width} ${bottom+5} L0 ${bottom+5} Z`;
    const lineEl=main.querySelector(`[data-ce4-line="${node.key}"]`);
    const areaEl=main.querySelector(`[data-ce4-area="${node.key}"]`);
    const endEl=main.querySelector(`[data-ce4-end="${node.key}"]`);
    if(lineEl)lineEl.setAttribute('d',line);
    if(areaEl)areaEl.setAttribute('d',area);
    if(endEl){
      endEl.setAttribute('cx',String(width));
      endEl.setAttribute('cy',points[points.length-1].y.toFixed(1));
    }
    const countEl=main.querySelector(`[data-ce4-count="${node.key}"]`);
    if(countEl)countEl.textContent=String(liveCounts[node.key]);
    const updateEl=main.querySelector(`[data-ce4-update="${node.key}"]`);
    if(updateEl)updateEl.textContent=formatTime();
  }

  function selectNode(key, focusCard=false) {
    const node=nodes.find(item=>item.key===key);
    if(!node)return;
    activeNodeKey=key;
    main.querySelectorAll('[data-ce4-card]').forEach(card=>{
      const active=card.dataset.ce4Card===key;
      card.classList.toggle('is-active',active);
      const button=card.querySelector('[data-ce4-select]');
      if(button)button.setAttribute('aria-pressed',String(active));
    });
    main.querySelectorAll('[data-ce4-select-node]').forEach(pin=>{
      pin.classList.toggle('is-active',pin.dataset.ce4SelectNode===key);
      pin.setAttribute('aria-pressed',String(pin.dataset.ce4SelectNode===key));
    });
    if(focusCard){
      const card=main.querySelector(`[data-ce4-card="${key}"]`);
      card?.scrollIntoView({behavior:'smooth',block:'nearest'});
    }
  }

  function updateLiveData() {
    nodes.forEach(node=>{
      const change=[-1,0,0,0,1][Math.floor(Math.random()*5)];
      liveCounts[node.key]=clamp(liveCounts[node.key]+change,2,19);
      const series=liveSeries[node.key];
      series.shift();
      series.push(liveCounts[node.key]);
      drawChart(node);
    });
  }

  function startLiveSimulation() {
    if(liveTimer)return;
    nodes.forEach(drawChart);
    liveTimer=window.setInterval(updateLiveData,2600);
  }

  function stopLiveSimulation() {
    if(liveTimer){window.clearInterval(liveTimer);liveTimer=null;}
    closeSceneModal(false);
  }

  function openSceneModal(node, trigger) {
    const modal=main.querySelector('[data-ce4-modal]');
    if(!modal)return;
    lastTrigger=trigger||document.activeElement;
    modal.innerHTML=`
      <div class="ce4-modal-backdrop" data-ce4-close></div>
      <section class="ce4-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="ce4-modal-title" tabindex="-1">
        <header class="ce4-modal-header">
          <div><span>${node.number} / ${node.english}</span><h2 id="ce4-modal-title">${node.title}</h2><p>${node.description}</p></div>
          <button type="button" class="ce4-modal-close" data-ce4-close aria-label="关闭场景图">×</button>
        </header>
        <div class="ce4-modal-comparison ce4-modal-scene-layout">
          <figure class="ce4-modal-figure ce4-modal-real ce4-modal-primary">
            <div class="ce4-modal-image-label"><span>REAL COMMUNITY SPACE</span><strong>实体空间实景</strong></div>
            <img src="${asset(node.realScene)}" alt="${node.realAlt}" decoding="async">
            <figcaption>${node.title} · 对应实体空间实景</figcaption>
          </figure>
          <figure class="ce4-modal-figure ce4-modal-virtual ce4-modal-reference">
            <div class="ce4-modal-image-label"><span>DIGITAL MAPPING</span><strong>对应虚拟效果</strong></div>
            <img src="${asset(node.virtualScene)}" alt="${node.virtualAlt}" decoding="async">
            <figcaption>与左侧实体空间一一对应的数字映射</figcaption>
          </figure>
        </div>
      </section>`;
    modal.hidden=false;
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('ce4-modal-open');
    modal.querySelector('.ce4-modal-close')?.focus();
  }

  function closeSceneModal(restoreFocus=true) {
    const modal=main.querySelector('[data-ce4-modal]');
    if(!modal||modal.hidden)return;
    modal.hidden=true;
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('ce4-modal-open');
    if(restoreFocus&&lastTrigger&&typeof lastTrigger.focus==='function')lastTrigger.focus();
  }

  function mount() {
    if(decodeURIComponent(location.hash.slice(1))!=='community'){
      stopLiveSimulation();
      return;
    }
    if(main.firstElementChild?.dataset.communityExperience==='true'){
      startLiveSimulation();
      return;
    }
    main.innerHTML=page();
    selectNode(activeNodeKey);
    startLiveSimulation();
  }

  new MutationObserver(mount).observe(main,{childList:true});
  window.addEventListener('hashchange',()=>setTimeout(mount,0));
  document.addEventListener('click',event=>{
    const pin=event.target.closest('[data-ce4-select-node]');
    if(pin&&main.contains(pin)){
      const node=nodes.find(item=>item.key===pin.dataset.ce4SelectNode);
      if(node){
        selectNode(node.key,false);
        openSceneModal(node,pin);
      }
      return;
    }
    const select=event.target.closest('[data-ce4-select]');
    if(select&&main.contains(select)){
      const node=nodes.find(item=>item.key===select.dataset.ce4Select);
      if(node){
        selectNode(node.key,false);
        openSceneModal(node,select);
      }
      return;
    }
    const scene=event.target.closest('[data-ce4-scene-open]');
    if(scene&&main.contains(scene)){
      const node=nodes.find(item=>item.key===scene.dataset.ce4SceneOpen);
      if(node)openSceneModal(node,scene);
      return;
    }
    const close=event.target.closest('[data-ce4-close]');
    if(close&&main.contains(close))closeSceneModal();
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape')closeSceneModal();
  });
  setTimeout(mount,0);
})();