
/* ---------- Lang pack ---------- */
const LANG_KEY = 'devar_lang';
const T = {
  ko: {
    "nav.home":"홈",
    "nav.login":"로그인",
    "lang.title":"Language",
    "search.search":"Search","search.close":"닫기","search.title":"검색 결과",
    "hero.title":"Evolve with Intention","hero.subtitle":"의도된 변화",
    "cta.seeMore":"자세히 보기",
    "sort.popular":"인기순","sort.priceAsc":"가격 낮은순","sort.priceDesc":"가격 높은순","sort.nameAsc":"이름 A→Z",
    "filter.apply":"적용","filter.reset":"초기화",
    "product.size":"사이즈","product.b1":"블랙 무채색 톤온톤","product.b2":"미니멀 실루엣","product.b3":"데일리 착용감",
    "product.add":"장바구니","product.buy":"Buy Now",
    "review.title":"리뷰","review.submit":"리뷰 등록",
    "login.title":"로그인","login.login":"로그인","login.cta":"아직 회원이 아니신가요? <a href='signup.html' style='text-decoration:underline;'>회원가입</a>",
    "signup.title":"회원가입","signup.signup":"회원가입","signup.cta":"이미 계정이 있으신가요? <a href='login.html' style='text-decoration:underline;'>로그인</a>",
    "cart.title":"장바구니","cart.empty":"장바구니가 비어 있습니다.","cart.col.product":"상품","cart.col.qty":"수량","cart.col.price":"가격","cart.col.total":"합계","cart.subtotal":"소계","cart.note":"배송비 및 세금은 결제 단계에서 계산됩니다.","cart.clear":"전체 비우기","cart.checkout":"결제하기"
  },
  en: {
    "nav.home":"Home",
    "nav.login":"Login",
    "lang.title":"Language",
    "search.search":"Search","search.close":"Close","search.title":"Search Results",
    "hero.title":"Evolve with Intention","hero.subtitle":"Change, by Design",
    "cta.seeMore":"Explore",
    "sort.popular":"Popular","sort.priceAsc":"Price: Low→High","sort.priceDesc":"Price: High→Low","sort.nameAsc":"Name A→Z",
    "filter.apply":"Apply","filter.reset":"Reset",
    "product.size":"Size","product.b1":"Monotone palette","product.b2":"Minimal silhouette","product.b3":"Daily comfort",
    "product.add":"Add to Cart","product.buy":"Buy Now",
    "review.title":"Reviews","review.submit":"Submit Review",
    "login.title":"Sign in","login.login":"Sign in","login.cta":"New here? <a href='signup.html' style='text-decoration:underline;'>Create account</a>",
    "signup.title":"Create account","signup.signup":"Sign up","signup.cta":"Already have an account? <a href='login.html' style='text-decoration:underline;'>Sign in</a>",
    "cart.title":"Cart","cart.empty":"Your cart is empty.","cart.col.product":"Product","cart.col.qty":"Qty","cart.col.price":"Price","cart.col.total":"Total","cart.subtotal":"Subtotal","cart.note":"Shipping & taxes calculated at checkout.","cart.clear":"Clear all","cart.checkout":"Checkout"
  }
};
function getLang(){ return localStorage.getItem(LANG_KEY) || 'ko'; }
function setLang(v){ localStorage.setItem(LANG_KEY, v); applyI18n(); }
function applyI18n(){
  const lang = getLang();
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (T[lang] && T[lang][key]) el.innerHTML = T[lang][key];
  });
}
document.getElementById('lang-ko')?.addEventListener('click', ()=> setLang('ko'));
document.getElementById('lang-en')?.addEventListener('click', ()=> setLang('en'));
document.getElementById('lang-toggle')?.addEventListener('click', (e)=>{ e.preventDefault(); setLang(getLang()==='ko'?'en':'ko'); });

/* ---------- Basics ---------- */
const io = new IntersectionObserver((entries) => entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('visible'); }), {threshold:.12});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
const y = document.getElementById('y'); if (y) y.textContent = new Date().getFullYear();

/* Search panel */
const panel = document.querySelector('.search-panel');
const btnSearch = document.getElementById('btn-search');
const btnClose = document.getElementById('btn-search-close');
const inputEl = document.getElementById('search-input');
function openSearch(){ panel?.classList.add('open'); panel?.setAttribute('aria-hidden','false'); setTimeout(()=> inputEl?.focus(), 200); }
function closeSearch(){ panel?.classList.remove('open'); panel?.setAttribute('aria-hidden','true'); }
btnSearch?.addEventListener('click', e => { e.preventDefault(); panel?.classList.contains('open') ? closeSearch() : openSearch(); });
btnClose?.addEventListener('click', closeSearch);

/* Side menu */
const btnMenu = document.getElementById('btn-menu');
const sideMenu = document.getElementById('side-menu');
const overlay = document.getElementById('side-overlay');
function openMenu(){ sideMenu?.classList.add('open'); overlay?.classList.add('active'); }
function closeMenu(){ sideMenu?.classList.remove('open'); overlay?.classList.remove('active'); }
btnMenu?.addEventListener('click', e => { e.preventDefault(); sideMenu?.classList.contains('open') ? closeMenu() : openMenu(); });
overlay?.addEventListener('click', closeMenu);
document.addEventListener('keydown', e => { if (e.key==='Escape') closeMenu(); });

/* ---------- Autocomplete ---------- */
async function fetchProducts(){ const r = await fetch('assets/data/products.json', {cache:'no-store'}); return await r.json(); }
(function setupAutocomplete(){
  const box = document.getElementById('suggest'); const input = document.getElementById('search-input'); if(!box||!input) return;
  let data = []; fetchProducts().then(d => data = d);
  function render(q){
    const lang = getLang();
    if(!q){ box.style.display='none'; box.innerHTML=''; return; }
    const lower = q.toLowerCase();
    const hits = data.filter(p => (p.name[lang]||p.name.ko||'').toLowerCase().includes(lower)).slice(0,6);
    if(hits.length===0){ box.style.display='none'; box.innerHTML=''; return; }
    box.innerHTML = hits.map(p=>`<a href="product.html?sku=${encodeURIComponent(p.sku)}">${p.name[lang]||p.name.ko}</a>`).join('');
    box.style.display='block';
  }
  input.addEventListener('input', ()=> render(input.value.trim()));
  document.getElementById('search-form')?.addEventListener('submit', ()=> { box.style.display='none'; });
})();

/* ---------- Cart store (localStorage) ---------- */
const CART_KEY='devar_cart';
const read = k => { try { return JSON.parse(localStorage.getItem(k)||'[]'); } catch { return []; } };
const write = (k,v) => localStorage.setItem(k, JSON.stringify(v));
function readCart(){ return read(CART_KEY); }
function writeCart(items){ write(CART_KEY, items); updateCartBadge(); }
function updateCartBadge(){
  const items = readCart();
  const count = items.reduce((s,it)=>s+(it.qty||0),0);
  const badge = document.getElementById('cart-count');
  if (!badge) return;
  if (count>0){ badge.style.display='inline-flex'; badge.textContent = count>99 ? '99+' : String(count); }
  else { badge.style.display='none'; badge.textContent=''; }
}
function addToCart(item){
  const cart = readCart();
  const key = `${item.sku}-${item.option||''}`;
  const f = cart.find(c => `${c.sku}-${c.option||''}`===key);
  if (f) f.qty += item.qty||1; else cart.push({...item, qty:item.qty||1});
  writeCart(cart);
  alert(getLang()==='ko' ? '장바구니에 담았습니다.' : 'Added to cart.');
}

/* ---------- Category: filters & sort ---------- */
(async function(){
  const grid = document.getElementById('prod-grid'); if (!grid){ applyI18n(); updateCartBadge(); return; }
  const cat = grid.dataset.category;
  const data = await fetchProducts();
  let list = data.filter(p => p.category===cat);
  const sortSel = document.getElementById('sort');
  const minEl = document.getElementById('min');
  const maxEl = document.getElementById('max');
  const btnApply = document.getElementById('apply');
  const btnReset = document.getElementById('reset');

  function render(){
    grid.innerHTML='';
    list.forEach(p => {
      const card = document.createElement('article'); card.className='card reveal';
      const lang = getLang();
      const name = p.name[lang] || p.name.ko;
      card.innerHTML = `
        <a href="product.html?sku=${encodeURIComponent(p.sku)}" class="card-media">
          <img src="${p.image}" alt="${name}" loading="lazy">
        </a>
        <div class="card-body"><h3 class="card-title">${name}</h3><p class="card-price">₩${(p.price||0).toLocaleString('ko-KR')}</p></div>`;
      grid.appendChild(card);
    });
  }

  function apply(){
    const min = Number(minEl.value || 0);
    const max = Number(maxEl.value || Infinity);
    const s = sortSel.value;
    list = data.filter(p=>p.category===cat && p.price>=min && p.price<=max);
    if (s==='priceAsc') list.sort((a,b)=>a.price-b.price);
    if (s==='priceDesc') list.sort((a,b)=>b.price-a.price);
    if (s==='nameAsc') list.sort((a,b)=> (a.name.ko||'').localeCompare(b.name.ko||''));
    render();
  }
  btnApply?.addEventListener('click', apply);
  btnReset?.addEventListener('click', ()=>{ minEl.value=''; maxEl.value=''; sortSel.value='popular'; list = data.filter(p=>p.category===cat); render(); });
  apply(); applyI18n(); updateCartBadge();
})();

/* ---------- PDP: load by ?sku=, Buy Now link, reviews ---------- */
(async function(){
  const btnAdd = document.getElementById('btn-add');
  const btnBuy = document.getElementById('btn-buy');
  const mainImg = document.getElementById('p-main');
  const nameEl = document.getElementById('p-name');
  const priceEl = document.getElementById('p-price');
  const thumbs = document.getElementById('p-thumbs');
  if (!btnAdd || !mainImg || !nameEl || !priceEl){ applyI18n(); updateCartBadge(); return; }

  const params = new URLSearchParams(location.search);
  const sku = params.get('sku') || 'DV-01';
  const data = await fetchProducts();
  const p = data.find(x => x.sku===sku) || data[0];
  const lang = getLang();

  mainImg.src = p.image;
  nameEl.textContent = p.name[lang] || p.name.ko;
  priceEl.textContent = '₩' + (p.price||0).toLocaleString('ko-KR');
  btnAdd.dataset.sku = p.sku; btnAdd.dataset.name = p.name[lang] || p.name.ko; btnAdd.dataset.price = String(p.price||0); btnAdd.dataset.image = p.image;

  // thumbs
  thumbs.innerHTML = ''; const t=document.createElement('img'); t.src=p.image; t.alt=''; t.loading='lazy'; thumbs.appendChild(t);
  t.addEventListener('click', ()=>{ mainImg.src = p.image; });

  // Add to cart with chosen size
  btnAdd.addEventListener('click', ()=>{
    let chosen = null;
    document.querySelectorAll('.p-sizes .chip').forEach(ch=>{ if (ch.getAttribute('aria-pressed')==='true') chosen = ch.textContent.trim(); });
    addToCart({ sku:p.sku, name:(p.name[lang]||p.name.ko), price:Number(p.price||0), image:p.image, option:chosen||null, qty:1 });
  });

  // Size chip toggle
  document.querySelectorAll('.p-sizes .chip').forEach(ch=> ch.addEventListener('click', ()=>{
    const on = ch.getAttribute('aria-pressed')==='true';
    document.querySelectorAll('.p-sizes .chip').forEach(c=>c.setAttribute('aria-pressed','false'));
    ch.setAttribute('aria-pressed', on ? 'false' : 'true');
  }));

  // Buy Now -> payUrl
  btnBuy.addEventListener('click', ()=>{
    if (p.payUrl) window.location.href = p.payUrl;
    else alert(getLang()==='ko' ? '결제 링크가 준비중입니다.' : 'Payment link coming soon.');
  });

  /* Reviews */
  const listEl = document.getElementById('review-list');
  const form = document.getElementById('review-form');
  const rvKey = 'devar_reviews_' + p.sku;

  async function baseReviews(){
    try { const r = await fetch('assets/data/reviews.json'); const j = await r.json(); return j[p.sku] || []; }
    catch { return []; }
  }
  function userReviews(){ try { return JSON.parse(localStorage.getItem(rvKey)||'[]'); } catch { return []; } }
  function saveUserReviews(arr){ localStorage.setItem(rvKey, JSON.stringify(arr)); }

  async function renderReviews(){
    const lang = getLang();
    const list = [...await baseReviews(), ...userReviews()];
    if (list.length===0){ listEl.innerHTML = `<p style="color:#9a9a9a;">${lang==='ko'?'아직 리뷰가 없습니다.':'No reviews yet.'}</p>`; return; }
    listEl.innerHTML = list.map(r => `
      <div class="review">
        <div class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>
        <div><strong>${r.name||'Anon'}</strong></div>
        <div>${(typeof r.text==='object') ? (r.text[lang] || r.text.ko || '') : r.text}</div>
      </div>
    `).join('');
  }

  form?.addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = document.getElementById('rv-name').value.trim() || 'Anon';
    const rating = Number(document.getElementById('rv-rating').value || 5);
    const text = document.getElementById('rv-text').value.trim();
    const arr = userReviews(); arr.unshift({ name, rating, text });
    saveUserReviews(arr); (document.getElementById('rv-text').value=''); renderReviews();
  });

  await renderReviews();
  applyI18n(); updateCartBadge();
})();

/* ---------- Cart page ---------- */
(function(){
  const body = document.getElementById('cart-body'); if (!body){ applyI18n(); updateCartBadge(); return; }
  const wrap = document.getElementById('cart-table-wrap');
  const empty = document.getElementById('cart-empty');
  const subtotalEl = document.getElementById('cart-subtotal');
  const btnClear = document.getElementById('btn-clear-cart');
  const btnCheckout = document.getElementById('btn-checkout');
  const krw = n => '₩'+(n||0).toLocaleString('ko-KR');
  function render(){
    const cart = readCart(); body.innerHTML='';
    if(cart.length===0){ wrap.style.display='none'; empty.style.display='block'; subtotalEl.textContent=krw(0); updateCartBadge(); return; }
    wrap.style.display='block'; empty.style.display='none'; let subtotal=0;
    cart.forEach((it,idx)=>{
      const tr = document.createElement('tr'); tr.style.borderBottom='1px solid #1f1f1f';
      tr.innerHTML = `
        <td style="padding:12px 6px">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="${it.image}" alt="" style="width:64px;height:64px;object-fit:cover;border:1px solid #1f1f1f;border-radius:8px;">
            <div><div style="color:#fff;">${it.name}</div><div style="color:#9a9a9a;font-size:12px;">SKU: ${it.sku}${it.option ? ' · 옵션: '+it.option : ''}</div></div>
          </div>
        </td>
        <td style="text-align:center">
          <div style="display:inline-flex;align-items:center;gap:6px;">
            <button class="btn btn-qty" data-idx="${idx}" data-d="-1">−</button>
            <span style="min-width:24px;display:inline-block;text-align:center;">${it.qty}</span>
            <button class="btn btn-qty" data-idx="${idx}" data-d="1">＋</button>
          </div>
        </td>
        <td style="text-align:right;padding:12px 6px">${krw(it.price)}</td>
        <td style="text-align:right;padding:12px 6px">${krw((it.price||0)*(it.qty||1))}</td>
        <td style="text-align:right;padding:12px 6px"><button class="btn btn-del" data-idx="${idx}">삭제</button></td>`;
      body.appendChild(tr);
      subtotal += (it.price||0)*(it.qty||1);
    });
    subtotalEl.textContent = krw(subtotal);
    updateCartBadge();
    document.querySelectorAll('.btn-qty').forEach(b=> b.addEventListener('click',()=>{
      const idx=Number(b.dataset.idx), d=Number(b.dataset.d);
      const cart=readCart(); cart[idx].qty=Math.max(1,(cart[idx].qty||1)+d); writeCart(cart); render();
    }));
    document.querySelectorAll('.btn-del').forEach(b=> b.addEventListener('click',()=>{
      const idx=Number(b.dataset.idx); const cart=readCart(); cart.splice(idx,1); writeCart(cart); render();
    }));
  }
  btnClear?.addEventListener('click', ()=>{ writeCart([]); render(); });
  btnCheckout?.addEventListener('click', ()=> alert(getLang()==='ko' ? '데모: 결제 연동은 다음 단계!' : 'Demo: checkout integration next!'));
  render();
})();

applyI18n(); updateCartBadge();
