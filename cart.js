(() => {
  'use strict';
  const main = document.getElementById('main');
  const cartHost = document.createElement('div');
  cartHost.id = 'yuvion-cart-host';
  document.body.appendChild(cartHost);
  if (!main) return;
  const key = 'yuvion_shop_cart';
  const catalogPrice = 19.9;
  const maxStock = 99;
  const names = ['云感 · 舒缓','脉动 · 探索','澜动 · 活力','幻彩 · 共生'];
  const holidayNames = ['赤绒圣诞','暖白松树','冰蓝雪花'];
  const materials = ['亲肤织物','透气网面','柔软绒面'];
  const products = new Map([
    ...names.map((name, index) => [name, {image:['insole-lilac.jpg','insole-graphite.jpg','insole-ocean.jpg','insole-spectrum.jpg'][index],price:catalogPrice}]),
    ...[['鞋垫加热器','accessory-insole-heater.png'],['鞋垫充电桩','accessory-charging-dock.png'],['足压校准板','accessory-pressure-calibration-board.png'],['智能训练踏板','accessory-training-step.png'],['足底按摩球','accessory-massage-ball.png']].map(([name,image]) => [name,{image,price:null}]),
    ...[['赤绒圣诞','christmas-crimson-knit.png'],['暖白松树','christmas-ivory-tree.png'],['冰蓝雪花','christmas-snow-blue.png']].map(([name,image]) => [name,{image,price:null}])
  ]);
  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  let open = false;
  function read() {
    try {
      const cart = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(cart) ? cart.filter(item => item && products.has(item.product)).map(item => ({
        product:item.product,quantity:Math.min(maxStock,Math.max(1,Math.trunc(Number(item.quantity))||1)),
        size:Number(item.size)>=35&&Number(item.size)<=47?Number(item.size):null,material:typeof item.material==='string'?item.material:''
      })) : [];
    } catch { return []; }
  }
  function save(cart) {
    localStorage.setItem(key,JSON.stringify(cart));
    render();
  }
  function add(product, quantity=1, size=null, material='') {
    if (!products.has(product)) return;
    quantity=Math.min(maxStock,Math.max(1,Math.trunc(Number(quantity))||1));
    const cart=read();
    const found=cart.find(item=>item.product===product&&item.size===size&&item.material===material);
    if(found) found.quantity=Math.min(maxStock,found.quantity+quantity);
    else cart.push({product,quantity,size,material});
    open=true;
    save(cart);
  }
  function render() {
    const route=location.hash.slice(1);
    let dock=cartHost.querySelector('#yuvion-cart');
    if(route!=='product'&&!route.startsWith('product-detail/')) {dock?.remove();return;}
    if(!dock){dock=document.createElement('aside');dock.id='yuvion-cart';dock.className='yuvion-cart';cartHost.appendChild(dock);}
    const cart=read(), count=cart.reduce((sum,item)=>sum+item.quantity,0);
    const total=cart.reduce((sum,item)=>sum+(products.get(item.product).price||0)*item.quantity,0);
    const rows=cart.map((item,index)=>{
      const product=products.get(item.product);
      const options=[item.material,item.size?item.size+'码':''].filter(Boolean).join(' · ');
      const selectors=(names.includes(item.product)||holidayNames.includes(item.product))?'<div class="yuvion-cart-selectors"><label>材质<select data-cart-material="'+index+'"><option value="">选择材质</option>'+materials.map(material=>'<option value="'+material+'" '+(item.material===material?'selected':'')+'>'+material+'</option>').join('')+'</select></label><label>尺码<select data-cart-size="'+index+'"><option value="">选择尺码</option>'+Array.from({length:13},(_,i)=>35+i).map(size=>'<option value="'+size+'" '+(item.size===size?'selected':'')+'>'+size+'码</option>').join('')+'</select></label></div>':'';
      return '<li class="yuvion-cart-row"><img src="./assets/'+product.image+'" alt=""><div><strong>'+esc(item.product)+'</strong><small>'+esc(options||'规格待确认')+'</small><span>'+(product.price===null?'价格待确认':'¥'+(product.price*item.quantity).toFixed(1))+'</span>'+selectors+'<div class="yuvion-cart-controls"><button type="button" data-cart-minus="'+index+'" aria-label="减少'+esc(item.product)+'数量">−</button><output>'+item.quantity+'</output><button type="button" data-cart-plus="'+index+'" aria-label="增加'+esc(item.product)+'数量">+</button><button type="button" class="yuvion-cart-remove" data-cart-remove="'+index+'" aria-label="移除'+esc(item.product)+'">移除</button></div></div></li>';
    }).join('');
    dock.innerHTML='<button type="button" class="yuvion-cart-toggle" data-cart-toggle aria-expanded="'+open+'" aria-controls="yuvion-cart-panel"><span aria-hidden="true">🛒</span> 购物车 <b>'+count+'</b></button><section class="yuvion-cart-panel" id="yuvion-cart-panel" aria-label="购物车内容" '+(open?'':'hidden')+'><header><strong>购物车</strong><button type="button" data-cart-close aria-label="关闭购物车">×</button></header>'+(cart.length?'<ul>'+rows+'</ul><div class="yuvion-cart-total"><span>已定价商品合计</span><strong>¥'+total.toFixed(1)+'</strong></div><p>配件价格待确认；本站暂不支持在线支付。</p>':'<p class="yuvion-cart-empty">购物车还是空的，选择商品后会显示在这里。</p>')+'</section>';
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.matches('[data-shop-cart-add]')){
      const index=Number(button.dataset.shopCartAdd),size=Number(main.querySelector('#ux-size')?.value);
      if(!size){
        const message=main.querySelector('.ux-selection-message');
        if(message)message.textContent='请先选择尺码。';
        main.querySelector('[data-size]')?.focus();
        return;
      }
      const quantity=Math.min(maxStock,Math.max(1,Math.trunc(Number(main.querySelector('#ux-quantity')?.value))||1));
      add(names[index],quantity,size,main.querySelector('#ux-material')?.value||'');
    }else if(button.matches('[data-shop-cart-holiday]')){
      const card=button.closest('.ux-holiday-card');
      const material=card?.querySelector('[data-holiday-material]')?.value||'';
      const size=Number(card?.querySelector('[data-holiday-size]')?.value);
      const message=card?.querySelector('.ux-holiday-selection-message');
      if(!material||!size){
        if(message)message.textContent='请先选择材质和尺码。';
        card?.querySelector(!material?'[data-holiday-material]':'[data-holiday-size]')?.focus();
        return;
      }
      if(message)message.textContent='';
      add(button.dataset.shopCartHoliday,1,size,material);
    }else if(button.matches('[data-shop-cart-quick]')){
      add(button.dataset.shopCartQuick);
    }else if(button.matches('[data-cart-toggle]')){
      open=!open;render();
    }else if(button.matches('[data-cart-close]')){
      open=false;render();
    }else if(button.matches('[data-cart-plus],[data-cart-minus],[data-cart-remove]')){
      const cart=read(),index=Number(button.dataset.cartPlus??button.dataset.cartMinus??button.dataset.cartRemove);
      if(!cart[index])return;
      if(button.hasAttribute('data-cart-remove'))cart.splice(index,1);
      else cart[index].quantity=Math.min(maxStock,Math.max(1,cart[index].quantity+(button.hasAttribute('data-cart-plus')?1:-1)));
      save(cart);
    }
  });
  document.addEventListener('change',event=>{
    const select=event.target;
    if(!select.matches('[data-cart-material],[data-cart-size]'))return;
    const cart=read(), index=Number(select.dataset.cartMaterial??select.dataset.cartSize);
    if(!cart[index])return;
    if(select.hasAttribute('data-cart-material'))cart[index].material=materials.includes(select.value)?select.value:'';
    else cart[index].size=Number(select.value)>=35&&Number(select.value)<=47?Number(select.value):null;
    save(cart);
  });
  window.addEventListener('hashchange',()=>setTimeout(render,0));
  new MutationObserver(()=>queueMicrotask(render)).observe(main,{childList:true});
  render();
})();
