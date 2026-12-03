const WHATSAPP_NUMBER = '5531983449913';
const products = [
  ...[
    ['peca','Noz Pecã e Cacau','#bc7468'],
    ['pera','Flor de Pera e Melissa','#91a34b'],
    ['algodao','Algodão','#a58cc7'],
    ['lavanda','Chá de Camomila e Lavanda','#7544c6']
  ].map(([id,name,color]) => ({id,name,color,group:'Natura Tododia',brand:'Natura Tododia',description:'Creme corporal • 400 ml',prices:{'À vista':46.90},old:78.90})),
  ...[
    ['ameixa','Ameixa','#e02b48'],
    ['negra','Ameixa Negra','#76243d'],
    ['cereja','Cereja Rouge','#b91d42'],
    ['uva','Uva Merlot','#873e9e']
  ].map(([id,name,color]) => ({id,name,color,group:'Nativa SPA',brand:'O Boticário · Nativa SPA',description:'Loção corporal • 400 ml',prices:{'À vista':70,'Cartão':80}})),
  {id:'malbec',name:'Kit Malbec Club',color:'#355b9b',group:'Masculino',brand:'O Boticário',description:'Loção corporal 200 ml + shower gel 250 g',prices:{'A confirmar':69.90}},
  {id:'kit-pera',name:'Kit Flor de Pera e Melissa',color:'#a5a34c',group:'Presentes',brand:'Natura Tododia',description:'Creme 400 ml + 5 sabonetes de 90 g',prices:{'A confirmar':73.80},old:113.90},
  {id:'cesta',name:'Hidratante corporal e copo natalino',color:'#d4a32e',group:'Presentes',brand:'Eudora Instance',description:'Eudora Instance Maracujá 180 ml + copo natalino',prices:{'A confirmar':39.90}}
];
const $ = id => document.getElementById(id);
const money = value => value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const groups = [...new Set(products.map(p => p.group))];
let group = 'Nativa SPA';
let active = products.find(p => p.group === group);
let cart = [];
let toastTimer;
function selectProduct(p) {
  if (active.id === p.id && $('payment').options.length) return;
  active = p;
  updateDetails();
}
function updateDetails() {
  $('stage').style.setProperty('--accent',active.color);
  $('collection').textContent = active.group.toUpperCase();
  const list = products.filter(p => p.group === group);
  $('position').textContent = `${String(list.indexOf(active)+1).padStart(2,'0')} / ${String(list.length).padStart(2,'0')}`;
  $('brand').textContent = active.brand;
  $('name').textContent = active.name;
  $('description').textContent = active.description;
  $('payment').replaceChildren(...Object.keys(active.prices).map(v => new Option(v,v)));
  document.querySelectorAll('.product').forEach(b => {
    b.classList.toggle('active',b.dataset.id === active.id);
    b.setAttribute('aria-pressed',String(b.dataset.id === active.id));
  });
  updatePrice();
}
function updatePrice() {
  const method = $('payment').value;
  $('price').replaceChildren();
  if (active.old) {
    const old = document.createElement('small');
    old.style.textDecoration = 'line-through';
    old.textContent = money(active.old)+' ';
    $('price').append(old);
  }
  $('price').append(document.createTextNode(money(active.prices[method])));
  const note = document.createElement('small');
  note.textContent = method === 'A confirmar' ? ' · pagamento a confirmar' : ' · '+method.toLowerCase();
  $('price').append(note);
}
function renderGroup(next, id) {
  group = next;
  const list = products.filter(p => p.group === group);
  active = list.find(p => p.id === id) || list[0];
  $('categories').replaceChildren(...groups.map(g => {
    const b = document.createElement('button');
    b.textContent = g;
    b.classList.toggle('active',g === group);
    b.setAttribute('aria-pressed',String(g === group));
    b.onclick = () => renderGroup(g);
    return b;
  }));
  $('showcase').replaceChildren(...list.map(p => {
    const b = document.createElement('button');
    b.className = 'product';
    b.dataset.id = p.id;
    const img = new Image();
    img.src = `assets/${p.id}.jpg`;
    img.alt = p.name;
    const name = document.createElement('span');
    name.textContent = p.name;
    b.append(img,name);
    b.onclick = () => selectProduct(p);
    b.addEventListener('pointerenter',e => { if(e.pointerType === 'mouse') selectProduct(p); });
    b.addEventListener('pointermove',e => {
      if(e.pointerType !== 'mouse') return;
      const r = b.getBoundingClientRect();
      b.style.setProperty('--ry',`${((e.clientX-r.left)/r.width-.5)*10}deg`);
      b.style.setProperty('--rx',`${((e.clientY-r.top)/r.height-.5)*-10}deg`);
    });
    b.addEventListener('pointerleave',() => {b.style.setProperty('--ry','0deg');b.style.setProperty('--rx','0deg');});
    return b;
  }));
  updateDetails();
}
function line(p,method,qty=1) { return {p,method,qty,price:p.prices[method]}; }
function send(lines) {
  if (!lines.length) return;
  const total = lines.reduce((s,l)=>s+l.price*l.qty,0);
  const message = ['Olá, Nilda! Vi seu catálogo e gostaria de fazer um pedido:','',...lines.map(l=>`${l.qty}x ${l.p.brand} — ${l.p.name}\n${l.p.description}\nPagamento: ${l.method} | ${money(l.price*l.qty)}`),'',`Total estimado: ${money(total)}`,'Pode confirmar a disponibilidade e as condições?'].join('\n');
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');
}
function renderCart() {
  $('count').textContent = cart.reduce((s,l)=>s+l.qty,0);
  $('cart-items').replaceChildren();
  if (!cart.length) {
    const empty = document.createElement('div');
    empty.className = 'cart-empty';
    empty.innerHTML = '<span aria-hidden="true">◇</span><h3>Sua próxima escolha está na vitrine.</h3><p>Adicione seus favoritos para montar um pedido.</p><button class="outline">Explorar produtos</button>';
    empty.querySelector('button').onclick = () => $('cart').close();
    $('cart-items').append(empty);
  }
  cart.forEach((l,i) => {
    const row = document.createElement('div');
    row.className = 'cart-line';
    const info = document.createElement('div');
    info.textContent = l.p.name;
    const sub = document.createElement('small');
    sub.textContent = `${l.qty} × ${money(l.price)} · ${l.method}`;
    info.append(sub);
    const controls = document.createElement('div');
    for (const [label,delta] of [['−',-1],['+',1]]) {
      const b = document.createElement('button');
      b.textContent = label;
      b.setAttribute('aria-label',`${delta>0?'Adicionar':'Remover'} uma unidade de ${l.p.name}`);
      b.onclick = () => {l.qty += delta; if(l.qty<=0) cart.splice(i,1); renderCart();};
      controls.append(b);
    }
    const thumb = new Image();
    thumb.src = `assets/${l.p.id}.jpg`;
    thumb.alt = '';
    row.style.setProperty('--item-accent', l.p.color);
    row.append(thumb,info,controls);
    $('cart-items').append(row);
  });
  $('cart-total').textContent = `Total estimado: ${money(cart.reduce((s,l)=>s+l.price*l.qty,0))}`;
  $('checkout').disabled = !cart.length;
}
$('stage').addEventListener('pointermove',e => {
  if (e.pointerType !== 'mouse') return;
  const r = $('stage').getBoundingClientRect();
  $('stage').style.setProperty('--mx',`${(e.clientX-r.left)/r.width*100}%`);
  $('stage').style.setProperty('--my',`${(e.clientY-r.top)/r.height*100}%`);
});
$('payment').onchange = updatePrice;
$('order').onclick = () => send([line(active,$('payment').value)]);
$('add').onclick = () => {
  const method = $('payment').value;
  const existing = cart.find(l=>l.p.id===active.id && l.method===method);
  if(existing) existing.qty++; else cart.push(line(active,method));
  renderCart();
  $('toast').textContent = 'Produto adicionado à sacola';
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>$('toast').classList.remove('visible'),1800);
};
$('open-cart').onclick = () => $('cart').showModal();
$('close-cart').onclick = () => $('cart').close();
$('checkout').onclick = () => send(cart);
products.forEach(p => {
  const b = document.createElement('button');
  b.className = 'tile';
  const img = new Image();
  img.src = `assets/${p.id}.jpg`;
  img.alt = p.name;
  img.loading = 'lazy';
  const name = document.createElement('strong');
  name.textContent = p.name;
  const price = document.createElement('small');
  price.textContent = money(Object.values(p.prices)[0]);
  b.append(img,name,price);
  b.onclick = () => {renderGroup(p.group,p.id);$('stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});};
  $('catalog').append(b);
});
renderGroup(group);
renderCart();

// Touch: horizontal gestures select the adjacent product without blocking vertical scrolling.
let touchStart = null;
let suppressClickUntil = 0;
const showcase = $('showcase');
showcase.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'touch' && e.pointerType !== 'pen') return;
  touchStart = {x:e.clientX,y:e.clientY,id:e.pointerId};
});
showcase.addEventListener('pointercancel', () => { touchStart = null; });
showcase.addEventListener('pointerup', e => {
  if (!touchStart || touchStart.id !== e.pointerId) return;
  const dx = e.clientX-touchStart.x, dy = e.clientY-touchStart.y;
  touchStart = null;
  if (Math.abs(dx) < 35 || Math.abs(dx) < Math.abs(dy)*1.4) return;
  const list = products.filter(p => p.group === group);
  const next = (list.indexOf(active)+(dx < 0 ? 1 : -1)+list.length)%list.length;
  suppressClickUntil = performance.now()+400;
  selectProduct(list[next]);
});
showcase.addEventListener('click', e => {
  if (performance.now() < suppressClickUntil) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
$('cart').addEventListener('click', e => {
  if (e.target === $('cart')) {
    const r = $('cart').getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) $('cart').close();
  }
});
