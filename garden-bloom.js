(() => {
  'use strict';
  const main = document.getElementById('main');
  if (!main) return;
  const gif = './assets/IRIS-Growth-Fixed.gif';
  const still = './assets/iris-bloom-still.png';
  const duration = 28000;
  let finishTimer = 0;

  function countRecords() {
    try {
      const value = JSON.parse(localStorage.getItem('yuvion_garden_records') || '[]');
      return Array.isArray(value) ? value.length : 0;
    } catch { return 0; }
  }

  function mount() {
    const page = main.querySelector('.garden-page');
    const hero = page?.querySelector('.garden-hero');
    if (!hero || hero.querySelector('.gb-stage')) return;
    const count = countRecords();
    hero.insertAdjacentHTML('beforeend', `<div class="gb-stage" aria-live="polite" aria-label="数字花园生长画面">
      <div class="gb-frame"><div class="gb-orbit" aria-hidden="true"></div><img class="gb-flower" src="${count ? still : ''}" alt="${count ? '已盛开的数字花园' : ''}" ${count ? '' : 'hidden'}></div>
      <div class="gb-caption"><span>IRIS / DIGITAL GARDEN</span><strong class="gb-title">${count ? '每一条记录，都让花园继续生长' : '记录一次行动，见证花朵生长'}</strong><small class="gb-count">已记录 ${count} 次 · ${count ? '下次提交再播放生长' : '等待第一条手动记录'}</small></div>
    </div>`);
  }

  function bloom(count) {
    mount();
    const stage = main.querySelector('.garden-page .gb-stage');
    if (!stage) return;
    const frame = stage.querySelector('.gb-frame');
    const old = frame.querySelector('.gb-flower');
    if (old) old.remove();
    const image = document.createElement('img');
    image.className = 'gb-flower';
    image.alt = '一次活动记录触发数字花园的花朵生长动画';
    image.src = `${gif}?bloom=${Date.now()}`;
    frame.append(image);
    stage.classList.remove('is-blooming');
    void stage.offsetWidth;
    stage.classList.add('is-blooming');
    stage.querySelector('.gb-title').textContent = '这一条记录，正在花园里绽放';
    stage.querySelector('.gb-count').textContent = `已记录 ${count} 次 · 本次生长进行中`;
    clearTimeout(finishTimer);
    finishTimer = setTimeout(() => {
      if (!image.isConnected) return;
      image.src = still;
      image.alt = '已盛开的数字花园';
      stage.classList.remove('is-blooming');
      stage.querySelector('.gb-title').textContent = '每一条记录，都让花园继续生长';
      stage.querySelector('.gb-count').textContent = `已记录 ${count} 次 · 下次提交再播放生长`;
    }, duration);
  }

  new MutationObserver(mount).observe(main, {childList:true});
  window.addEventListener('hashchange', () => setTimeout(mount, 0));
  window.addEventListener('yuvion:record-saved', event => bloom(event.detail.count));
  document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 0));
  setTimeout(mount, 0);
})();
