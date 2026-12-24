(() => {
  'use strict';
  const main = document.getElementById('main');
  if (!main) return;

  // One-time reset requested for this release: start the activity log at zero.
  // Other site data (shop selections, contact drafts, health-service records) is preserved.
  try {
    const resetFlag = 'yuvion_records_reset_20261224_empty_v1';
    if (localStorage.getItem(resetFlag) !== 'done') {
      localStorage.removeItem('yuvion_garden_records');
      localStorage.removeItem('yuvion_records');
      localStorage.setItem(resetFlag, 'done');
    }
  } catch {}
  const asset = name => './assets/' + name;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const image = (file, alt, cls = '') => '<img class="' + cls + '" src="' + asset(file) + '" alt="' + safe(alt) + '" loading="lazy">';
  const products = [
    {name:'云感 · 舒缓',image:'insole-lilac.jpg',tag:'日常舒缓',tone:'#b79ada',desc:'柔和贴合，适合通勤、散步与日常久站。'},
    {name:'脉动 · 探索',image:'insole-graphite.jpg',tag:'稳定行动',tone:'#4b606e',desc:'稳定而低调的外观，适合更长距离的日常路线。'},
    {name:'澜动 · 活力',image:'insole-ocean.jpg',tag:'运动节奏',tone:'#177e98',desc:'海蓝与暖橙线条，回应更主动的活动节奏。'},
    {name:'幻彩 · 共生',image:'insole-spectrum.jpg',tag:'概念系列',tone:'#9c91c1',desc:'以紫青渐变延伸双域灵感的概念设计。'}
  ];
  const accessories = [
    {name:'鞋垫加热器',image:'accessory-insole-heater.png',use:'鞋垫加热与日常护理',tone:'#3d5365'},
    {name:'鞋垫充电桩',image:'accessory-charging-dock.png',use:'鞋垫充电与设备连接',tone:'#b7c9ce'},
    {name:'足压校准板',image:'accessory-pressure-calibration-board.png',use:'足压数据校准',tone:'#6f718c'},
    {name:'智能训练踏板',image:'accessory-training-step.png',use:'动作训练与互动反馈',tone:'#55546d'},
    {name:'足底按摩球',image:'accessory-massage-ball.png',use:'足底舒缓与放松',tone:'#454861'}
  ];
  const nodes = {
    base:{name:'综合基站',img:'plaza-real.jpg',activity:'设备体验 · 数字服务接入',how:'在公共基站了解鞋垫、试穿指导和服务入口。',features:['设备体验','服务接入','公共互动'],x:21,y:70},
    garden:{name:'社区花园',img:'garden-real.png',activity:'有氧活动 · 花园反馈',how:'进入花园参与轻量有氧，主动记录后查看数字花园变化。',features:['活动记录','花园生长','轻量有氧'],x:48,y:50},
    building:{name:'楼栋节点',img:'walk-real.png',activity:'抗阻训练 · 动作反馈',how:'在楼栋微节点查看训练示范并记录完成情况。',features:['训练示范','动作确认','枝条反馈'],x:36,y:31},
    waterfront:{name:'滨水步道',img:'lake-real.jpg',activity:'舒缓引导 · 自然声景',how:'沿滨水步道完成放松体验，记录个人感受。',features:['舒缓引导','自然声景','互动记录'],x:80,y:23}
  };
  const routes = [
    {name:'有氧活动',place:'社区花园',detail:'活动记录 · 数字花园生长',node:'garden',stroke:'#70cfc2',path:'M 12 79 Q 28 73 42 55 T 55 39'},
    {name:'抗阻训练',place:'楼栋微节点',detail:'训练示范 · 动作完成反馈',node:'building',stroke:'#a6a8e4',path:'M 12 79 Q 25 61 37 49 T 37 26'},
    {name:'压力管理',place:'滨水步道',detail:'舒缓引导 · 自然声景',node:'waterfront',stroke:'#86cbe8',path:'M 12 79 Q 37 63 53 55 T 86 23'}
  ];
  const holiday = [
    {name:'赤绒圣诞',image:'christmas-crimson-knit.png',description:'红色针织纹理与圣诞树图案',tone:'#a61923'},
    {name:'暖白松树',image:'christmas-ivory-tree.png',description:'暖白底色与圣诞树图案',tone:'#d9cab1'},
    {name:'冰蓝雪花',image:'christmas-snow-blue.png',description:'冰蓝渐变与雪花图案',tone:'#427bb3'}
  ];
  let category='all', activeNode='base', period='today', selectedView='top', selectedColor=0, selectedFootNode='all';
  const materials=['亲肤织物','透气网面','柔软绒面'];
  const unitPrice=19.9;
  const displayStock=99;
  let selectedMaterial=materials[0], selectedSize=null;
  let holidayAudioObserver=null, holidayAudioCurrent=null;
  function stopHolidayAudio(){
    if(holidayAudioObserver){holidayAudioObserver.disconnect();holidayAudioObserver=null;}
    if(holidayAudioCurrent){
      try{holidayAudioCurrent.pause();holidayAudioCurrent.currentTime=0;}catch{}
      holidayAudioCurrent=null;
    }
  }
  function initHolidayAudio(userGesture=false){
    stopHolidayAudio();
    const section=main.querySelector('.ux-holiday-section');
    if(!section)return;
    const audio=section.querySelector('[data-holiday-audio]');
    const button=section.querySelector('[data-holiday-audio-toggle]');
    const label=section.querySelector('[data-holiday-audio-label]');
    const status=section.querySelector('[data-holiday-audio-status]');
    if(!audio||!button||!label||!status)return;
    holidayAudioCurrent=audio;
    audio.volume=1.0; // Source audio was boosted by a further 50% over the previous release; keep player output at full volume.
    const update=(playing,message,blocked=false)=>{
      button.setAttribute('aria-pressed',String(playing));
      button.classList.toggle('is-playing',playing);
      label.textContent=playing?'暂停 Jingle Bells':(blocked?'点击开启 Jingle Bells':'播放 Jingle Bells');
      status.textContent='';
    };
    const start=()=>{
      let attempt;
      try{attempt=audio.play();}
      catch(error){update(false,'',true);return;}
      if(attempt&&typeof attempt.then==='function'){
        attempt.then(()=>update(true,''))
          .catch(()=>update(false,'',true));
      }else update(true,'');
    };
    button.addEventListener('click',()=>{
      if(audio.paused)start();
      else{audio.pause();update(false,'');}
    });
    let wasVisible=false;
    // Entering the Christmas category is a direct user gesture, so try audible playback
    // immediately before the browser's transient activation expires.
    if(userGesture){wasVisible=true;start();}
    if('IntersectionObserver' in window){
      holidayAudioObserver=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting&&entry.intersectionRatio>=.22&&!wasVisible){
            wasVisible=true;
            if(audio.paused) start();
          }else if(wasVisible&&(!entry.isIntersecting||entry.intersectionRatio<.12)){
            wasVisible=false;
            audio.pause();
            update(false,'');
          }
        });
      },{threshold:[0,.22,.5],rootMargin:'0px 0px -8% 0px'});
      holidayAudioObserver.observe(section);
    }else{
      start();
    }
  }
  const sectionHead = (eyebrow,title,copy='') => '<div class="ux-section-head"><span>'+eyebrow+'</span><h2>'+title+'</h2>'+ (copy ? '<p>'+copy+'</p>' : '') +'</div>';
  const nav = () => '<nav class="ux-category-nav" aria-label="商品分类">'+[
    ['all','全部商品'],['insole','智能鞋垫'],['accessory','智能配件'],['holiday','节日限定'],['bundle','组合套装']
  ].map(([key,label])=>'<button type="button" data-category="'+key+'" aria-current="'+(category===key?'true':'false')+'">'+label+'</button>').join('')+'</nav>';
  function productCard(p,i){
    return '<article class="ux-product-card ux-catalog-card"><a class="ux-catalog-media" href="#product-detail/'+i+'" aria-label="查看'+p.name+'详情">'+image(p.image,p.name+'智能鞋垫')+'</a><div class="ux-catalog-body"><div class="ux-catalog-dots" aria-hidden="true"><i style="--dot:'+p.tone+'"></i></div><small>YUVION SMART INSOLE</small><h3>'+p.name+'</h3><p>'+p.desc+'</p><div class="ux-catalog-bottom"><span>¥19.9</span><div class="ux-catalog-actions"><button type="button" class="ux-card-add" data-shop-cart-quick="'+p.name+'" aria-label="将'+p.name+'加入购物车">加入购物车</button><a href="#product-detail/'+i+'" aria-label="查看'+p.name+'详情">›</a></div></div></div></article>';
  }
  function accessoryCard(a,i){
    return '<article class="ux-accessory-card ux-catalog-card"><div class="ux-catalog-media">'+image(a.image,a.name+'产品效果图')+'</div><div class="ux-catalog-body"><div class="ux-catalog-dots" aria-hidden="true"><i style="--dot:'+a.tone+'"></i></div><small>YUVION ACCESSORIES</small><h3>'+a.name+'</h3><p>'+a.use+'</p><div class="ux-catalog-bottom"><span>配套产品</span><button type="button" data-shop-cart-quick="'+a.name+'" aria-label="将'+a.name+'加入购物车">+</button></div></div></article>';
  }
  function holidayCard(h,i){
    const materialOptions=materials.map(material=>'<option value="'+material+'">'+material+'</option>').join('');
    const sizeOptions=Array.from({length:13},(_,n)=>35+n).map(size=>'<option value="'+size+'">'+size+'码</option>').join('');
    return '<article class="ux-holiday-card ux-catalog-card"><div class="ux-catalog-media">'+image(h.image,h.name+'圣诞限定鞋垫：'+h.description)+'</div><div class="ux-catalog-body"><div class="ux-catalog-dots" aria-hidden="true"><i style="--dot:'+h.tone+'"></i></div><small>YUVION CHRISTMAS COLLECTION</small><h3>'+h.name+'</h3><p>'+h.description+'</p><div class="ux-holiday-options"><label>材质<select data-holiday-material aria-label="'+h.name+'材质"><option value="">请选择材质</option>'+materialOptions+'</select></label><label>尺码<select data-holiday-size aria-label="'+h.name+'尺码"><option value="">请选择尺码</option>'+sizeOptions+'</select></label></div><p class="ux-holiday-selection-message" role="status" aria-live="polite"></p><div class="ux-catalog-bottom"><span>节日限定</span><button type="button" data-shop-cart-holiday="'+h.name+'" aria-label="将'+h.name+'加入购物车">+</button></div></div></article>';
  }
  function shopPage(){
    const show = key => category==='all'||category===key;
    return '<div class="ux-page ux-shop" data-redesign-route="product"><div class="ux-nav-wrap"><div class="container">'+nav()+'</div></div><section class="ux-shop-main" id="shop-catalog"><div class="container">'+
      (show('insole')?'<section id="insoles" class="ux-catalog-section">'+sectionHead('01 / CORE COLLECTION','智能鞋垫','同一版式、同一展示比例；优先浏览核心产品。')+'<div class="ux-product-grid">'+products.map(productCard).join('')+'</div></section>':'')+
      (show('accessory')?'<section id="accessories" class="ux-catalog-section ux-accessory-section">'+sectionHead('02 / YUVION ACCESSORIES','配套产品','探索加热、充电、校准、训练与放松配件。')+'<div class="ux-accessory-grid">'+accessories.map(accessoryCard).join('')+'</div></section>':'')+
      (show('holiday')?'<section id="holiday" class="ux-catalog-section ux-holiday-section"><div class="ux-holiday-video-backdrop" aria-hidden="true"><video autoplay muted loop playsinline preload="auto"><source src="./assets/winter-atmosphere.mp4" type="video/mp4"></video></div><div class="container"><div class="ux-holiday-video-stage"><div class="ux-holiday-stage-content">'+sectionHead('03 / YUVION CHRISTMAS COLLECTION','冬日限定 步履有礼')+'<div class="ux-holiday-audio-control"><button type="button" class="ux-holiday-audio-toggle" data-holiday-audio-toggle aria-pressed="false"><i aria-hidden="true"></i><span data-holiday-audio-label>播放 Jingle Bells</span></button><span class="ux-holiday-audio-status" data-holiday-audio-status aria-hidden="true"></span></div></div></div><audio data-holiday-audio preload="auto" loop><source src="./assets/christmas-screen-recording-boosted-plus50.mp3" type="audio/mpeg"></audio><div class="ux-holiday-products"><div class="ux-holiday-grid">'+holiday.map(holidayCard).join('')+'</div></div></div></section>':'')+
      (show('bundle')?'<section id="bundles" class="ux-catalog-section">'+sectionHead('04 / CURATED SETS','组合套装','按日常体验与社区活动，选择合适的组合方向。')+'<div class="ux-bundle-grid"><article><span>01 / DAILY</span><h3>日常步履组合</h3><p>智能鞋垫 + 试穿指导 + 基础使用说明</p><a href="#contact">咨询组合 ↗</a></article><article><span>02 / COMMUNITY</span><h3>社区体验组合</h3><p>智能鞋垫 + 节点体验 + 活动参与说明</p><a href="#solution">了解社区方案 ↗</a></article></div></section>':'')+
      '</div></section></div>';
  }
  function detailPage(index){
    const p=products[index]||products[0];
    selectedColor=index;
    const thumbs=[['top','俯视',p.image],['layer','结构','layer-support.png']]
      .map(([key,label,file])=>'<button type="button" data-view="'+key+'" aria-pressed="'+(selectedView===key)+'">'+image(file,label+'缩略图')+'<small>'+label+'</small></button>').join('');
    const materialChoices=materials.map(material=>'<button type="button" data-material="'+material+'" aria-pressed="'+(selectedMaterial===material)+'">'+material+'</button>').join('');
    const sizeChoices=Array.from({length:13},(_,i)=>35+i).map(size=>'<button type="button" data-size="'+size+'" aria-pressed="'+(selectedSize===size)+'">'+size+'</button>').join('');
    return '<div class="ux-page ux-detail" data-redesign-route="detail" data-detail-index="'+index+'"><div class="container"><a class="ux-back" href="#product">← 返回商品列表</a><div class="ux-detail-layout"><div class="ux-detail-gallery"><div class="ux-detail-main">'+image(selectedView==='layer'?'layer-support.png':p.image,selectedView==='layer'?'鞋垫结构分层示意':p.name+'鞋垫效果图')+'</div><div class="ux-detail-thumbs">'+thumbs+'</div><p class="ux-gallery-note">主图为产品效果图，结构图为概念示意。</p></div><div class="ux-detail-info"><span class="ux-eyebrow">YUVION / SMART INSOLE</span><h1>'+p.name+'</h1><p class="ux-detail-lead">'+p.desc+'</p><div class="ux-swatch-title">系列款式 / 颜色方向</div><div class="ux-swatches">'+products.map((item,i)=>'<a href="#product-detail/'+i+'" title="'+item.name+'" aria-label="查看'+item.name+'" style="--swatch:'+item.tone+'" class="'+(i===index?'active':'')+'"></a>').join('')+'</div><p class="ux-muted">点击色点切换系列款式。</p><dl class="ux-specs"><div><dt>名称</dt><dd>'+p.name+' · YUVION 智能鞋垫</dd></div><div><dt>材质</dt><dd><div class="ux-detail-options ux-material-options" role="group" aria-label="选择材质">'+materialChoices+'</div></dd></div><div><dt>尺码</dt><dd><div class="ux-detail-options ux-size-options" role="group" aria-label="选择尺码">'+sizeChoices+'</div></dd></div><div><dt>感知功能</dt><dd>足底感知与活动记录的产品设计方向</dd></div><div><dt>配件兼容</dt><dd>咨询适配配件与连接方式</dd></div><div><dt>价格</dt><dd class="ux-detail-price">¥'+unitPrice.toFixed(1)+'</dd></div><div><dt>状态</dt><dd>库存 '+displayStock+' 件 <small class="ux-stock-note">展示数量</small></dd></div></dl><div class="ux-buy-box"><input type="hidden" id="ux-size" value="'+(selectedSize||'')+'"><input type="hidden" id="ux-material" value="'+selectedMaterial+'"><label>数量<input id="ux-quantity" type="number" min="1" max="'+displayStock+'" value="1"></label><div class="ux-buy-actions"><button type="button" data-shop-cart-add="'+index+'">加入购物车 ↗</button></div><p class="ux-selection-message" role="status" aria-live="polite"></p><small>演示站不收款、不创建订单；购物车保存在当前浏览器。</small></div></div></div></div></div>';
  }
  function mapBase(prefix=''){
    return '<div class="ux-plan"><div class="ux-plan-water north">北侧滨水</div><div class="ux-plan-water east">东侧滨水</div><div class="ux-plan-block b1">住宅组团</div><div class="ux-plan-block b2">住宅组团</div><div class="ux-plan-block b3">住宅组团</div><div class="ux-plan-garden">中央花园</div><div class="ux-plan-entry west">西侧主入口</div><div class="ux-plan-entry south">南侧次入口</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="ux-plan-road" d="M 4 76 L 25 70 L 47 53 L 55 37 L 78 23 M 36 95 L 37 74 L 47 53 M 25 70 L 27 31 L 48 22"/></svg><span class="ux-plan-status">空间关系示意 · 待原始总平面校对</span>'+prefix+'</div>';
  }
  function nodeMapButtons(){
    return Object.entries(nodes).map(([key,n])=>'<button type="button" class="ux-map-pin '+(activeNode===key?'active':'')+'" data-node="'+key+'" style="left:'+n.x+'%;top:'+n.y+'%" aria-label="查看'+n.name+'">'+n.name+'</button>').join('');
  }
  function routeMini(r,i){
    return '<button type="button" class="ux-route-card '+(activeNode===r.node?'active':'')+'" data-route-node="'+r.node+'"><span class="ux-route-map">'+mapBase('<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+r.path+'" stroke="'+r.stroke+'" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>')+'</span><span class="ux-route-content"><small>0'+(i+1)+' / '+r.place+'</small><strong>'+r.name+'</strong><em>'+r.detail+'</em></span></button>';
  }
  function communityPage(){
    const node=nodes[activeNode];
    return '<div class="ux-page ux-community" data-redesign-route="community"><section class="ux-community-hero"><div class="container ux-community-hero-grid"><div><span class="ux-eyebrow">A COMMUNITY THAT RESPONDS TO YOU</span><h1>走过的地方，<br>开始回应你。</h1><p>愈见连接居民的真实行动与社区中的健康节点，让行走、训练与休憩获得与场景对应的数字互动体验。</p></div><div class="ux-community-hero-photo">'+image('home-community.png','社区空间概念效果图')+'</div></div></section><section class="ux-community-map-section"><div class="container">'+sectionHead('01 / COMMUNITY MAP','从地图认识每一个节点','选中节点后查看活动、使用方式与场景；总平面素材待提供，当前方位仅按文字要求示意。')+'<div class="ux-map-layout"><div class="ux-map-main">'+mapBase(nodeMapButtons())+'</div><aside class="ux-node-panel"><small>SELECTED NODE / '+activeNode.toUpperCase()+'</small><h3>'+node.name+'</h3><dl><div><dt>对应活动</dt><dd>'+node.activity+'</dd></div><div><dt>使用方式</dt><dd>'+node.how+'</dd></div></dl><button type="button" data-jump-scene>查看效果图 ↓</button></aside></div><div class="ux-route-grid">'+routes.map(routeMini).join('')+'</div></div></section><section id="community-scene" class="ux-community-scene"><div class="container">'+sectionHead('02 / NODE EXPERIENCE','同一块画面，切换四个节点','真实场景为主体；感知层只提供局部导视与反馈。')+'<div class="ux-node-tabs" role="tablist" aria-label="社区节点">'+Object.entries(nodes).map(([key,n])=>'<button type="button" role="tab" data-node="'+key+'" aria-selected="'+(activeNode===key)+'">'+n.name+'</button>').join('')+'</div><div class="ux-scene-layout"><div class="ux-scene-image">'+image(node.img,node.name+'实景效果图')+'<div class="ux-scene-overlay"><span>01 / '+node.name+'</span><strong>'+node.activity+'</strong></div></div><div class="ux-scene-aside"><h3>'+node.name+'</h3><p>'+node.how+'</p><ul>'+node.features.map(f=>'<li>'+f+'</li>').join('')+'</ul></div></div></div></section><section class="ux-compare"><div class="container">'+sectionHead('03 / SAME PLACE, TWO VIEWS','日常视图 / 感知视图','拖动滑块，比较同一张场景图上的局部数字导视与活动反馈。')+'<div class="ux-compare-stage">'+image(node.img,node.name+'日常视图')+'<div class="ux-compare-layer" style="clip-path:inset(0 50% 0 0)">'+image(node.img,node.name+'感知视图')+'<span class="ux-digital-mark m1">↗ 活动节点</span><span class="ux-digital-mark m2">● 记录可用</span></div><div class="ux-compare-divider" style="left:50%"></div><span class="ux-compare-label left">日常视图</span><span class="ux-compare-label right">感知视图</span></div><input data-compare type="range" min="0" max="100" value="50" aria-label="调整日常视图与感知视图的比较比例"></div></section></div>';
  }
  function records(){
    try { const x=JSON.parse(localStorage.getItem('yuvion_garden_records')||'[]'); return Array.isArray(x)?x:[]; } catch { return []; }
  }
  function localDateKey(date=new Date()){
    const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0');
    return `${y}-${m}-${d}`;
  }
  function recordsForToday(all=records()){
    const today=localDateKey();
    return all.filter(r=>String(r.date||'').slice(0,10)===today);
  }
  function updateDailyGardenLimit(page,count){
    const safeCount=Math.min(5,Math.max(0,count));
    const counter=page?.querySelector('[data-garden-daily-counter]');
    if(counter) counter.textContent=safeCount===0?'今日还没有记录 · 0/5 次':`今日已提交 ${safeCount}/5 次 · 五次活动记录共同养成三朵簇状花`;
    const button=page?.querySelector('#ux-hero-activity-form button[type="submit"]');
    if(button){
      button.disabled=count>=5;
      button.textContent=count>=5?'今日已完成 5/5 ↗':'提交记录 让花园生长 ↗';
    }
    const label=page?.querySelector('[data-garden-growth-count]');
    if(label) label.textContent=`${safeCount} / 5`;
  }
  function renderGardenGrowth(page,animateId=null){
    const hero=page?.querySelector('.garden-hero');
    if(!hero) return;
    let stage=hero.querySelector('.ux-garden-growth');
    if(!stage){
      hero.insertAdjacentHTML('afterbegin','<div class="ux-garden-growth" aria-label="数字花园三朵花簇状生长区域"><div class="ux-garden-growth-blooms" data-garden-growth-blooms></div><div class="ux-garden-growth-label"><span>DAILY BLOOM / THREE FLOWERS</span><strong data-garden-growth-count>0 / 5</strong></div></div>');
      stage=hero.querySelector('.ux-garden-growth');
    }
    const all=records();
    const today=localDateKey();
    const todayCount=recordsForToday(all).length;
    const archived=all.filter(r=>String(r.date||'').slice(0,10)!==today).slice(0,27).reverse();
    const oldXs=Array.from({length:9},(_,i)=>5+i*11.25);
    const bloomMarkup=[];
    archived.forEach((record,i)=>{
      const id=String(record.id||`archive-${i}`);
      const bottom=(Math.floor(i/9)*8)+'%';
      bloomMarkup.push(`<div class="ux-garden-bloom is-archived" data-bloom-id="${safe(id)}" style="--bloom-x:${oldXs[i%9]}%;--bloom-width:12%;--bloom-bottom:${bottom};--bloom-order:1"><img src="./assets/IRIS-Growth-Mature.png" alt="" loading="eager"></div>`);
    });
    if(todayCount>0){
      const animate=Boolean(animateId)&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const bouquet=[
        {name:'left',x:36,width:'42%',height:'91%',bottom:'0%',order:5,delay:'.04s'},
        {name:'right',x:64,width:'42%',height:'91%',bottom:'0%',order:6,delay:'.20s'},
        {name:'center',x:50,width:'50%',height:'100%',bottom:'0%',order:9,delay:'.36s'}
      ];
      bouquet.forEach(flower=>{
        const id=animate?`today-${today}-${animateId}-${flower.name}`:`today-${today}-${flower.name}`;
        const source=animate?`./assets/IRIS-Growth-Fixed.gif?bloom=${encodeURIComponent(id)}`:'./assets/IRIS-Growth-Mature.png';
        bloomMarkup.push(`<div class="ux-garden-bloom is-current is-${flower.name} ${animate?'is-growing':''}" data-bloom-id="${safe(id)}" style="--bloom-x:${flower.x}%;--bloom-width:${flower.width};--bloom-height:${flower.height};--bloom-bottom:${flower.bottom};--bloom-order:${flower.order};--bloom-delay:${flower.delay}"><img src="${source}" alt="" loading="eager"></div>`);
        if(animate){
          window.setTimeout(()=>{
            const item=[...stage.querySelectorAll('[data-bloom-id]')].find(el=>el.dataset.bloomId===id);
            const img=item?.querySelector('img');
            if(img){img.src='./assets/IRIS-Growth-Mature.png';item.classList.remove('is-growing');}
          },28000);
        }
      });
    }
    const holder=stage.querySelector('[data-garden-growth-blooms]');
    if(holder) holder.innerHTML=bloomMarkup.join('');
    stage.setAttribute('aria-label',`今日已提交 ${Math.min(5,todayCount)} 次活动记录；三朵花以中间最大、两侧略小并相互遮挡的簇状方式生长`);
    updateDailyGardenLimit(page,todayCount);
  }
  function recordNode(activity){
    if(/有氧|花园/.test(activity)) return 'garden';
    if(/抗阻|楼栋/.test(activity)) return 'building';
    if(/滨水|放松|压力/.test(activity)) return 'waterfront';
    return 'base';
  }
  function displayFootprintRecords(){
    return records();
  }
  function filteredRecords(){
    const now=new Date(), start=new Date(now);
    start.setHours(0,0,0,0);
    if(period==='week') start.setDate(start.getDate()-6);
    if(period==='month') start.setDate(start.getDate()-29);
    return displayFootprintRecords().filter(r=>{const d=new Date(r.date);return !Number.isNaN(d.getTime())&&d>=start;});
  }
  function dashboardExtras(page){
    if(page.dataset.dashboardEnhanced) return;
    page.dataset.dashboardEnhanced='1';
    const heroCopy=page.querySelector('.garden-hero-copy');
    if(heroCopy){
      const p=heroCopy.querySelector('p');
      if(p) p.innerHTML='从日常行走到社区互动<br>让个人活动记录转化为持续生长的数字景观';
      const title=heroCopy.querySelector('h1');
      if(title) title.innerHTML='把每一次行动<br><span>种成一座花园</span>';
      const eyebrow=heroCopy.querySelector('.eyebrow');
      if(eyebrow) eyebrow.textContent='我的记录 / LET EVERY MOVEMENT BLOOM';
      const stats=heroCopy.querySelector('.garden-hero-stat');
      if(stats) stats.remove();
      heroCopy.insertAdjacentHTML('beforeend','<form id="ux-hero-activity-form" class="ux-hero-activity-form"><strong>记录今天的锻炼</strong><div><label>活动<select name="activity" required><option>日常步行</option><option>社区有氧活动</option><option>社区抗阻训练</option><option>滨水放松体验</option></select></label><label>时长（分钟）<input name="minutes" type="number" min="1" max="600" placeholder="例如 30" required></label><button type="submit">提交记录 让花园生长 ↗</button></div><small data-garden-daily-counter>今日已提交 0/5 次 · 五次活动记录共同养成三朵簇状花</small><p role="status" aria-live="polite"></p></form>');
    }
    const hero=page.querySelector('.garden-hero');
    if(hero){
      page.insertAdjacentHTML('afterbegin','<video class="ux-garden-page-video" autoplay muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"><source src="./assets/digital-garden.mp4" type="video/mp4"></video>');
      const backgroundVideo=page.querySelector('.ux-garden-page-video');
      backgroundVideo.play().catch(()=>{});
    }
    if(hero) renderGardenGrowth(page);
    if(heroCopy){
      const todayEntries=recordsForToday(displayFootprintRecords());
      heroCopy.insertAdjacentHTML('beforeend','<div class="ux-data-grid ux-hero-data-grid"><article><span>今日记录</span><strong>'+todayEntries.length+'</strong><p>仅统计本人手动提交的活动</p></article><article><span>今日累计时长</span><strong>'+durationTotal(todayEntries)+'<small> 分钟</small></strong><p>根据今日手动填写的时长汇总</p></article><article><span>步态 / 足底压力</span><strong>—</strong><p>设备接入后可显示个人历史趋势</p></article></div>');
    }
    const heroInner=page.querySelector('.garden-hero-inner');
    if(heroInner){
      const form=heroCopy?.querySelector('#ux-hero-activity-form');
      const cards=heroCopy?.querySelector('.ux-hero-data-grid');
      if(form && cards){
        const bottom=document.createElement('div');
        bottom.className='ux-hero-bottom';
        bottom.append(form,cards);
        heroInner.append(bottom);
      }
    }
    if(hero) hero.insertAdjacentHTML('afterend','<section class="ux-footprint"><div class="container">'+sectionHead('MY COMMUNITY FOOTPRINT','我的社区足迹','节点来源于本人手动记录，公共社区地图不会显示个人信息。')+'<div class="ux-footprint-tabs" role="group" aria-label="查看记录时间范围">'+[['today','今日'],['week','本周'],['month','本月']].map(([k,n])=>'<button type="button" data-period="'+k+'" aria-pressed="'+(k===period)+'">'+n+'</button>').join('')+'</div><div class="ux-footprint-layout"><div class="ux-footprint-map-wrap">'+footprintMap()+'</div><div class="ux-footprint-list">'+footprintList()+'</div></div><a class="ux-text-link" href="#community">在社区地图中查看 ↗</a><p class="ux-private-note">这里只显示本人主动提交的活动记录；今日暂无记录时，地图节点保持未点亮状态。公共社区地图不会显示个人信息；正式账户登录与设备数据同步尚未接入。</p></div></section>');
  }
  function durationTotal(data){
    return data.reduce((total,r)=>total+(Number(String(r.data||'').match(/(\d+)\s*分钟/)?.[1])||0),0);
  }
  function footprintMap(){
    const positions={base:{x:44.2,y:42.6},garden:{x:38.2,y:61.5},building:{x:50.3,y:28.8},waterfront:{x:77.2,y:53.8}};
    const data=filteredRecords();
    const counts=Object.fromEntries(Object.keys(positions).map(key=>[key,data.filter(r=>recordNode(r.activity)===key).length]));
    return '<div class="ux-footprint-map" role="group" aria-label="社区数字足迹地图"><img src="./assets/community-footprint-cyber-map.png" alt="愈见社区俯视数字地图，标示住宅组团、中央花园、滨水道路和健康节点" loading="lazy"><div class="ux-footprint-map-vignette" aria-hidden="true"></div><div class="ux-footprint-map-meta"><span><i></i> COMMUNITY NETWORK</span><span>'+(records().length?'LIVE':'NO RECORDS')+' / '+data.length+' RECORDS</span></div>'+Object.entries(positions).map(([key,pos])=>'<button type="button" data-foot-node="'+key+'" class="ux-footprint-node '+(counts[key]?'is-active':'')+' '+(selectedFootNode===key?'is-selected':'')+'" style="--node-x:'+pos.x+'%;--node-y:'+pos.y+'%" aria-label="'+nodes[key].name+'，'+counts[key]+' 条记录" aria-pressed="'+(selectedFootNode===key)+'"><i></i><span>'+nodes[key].name+(counts[key]?' · '+counts[key]:'')+'</span></button>').join('')+'<div class="ux-footprint-map-legend"><b>●</b> 已记录节点 <span>○</span> 可参与节点</div></div>';
  }
  function footprintList(){
    let data=filteredRecords();
    if(selectedFootNode!=='all') data=data.filter(r=>recordNode(r.activity)===selectedFootNode);
    const heading=selectedFootNode==='all'?(period==='today'?'今日活动记录':'全部活动记录'):nodes[selectedFootNode].name+' · 节点记录';
    const head='<div class="ux-footprint-list-head"><div><span>ACTIVITY LOG / '+(data.length?'PERSONAL LOG':'NO RECORDS')+'</span><strong>'+heading+'</strong></div><button type="button" data-foot-reset '+(selectedFootNode==='all'?'disabled':'')+'>全部记录</button></div>';
    if(!data.length){
      const emptyTitle=period==='today'&&selectedFootNode==='all'?'今日还没有记录':'这个时间范围还没有活动记录';
      return head+'<div class="ux-empty"><strong>'+emptyTitle+'</strong><p>完成一次步行或社区活动并提交后，记录会显示在这里，数字花园也将开始生长。</p></div>';
    }
    return head+data.map((r,i)=>'<article class="ux-footprint-record"><span>'+safe(r.date)+' <i>0'+String(i+1).padStart(1,'0')+'</i></span><strong>'+safe(nodes[recordNode(r.activity)].name)+'</strong><p>'+safe(r.activity)+' · '+safe(r.data||'手动记录')+'</p></article>').join('');
  }
  const services=[
    {num:'01',title:'尺码适配与社区试穿',copy:'查看尺码咨询入口，安排线下试穿意向。',action:'咨询试穿',type:'试穿 / 体验预约'},
    {num:'02',title:'设备连接与使用指导',copy:'了解初次绑定与日常使用步骤。',action:'查看使用流程',type:'设备使用咨询'},
    {num:'03',title:'社区健康活动预约',copy:'从花园、楼栋与滨水节点选择活动。',action:'查看活动节点',type:'社区活动预约'},
    {num:'04',title:'设备保养与售后维修',copy:'了解清洁、充电、维护与售后咨询。',action:'咨询维护',type:'售后与维护'}
  ];
  function healthPage(){
    return `<div class="ux-page ux-health hp-page" data-redesign-route="health">
      <section class="hp-hero" id="health-top"><div class="container hp-hero-inner"><div class="hp-hero-copy"><span class="hp-kicker">YUVION CARE / HEALTH SERVICES</span><h1>从看见变化<br><span>到获得回应</span></h1><p>让健康支持，融入生活的每一步</p><div class="hp-hero-links"><a href="#health" data-hp-scroll="health-consult">了解线上咨询 ↗</a><a href="#health" data-hp-scroll="health-guide">查看就医指引 ↗</a></div></div></div></section>
      <section class="hp-section hp-quick" id="health-quick"><div class="container"><div class="hp-section-head"><span>01 / 服务总览</span><h2>今天，有什么可以帮你</h2><p>从最需要的一件事开始，快速进入对应服务</p></div><div class="hp-quick-grid"><a href="#health" data-hp-scroll="health-consult"><b>01</b><span class="hp-icon" aria-hidden="true">✳</span><h3>线上咨询</h3><p>了解足部健康、运动与日常管理问题</p><strong>查看咨询服务 ↗</strong></a><a href="#health" data-hp-scroll="health-guide"><b>02</b><span class="hp-icon" aria-hidden="true">＋</span><h3>就医指引</h3><p>了解值得关注的变化与后续就医步骤</p><strong>查看就医指引 ↗</strong></a><a href="#health" data-hp-scroll="health-foot"><b>03</b><span class="hp-icon" aria-hidden="true">◎</span><h3>足部关怀</h3><p>记录日常足部自查并获取专业检查提示</p><strong>开始足部自查 ↗</strong></a><a href="#health" data-hp-scroll="health-community"><b>04</b><span class="hp-icon" aria-hidden="true">⌂</span><h3>社区预约</h3><p>选择基站体验、健康活动或线下服务</p><strong>查看社区服务 ↗</strong></a></div></div></section>
      <section class="hp-section hp-consult" id="health-consult"><div class="container"><div class="hp-section-head"><span>02 / 核心服务</span><h2>线上健康咨询</h2><p>按问题选择合适的支持方式，让下一步更清楚</p></div><div class="hp-consult-layout"><div class="hp-consult-select"><h3>选择想了解的问题</h3><div class="hp-topic-tabs" role="group" aria-label="咨询主题"><button type="button" data-hp-topic="foot" aria-pressed="true">足部健康</button><button type="button" data-hp-topic="glucose" aria-pressed="false">血糖管理</button><button type="button" data-hp-topic="movement" aria-pressed="false">运动指导</button><button type="button" data-hp-topic="insole" aria-pressed="false">鞋垫使用</button></div><div class="hp-topic-panel"><span>当前主题</span><h4 id="hp-topic-title">足部健康咨询</h4><p id="hp-topic-copy">足部日常自查、鞋袜适配与需要进一步检查的变化</p></div><form id="hp-consult-form"><label for="hp-question">想咨询的普通问题 <small>可选</small></label><textarea id="hp-question" name="question" maxlength="300" placeholder="例如：日常如何检查双脚？请不要填写病历、身份信息或联系方式"></textarea><button type="submit">保存咨询草稿 ↗</button><p class="hp-form-status" role="status" aria-live="polite"></p></form></div></div></div></section>
      <section class="hp-section hp-guide" id="health-guide"><div class="container"><div class="hp-section-head"><span>03 / 重点功能</span><h2>就医提醒与指引</h2><p>当身体出现值得关注的变化，帮助你找到专业服务入口</p></div><div class="hp-guide-grid"><article class="hp-guide-alert"><span>请及时联系医生</span><h3>这些变化值得关注</h3><ul><li>足部出现破损、水疱、伤口或持续红肿</li><li>出现新的麻木、刺痛、灼热或感觉变化</li><li>足部颜色、温度或形状有明显变化</li></ul><p>如症状突然加重或情况紧急，请使用当地急诊服务。本站不能判断病情或代替医生诊断。</p></article><div class="hp-guide-steps"><article><b>01</b><div><h3>记录观察</h3><p>记下变化出现的时间与部位，方便就医时说明</p></div></article><article><b>02</b><div><h3>选择科室</h3><p>可先联系全科、内分泌科或足部相关专科，由医疗人员判断下一步</p></div></article><article><b>03</b><div><h3>预约与转诊</h3><p>通过医院或正规互联网医院的官方渠道预约，转诊由接诊机构安排</p></div></article><a href="#health" data-hp-scroll="health-community">查看社区线下服务 ↗</a></div></div></div></section>
      <section class="hp-section hp-foot" id="health-foot"><div class="container"><div class="hp-section-head"><span>04 / 特色功能</span><h2>糖尿病足部关怀</h2><p>用简单的每日观察留意足部变化，必要时请专业人员检查</p></div><div class="hp-foot-layout"><div class="hp-foot-check"><h3>今天的足部自查</h3><p>观察双脚、脚趾间和足底；看不到足底时可借助镜子或请人协助</p><form id="hp-foot-form"><label><input type="checkbox" name="skin">皮肤是否有伤口、水疱、裂口或红点</label><label><input type="checkbox" name="change">是否有肿胀、颜色或温度变化</label><label><input type="checkbox" name="feeling">是否有新的麻木、刺痛或疼痛</label><label><input type="checkbox" name="shoe">鞋内有无异物，鞋袜是否合脚</label><button type="submit">保存今日自查 ↗</button><p class="hp-form-status" role="status" aria-live="polite"></p></form><small>勾选表示你已检查该项，并不表示没有异常。发现异常时请及时联系医生。</small></div><div class="hp-foot-side"><article><span>鞋垫与活动记录</span><h3>把日常变化留在记录里</h3><p>可查看个人手动活动记录。鞋垫设备数据接入后，再展示对应的长期变化。</p><a href="#dashboard">查看我的记录 ↗</a></article><article><span>专业检查提示</span><h3>定期接受足部检查</h3><p>糖尿病患者宜在常规就诊时请医生查看足部，并遵照医生建议安排全面检查。</p><a href="https://www.cdc.gov/diabetes/diabetes-complications/diabetes-and-your-feet.html" target="_blank" rel="noopener noreferrer">查看 CDC 足部护理资料 ↗</a></article></div></div></div></section>
      <section class="hp-section hp-community" id="health-community"><div class="container"><div class="hp-section-head"><span>05 / 社区连接</span><h2>社区健康服务</h2><p>把线上了解延伸到附近的体验与活动</p></div><div class="hp-community-grid"><article><b>01 / BASE</b><h3>预约综合基站</h3><p>了解设备体验、产品试穿与健康服务接入方式</p><button type="button" data-hp-book="综合基站体验">加入预约草稿 ↗</button></article><article><b>02 / ACTIVITY</b><h3>参加健康活动</h3><p>探索花园有氧、楼栋训练与滨水舒缓活动</p><a href="#community">查看社区活动 ↗</a></article><article><b>03 / OFFLINE</b><h3>线下服务</h3><p>记录对足部检查、运动指导或设备服务的意向</p><button type="button" data-hp-book="线下健康服务">加入预约草稿 ↗</button></article></div><p class="hp-community-note">预约按钮仅生成当前浏览器中的意向记录，尚未连接服务点或确认时段。</p></div></section>
      <section class="hp-section hp-archive" id="health-archive"><div class="container"><div class="hp-section-head"><span>06 / 长期支持</span><h2>我的健康服务档案</h2><p>集中查看在此浏览器保存的咨询、自查与预约意向</p></div><div class="hp-archive-summary"><div><strong id="hp-count-consult">0</strong><span>咨询草稿</span></div><div><strong id="hp-count-book">0</strong><span>预约意向</span></div><div><strong id="hp-count-foot">0</strong><span>足部自查</span></div><div><strong id="hp-count-follow">0</strong><span>随访 / 设备服务</span></div></div><div class="hp-archive-list" id="hp-archive-list" aria-live="polite"></div><p class="hp-archive-note">档案仅保存在当前浏览器，不会发送给医生或社区服务点；正式账户、随访及设备同步尚未接入。</p></div></section>
    </div>`;
  }  const hpTopics={
    foot:{title:'足部健康咨询',copy:'足部日常自查、鞋袜适配与需要进一步检查的变化'},
    glucose:{title:'血糖管理咨询',copy:'了解日常管理问题，具体治疗方案请咨询医生'},
    movement:{title:'运动指导咨询',copy:'了解适合自己的活动方式，特殊情况请先咨询专业人员'},
    insole:{title:'鞋垫使用咨询',copy:'了解鞋垫适配、穿着体验与日常维护'}
  };
  let hpTopic='foot';
  function hpRecords(){
    try{
      const data=JSON.parse(localStorage.getItem('yuvion_health_records')||'[]');
      return Array.isArray(data)?data:[];
    }catch{return [];}
  }
  function saveHpRecord(type,title,detail){
    const data=hpRecords();
    data.unshift({type,title,detail,date:new Date().toLocaleDateString('zh-CN')});
    localStorage.setItem('yuvion_health_records',JSON.stringify(data.slice(0,30)));
    renderHealthArchive();
  }
  function renderHealthArchive(){
    const list=main.querySelector('#hp-archive-list');
    if(!list) return;
    const data=hpRecords();
    const counts={consult:0,book:0,foot:0,follow:0};
    data.forEach(item=>{if(Object.prototype.hasOwnProperty.call(counts,item.type)) counts[item.type]++;});
    Object.entries(counts).forEach(([key,n])=>{
      const el=main.querySelector('#hp-count-'+key);
      if(el) el.textContent=String(n);
    });
    list.innerHTML=data.length?data.map(item=>'<article><span>'+safe(item.date)+' / '+safe(item.type==='consult'?'咨询草稿':item.type==='book'?'预约意向':item.type==='foot'?'足部自查':'服务记录')+'</span><h3>'+safe(item.title)+'</h3><p>'+safe(item.detail)+'</p></article>').join(''):'<p class="hp-archive-empty">这里还没有记录。保存一条咨询草稿、足部自查或社区预约意向后，会显示在这里。</p>';
  }  function coopPage(){
    return `<div class="ux-page ux-coop hp-coop-page" data-redesign-route="solution"><section class="coop-hero"><div class="container coop-hero-inner"><div><span class="ux-eyebrow">BUILT FOR CONNECTED COMMUNITIES</span><h1>让健康服务<br><span>进入每一个社区</span></h1><p>从设备进入、空间共建到系统协同，建立可持续运营的社区健康网络。</p><button type="button" data-open-coop>开启社区合作 ↗</button></div></div></section><section class="coop-section coop-analytics"><div class="container"><div class="coop-section-lead"><span>COMMUNITY / LIVE SIGNAL</span><h2>社区健康运营中心</h2><p>参与、设备与活动的变化，正在形成一张持续生长的社区图谱。</p></div><div class="coop-analytics-card"><div class="coop-metric-row"><div><b data-coop-value="participants">128</b><span>参与居民</span></div><div><b data-coop-value="activity">86%</b><span>设备活跃率</span></div><div><b data-coop-value="events">12</b><span>健康活动</span></div><div class="coop-live-state"><i></i><span data-coop-chart-status>实时分析中</span></div></div><div class="coop-chart-wrap"><svg class="coop-chart" viewBox="0 0 900 260" aria-label="社区活动参与趋势动态分析图"><defs><linearGradient id="coop-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4e5d3" stop-opacity=".24"/><stop offset="1" stop-color="#b4e5d3" stop-opacity="0"/></linearGradient></defs><path class="coop-chart-area" d="M0 218 L100 178 L200 195 L300 118 L400 150 L500 88 L600 112 L700 57 L800 69 L900 28 L900 240 L0 240 Z"></path><path class="coop-chart-line" d="M0 218 L100 178 L200 195 L300 118 L400 150 L500 88 L600 112 L700 57 L800 69 L900 28"></path><circle class="coop-chart-pulse" r="6" cx="900" cy="28"></circle></svg></div><div class="coop-chart-foot"><span>居民参与趋势</span><span>滚动分析 · 每秒更新</span></div></div></div></section><section class="coop-section coop-modules"><div class="container"><div class="coop-module-grid"><article class="coop-module-card"><div class="coop-module-scene coop-scene-device" aria-hidden="true"><span>YUVION / INSOLE</span><img src="./assets/coop-device-access.jpg" alt="" loading="lazy"></div><div class="coop-module-copy"><span class="coop-module-number">01 / DEVICE ACCESS</span><h2>设备入驻</h2><p>从智能鞋垫与共享设备开始，让健康支持自然融入社区日常。</p><ul><li>设备集体采购</li><li>居民使用培训</li></ul></div></article><article class="coop-module-card"><div class="coop-module-scene coop-scene-space" aria-hidden="true"><span>COMMUNITY / SPACE</span><img src="./assets/coop-space-cocreation.jpg" alt="" loading="lazy"></div><div class="coop-module-copy"><span class="coop-module-number">02 / SPACE CO-CREATION</span><h2>空间共建</h2><p>把健康基站、智能步道与活动节点连接成可体验的服务空间。</p><ul><li>健康服务节点</li><li>活动与空间交互</li></ul></div></article><article class="coop-module-card"><div class="coop-module-scene coop-scene-system" aria-hidden="true"><span>CONNECTED / SYSTEM</span><img src="./assets/coop-system-synergy.jpg" alt="" loading="lazy"></div><div class="coop-module-copy"><span class="coop-module-number">03 / SYSTEM SYNERGY</span><h2>系统共生</h2><p>协同设备、数字花园、健康管理与医疗资源，支持长期运营。</p><ul><li>社区运营平台</li><li>医疗资源协同</li></ul></div></article></div></div></section><section class="coop-section coop-ecosystem"><div class="container"><div class="coop-section-lead"><span>ONE NETWORK / SHARED CARE</span><h2>让社区资源彼此连接</h2><p>每个角色各有位置，也能通过日常服务形成稳定协作。</p></div><div class="coop-eco-visual" role="img" aria-label="社区健康合作网络：社区管理方、社区居民、医疗机构与资源伙伴围绕愈见协同"><svg class="coop-eco-lines" viewBox="0 0 960 460" aria-hidden="true"><path class="eco-orbit" d="M480 72 C700 72 816 156 816 230 C816 304 700 388 480 388 C260 388 144 304 144 230 C144 156 260 72 480 72 Z"></path><path class="eco-link" d="M480 230 L480 72 M480 230 L144 230 M480 230 L816 230 M480 230 L480 388"></path><circle class="eco-link-dot" cx="480" cy="72" r="5"></circle><circle class="eco-link-dot" cx="144" cy="230" r="5"></circle><circle class="eco-link-dot" cx="816" cy="230" r="5"></circle><circle class="eco-link-dot" cx="480" cy="388" r="5"></circle></svg><div class="coop-eco-node eco-north"><span>PLACE & CARE</span><h3>社区管理方</h3><p>场地 · 组织 · 维护</p></div><div class="coop-eco-node eco-west"><span>PEOPLE</span><h3>社区居民</h3><p>参与 · 使用 · 反馈</p></div><div class="coop-eco-node eco-east"><span>HEALTH</span><h3>医疗机构</h3><p>咨询 · 指导 · 转介</p></div><div class="coop-eco-node eco-south"><span>PARTNERS</span><h3>资源伙伴</h3><p>资金 · 技术 · 设备</p></div><div class="coop-eco-center"><b>愈见</b><span>YUVION</span><small>社区健康网络</small></div></div></div></section><section class="coop-section coop-management"><div class="container"><div class="coop-management-intro"><span>COMMUNITY OPERATIONS / 06 CAPABILITIES</span><h2>把协作落实到每天</h2><p>从居民参与到运营反馈，社区服务的每一步都清晰可见。</p></div><div class="coop-management-grid"><article><span>01 / PEOPLE</span><h3>居民参与管理</h3><p>查看设备使用、活动参与与服务覆盖</p><b>参与趋势持续更新</b></article><article><span>02 / PLACE</span><h3>空间运行管理</h3><p>跟踪健康节点活跃度与设施状态</p><b>节点状态一目了然</b></article><article><span>03 / DEVICE</span><h3>智能设备管理</h3><p>管理鞋垫绑定、充电基站与维护</p><b>设备服务协同处理</b></article><article><span>04 / CARE</span><h3>健康服务协同</h3><p>衔接活动安排、咨询预约与服务转介</p><b>服务流程持续跟进</b></article><article><span>05 / GARDEN</span><h3>社区数字花园</h3><p>记录居民共同参与和社区成长变化</p><b>让行动留下回响</b></article><article><span>06 / INSIGHT</span><h3>社区运营报告</h3><p>汇总参与趋势、设备运行与服务成效</p><b>用变化支持下一步</b></article></div></div></section><section class="coop-section coop-cta" id="coop-inquiry"><div class="container"><div class="coop-cta-intro"><span>START A CONVERSATION</span><h2>开启社区合作</h2><p>告诉我们社区的现状与期待，一起规划适合当地的健康服务。</p></div><form id="ux-coop-form"><label>机构 / 社区名称<input name="name" required placeholder="请输入社区或机构名称"></label><label>机构类型<select name="type" required><option value="">请选择</option><option>住宅社区</option><option>养老社区</option><option>公共服务空间</option><option>医疗机构</option></select></label><label>社区所在地区<input name="region" required placeholder="省份 / 城市 / 区域"></label><label>预计服务规模<select name="scale" required><option value="">请选择</option><option>100 人以内</option><option>100 - 500 人</option><option>500 人以上</option></select></label><label class="wide">联系方式<input name="contact" required placeholder="联系人 / 电话 / 邮箱"></label><label class="wide">社区现状与合作需求<textarea name="message" placeholder="请简要描述现有社区条件及希望改善的问题"></textarea></label><button type="submit">保存社区合作草稿 ↗</button><p id="ux-coop-result" role="status"></p></form></div></section></div>`;
  }  let coopChartTimer=null;
  function initCoopChart(){
    if(coopChartTimer) clearInterval(coopChartTimer);
    let tick=0, participants=128, activity=86, events=12;
    const trend=[205,200,194,188,196,183,179,186,181,193];
    const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
    const line=main.querySelector('.coop-chart-line');
    const area=main.querySelector('.coop-chart-area');
    const pulse=main.querySelector('.coop-chart-pulse');
    const renderTrend=()=>{
      const points=trend.map((y,i)=>({x:i*100,y}));
      let lineD=`M${points[0].x} ${points[0].y.toFixed(1)}`;
      for(let i=0;i<points.length-1;i++){
        const p0=points[Math.max(0,i-1)],p1=points[i],p2=points[i+1],p3=points[Math.min(points.length-1,i+2)];
        const c1x=p1.x+(p2.x-p0.x)/6,c1y=p1.y+(p2.y-p0.y)/6;
        const c2x=p2.x-(p3.x-p1.x)/6,c2y=p2.y-(p3.y-p1.y)/6;
        lineD+=` C${c1x.toFixed(1)} ${c1y.toFixed(1)},${c2x.toFixed(1)} ${c2y.toFixed(1)},${p2.x} ${p2.y.toFixed(1)}`;
      }
      if(line) line.setAttribute('d',lineD);
      if(area) area.setAttribute('d',lineD+' L900 240 L0 240 Z');
      if(pulse){pulse.setAttribute('cx','900');pulse.setAttribute('cy',trend[trend.length-1].toFixed(1));}
    };
    const update=()=>{
      tick++;
      participants=clamp(participants+(Math.random()<.62?1:-1)+(Math.random()<.08?2:0),116,180);
      activity=clamp(activity+(Math.random()<.56?1:-1)+(Math.random()<.1?(Math.random()<.5?-1:1):0),80,98);
      if(tick%3===0) events=clamp(events+(Math.random()<.59?1:-1),9,25);
      const values=[['[data-coop-value=participants]',participants,''],['[data-coop-value=activity]',activity,'%'],['[data-coop-value=events]',events,'']];
      values.forEach(([selector,value,suffix])=>{const el=main.querySelector(selector);if(el)el.textContent=String(value)+suffix;});
      const normalized=((participants-116)/64)*.34+((activity-80)/18)*.42+((events-9)/16)*.24;
      const wave=Math.sin(tick*.42)*30+Math.sin(tick*.91)*13;
      const nextY=clamp(205-normalized*80-Math.min(tick*.24,65)+wave+(Math.random()-.5)*3,32,222);
      trend.shift();trend.push(nextY);renderTrend();
      const status=main.querySelector('[data-coop-chart-status]');
      if(status)status.textContent='实时分析中 · '+String(tick).padStart(2,'0')+' s';
    };
    renderTrend();update();coopChartTimer=setInterval(update,1000);
  }  function route(){
    const hash=decodeURIComponent(location.hash.slice(1));
    if(hash.startsWith('health-')) return 'health';
    if(hash.startsWith('product-detail/')) return 'detail';
    return hash||'home';
  }
  function render(){
    const r=route();
    const existing=main.firstElementChild;
    if(r!=='product')stopHolidayAudio();
    if(r==='product'){
      if(existing?.dataset.redesignRoute==='product') return;
      main.innerHTML=shopPage();
      initHolidayAudio();
    } else if(r==='detail'){
      const index=clamp(Number(location.hash.split('/')[1])||0,0,products.length-1);
      if(existing?.dataset.redesignRoute==='detail' && Number(existing.dataset.detailIndex)===index) return;
      selectedView='top';
      selectedMaterial=materials[0];
      selectedSize=null;
      main.innerHTML=detailPage(index);
      document.title=products[index].name+' · 愈见 YUVION';
    } else if(r==='community'){
      if(existing?.dataset.redesignRoute==='community') return;
      main.innerHTML=communityPage();
    } else if(r==='health'){
      if(existing?.dataset.redesignRoute==='health') return;
      main.innerHTML=healthPage();
      renderHealthArchive();
    } else if(r==='solution'){
      if(existing?.dataset.redesignRoute==='solution') return;
      main.innerHTML=coopPage();
      initCoopChart();
    } else if(r==='dashboard'){
      const page=main.querySelector('.garden-page');
      if(page) dashboardExtras(page);
    } else if(r==='contact'){
      const form=main.querySelector('#contact-form');
      if(form && !form.dataset.uxPrefilled){
        let message='';
        const shop=localStorage.getItem('yuvion_shop_intent');
        const service=localStorage.getItem('yuvion_service_intent');
        if(shop){
          try{
            const item=JSON.parse(shop);
            const isAccessory=accessories.some(product=>product.name===item.product);
            message='想咨询 '+item.product+(item.size?'（'+item.material+' · '+item.size+'码）':'')+'，数量 '+item.quantity+'；'+(isAccessory?'请介绍使用方式与购买安排。':'请介绍购买 / 试穿方式。');
            form.elements.type.value='产品购买咨询';
          }catch{}
          localStorage.removeItem('yuvion_shop_intent');
        }else if(service){
          message='想咨询：'+service+'。请提供可用的服务方式与时间。';
          form.elements.type.value=service.includes('试穿')?'试穿 / 体验预约':'产品购买咨询';
          localStorage.removeItem('yuvion_service_intent');
        }
        if(message){
          form.elements.message.value=message;
          form.dataset.uxPrefilled='1';
        }
      }
    }
  }
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  let scheduled=false;
  function schedule(){
    if(scheduled) return;
    scheduled=true;
    queueMicrotask(()=>{scheduled=false;render();});
  }
  new MutationObserver(schedule).observe(main,{childList:true});
  window.addEventListener('hashchange',()=>setTimeout(render,0));
  document.addEventListener('DOMContentLoaded',()=>setTimeout(render,0));
  setTimeout(render,0);
  document.addEventListener('click',event=>{
    const scrollLink=event.target.closest('a[data-hp-scroll]');
    if(scrollLink){event.preventDefault();document.getElementById(scrollLink.dataset.hpScroll)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
    const button=event.target.closest('button');
    if(!button) return;
    if(button.matches('[data-hp-topic]')){
      hpTopic=button.dataset.hpTopic;
      main.querySelectorAll('[data-hp-topic]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      const topic=hpTopics[hpTopic];
      const title=main.querySelector('#hp-topic-title');
      const copy=main.querySelector('#hp-topic-copy');
      if(title) title.textContent=topic.title;
      if(copy) copy.textContent=topic.copy;
      return;
    }
    if(button.matches('[data-hp-book]')){
      saveHpRecord('book',button.dataset.hpBook,'仅保存本地预约意向，尚未确认服务点或时段');
      button.textContent='已加入本地档案 ✓';
      return;
    }
    if(button.matches('[data-shop-scroll]')){ document.getElementById('shop-catalog')?.scrollIntoView({behavior:'smooth'}); } else if(button.matches('[data-category]')){
      category=button.dataset.category;
      main.innerHTML=shopPage();
      initHolidayAudio(button.dataset.category==='holiday');
      document.getElementById('shop-catalog')?.scrollIntoView({behavior:'smooth'});
    } else if(button.matches('[data-view]')){
      selectedView=button.dataset.view;
      const index=clamp(Number(location.hash.split('/')[1])||0,0,products.length-1);
      main.innerHTML=detailPage(index);
    } else if(button.matches('[data-material]')){
      selectedMaterial=button.dataset.material;
      main.querySelectorAll('[data-material]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      const input=document.getElementById('ux-material');
      if(input) input.value=selectedMaterial;
    } else if(button.matches('[data-size]')){
      selectedSize=Number(button.dataset.size);
      main.querySelectorAll('[data-size]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      const input=document.getElementById('ux-size');
      if(input) input.value=String(selectedSize);
      const message=main.querySelector('.ux-selection-message');
      if(message) message.textContent='';
    } else if(button.matches('[data-node],[data-route-node]')){
      activeNode=button.dataset.node||button.dataset.routeNode;
      main.innerHTML=communityPage();
      document.getElementById('community-scene')?.scrollIntoView({behavior:'smooth'});
    } else if(button.matches('[data-jump-scene]')){
      document.getElementById('community-scene')?.scrollIntoView({behavior:'smooth'});
    } else if(button.matches('[data-period]')){
      period=button.dataset.period;
      selectedFootNode='all';
      main.querySelectorAll('[data-period]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.period===period)));
      const list=main.querySelector('.ux-footprint-list');
      if(list) list.innerHTML=footprintList();
      const mapWrap=main.querySelector('.ux-footprint-map-wrap');
      if(mapWrap) mapWrap.innerHTML=footprintMap();
    } else if(button.matches('[data-foot-node]')){
      selectedFootNode=button.dataset.footNode;
      const list=main.querySelector('.ux-footprint-list');
      if(list) list.innerHTML=footprintList();
      const mapWrap=main.querySelector('.ux-footprint-map-wrap');
      if(mapWrap) mapWrap.innerHTML=footprintMap();
    } else if(button.matches('[data-foot-reset]')){
      selectedFootNode='all';
      const list=main.querySelector('.ux-footprint-list');
      if(list) list.innerHTML=footprintList();
      const mapWrap=main.querySelector('.ux-footprint-map-wrap');
      if(mapWrap) mapWrap.innerHTML=footprintMap();
    } else if(button.matches('[data-stage]')){
      main.querySelectorAll('[data-stage]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      window.dispatchEvent(new CustomEvent('yuvion:garden-stage',{detail:{stage:Number(button.dataset.stage)}}));
    } else if(button.matches('[data-garden-pause]')){
      const paused=button.getAttribute('aria-pressed')!=='true';
      button.setAttribute('aria-pressed',String(paused));
      button.textContent=paused?'继续动画':'暂停动画';
      window.dispatchEvent(new CustomEvent('yuvion:garden-pause',{detail:{paused}}));
    } else if(button.matches('[data-service]')){
      if(button.dataset.service==='社区活动预约'){location.hash='#community';return;}
      localStorage.setItem('yuvion_service_intent',button.dataset.service);
      location.hash='#contact';
    } else if(button.matches('[data-open-coop]')){
      document.getElementById('coop-inquiry')?.scrollIntoView({behavior:'smooth'});
    }
  },true);
  document.addEventListener('input',event=>{
    if(!event.target.matches('[data-compare]')) return;
    const value=Number(event.target.value);
    const layer=main.querySelector('.ux-compare-layer'), divider=main.querySelector('.ux-compare-divider');
    if(layer) layer.style.clipPath='inset(0 '+(100-value)+'% 0 0)';
    if(divider) divider.style.left=value+'%';
  });
  document.addEventListener('submit',event=>{
    if(event.target.id==='hp-consult-form'){
      event.preventDefault();
      const question=event.target.elements.question.value.trim();
      saveHpRecord('consult',hpTopics[hpTopic].title,question||'未填写问题，仅保存咨询主题');
      event.target.querySelector('[role="status"]').textContent='咨询草稿已保存到本地档案，尚未发送给服务人员';
      event.target.reset();
    }else if(event.target.id==='hp-foot-form'){
      event.preventDefault();
      const checked=[...event.target.querySelectorAll('input[type="checkbox"]:checked')].map(el=>el.parentElement.textContent.trim());
      if(!checked.length){
        event.target.querySelector('[role="status"]').textContent='请先勾选至少一项已完成的检查';
        return;
      }
      saveHpRecord('foot','今日足部自查',checked.join('；'));
      event.target.querySelector('[role="status"]').textContent='今日自查已保存。若发现异常，请及时联系医生';
      event.target.reset();
    }
  },true);
  document.addEventListener('submit',event=>{
    if(event.target.id!=='ux-hero-activity-form') return;
    event.preventDefault();
    const form=event.target;
    const minutes=Number(form.elements.minutes.value);
    if(!Number.isInteger(minutes)||minutes<1||minutes>600){
      form.querySelector('[role="status"]').textContent='请输入 1 到 600 分钟的锻炼时长。';
      return;
    }
    const activity=form.elements.activity.value;
    if(!['日常步行','社区有氧活动','社区抗阻训练','滨水放松体验'].includes(activity)) return;
    const all=records();
    const today=localDateKey();
    const todayCount=all.filter(r=>String(r.date||'').slice(0,10)===today).length;
    const page=main.querySelector('.garden-page');
    if(todayCount>=5){
      updateDailyGardenLimit(page,todayCount);
      form.querySelector('[role="status"]').textContent='今天的五次活动记录已完成，明天再来继续养成数字花园。';
      return;
    }
    const recordId='bloom-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
    const record={id:recordId,bloomAt:Date.now(),date:today,activity,data:minutes+' 分钟',note:''};
    all.unshift(record);
    if(all.length>30)all.length=30;
    localStorage.setItem('yuvion_garden_records',JSON.stringify(all));
    window.dispatchEvent(new CustomEvent('yuvion:record-saved',{detail:{count:all.length,todayCount:todayCount+1,activity,recordId}}));
    const todayEntries=recordsForToday(all);
    const dataCards=page.querySelectorAll('.ux-hero-data-grid article>strong');
    if(dataCards[0])dataCards[0].textContent=String(todayEntries.length);
    if(dataCards[1])dataCards[1].innerHTML=durationTotal(todayEntries)+'<small> 分钟</small>';
    renderGardenGrowth(page,recordId);
    form.reset();
    form.querySelector('[role="status"]').textContent='已记录 '+minutes+' 分钟锻炼，三朵花正在页面中央簇状生长。今日 '+(todayCount+1)+'/5 次。';
  },true);
 document.addEventListener('submit',event=>{
    if(event.target.id!=='ux-coop-form') return;
    event.preventDefault();
    const draft=Object.fromEntries(new FormData(event.target).entries());
    localStorage.setItem('yuvion_coop_draft',JSON.stringify(draft));
    const status=document.getElementById('ux-coop-result');
    if(status) status.textContent='已保存到当前浏览器，尚未发送。';
  },true);
})();
