// Load both crops up front so rotating the device never leaves a blank hero.
for (const image of document.querySelectorAll('.pet-hero img, .pet-benefits img, .pet-choose img')) image.loading = 'eager';
for (const title of document.querySelectorAll('h2.pet-title')) {
  if (title.children.length) continue;
  const words = title.textContent.trim().split(' ');
  if (words.length < 3) continue;
  const accent = document.createElement('span');
  accent.textContent = words.splice(-2).join(' ');
  title.replaceChildren(words.join(' ') + ' ', accent);
}
for (const image of document.querySelectorAll('.pet-banner img, .pet-nutrition [role=tabpanel] img')) image.loading='eager';
const gallery = document.querySelector('.pet-feature .pet-cell:nth-child(2)');
if (gallery) {
  for (const thumb of document.querySelectorAll('.pet-feature .pet-cell:first-child figure')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Xem ảnh ' + (thumb.querySelector('img')?.alt || 'sản phẩm'));
    thumb.before(button);
    button.append(thumb);
    button.addEventListener('click', () => {
      const main = gallery.querySelector('picture');
      const next = thumb.querySelector('picture');
      if (!main || !next) return;
      main.replaceWith(next);
      thumb.append(main);
    });
  }
}
const search = document.querySelector('.bx-search form');
if (search) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'pet-search-toggle';
  toggle.setAttribute('aria-label', 'Tìm sản phẩm');
  toggle.setAttribute('aria-expanded', 'false');
  search.before(toggle);
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.onclick = () => {
    if (toggle.getAttribute('aria-expanded') === 'true') return close();
    toggle.setAttribute('aria-expanded', 'true');
    search.querySelector('input:not([type=hidden])')?.focus();
  };
  document.addEventListener('click', e => {if (!e.target.closest('.bx-search')) close()});
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus();
    }
  });
}
for (const [selector, id] of Object.entries({
 '.pet-sale':'uu-dai','.pet-nutrition':'dinh-duong','.pet-events':'lop-hoc','.pet-news':'kien-thuc','.bx-foot':'ho-tro'
})) {
 const target = document.querySelector(selector);
 if (target) target.id = id;
}
for (const button of document.querySelectorAll('.od-card-actions button')) {
 const label = button.getAttribute('aria-label') || button.textContent.trim();
 if (label) { button.title = label; button.setAttribute('aria-label', label); }
}
const compactFooter = window.matchMedia('(max-width: 767px)');
function arrangeLinks() {
 for (const column of document.querySelectorAll('.bx-policy,.bx-guide')) {
  const panel = column.querySelector('details');
  const heading = column.querySelector('strong');
  if (!heading) continue;
  if (compactFooter.matches && !panel) {
   const details = document.createElement('details');
   const summary = document.createElement('summary');
   summary.textContent = heading.textContent;
   heading.hidden = true;
   details.append(summary, ...column.childNodes);
   column.append(details);
  } else if (!compactFooter.matches && panel) {
   panel.querySelector('summary').remove();
   heading.hidden = false;
   panel.replaceWith(...panel.childNodes);
  }
 }
}
arrangeLinks();
compactFooter.addEventListener('change',arrangeLinks);
const email = document.querySelector('.bx-signup input[type=email]');
if (email) email.placeholder = 'Nhập email của bạn';
for (const card of document.querySelectorAll('.pet-shelf .od-product-card')) {
  const price = card.querySelector('.p-4 .tabular-nums');
  const sale = card.querySelector('.od-badge-sale');
  if (price && sale && !price.querySelector('.pet-reduction')) {
    const badge = document.createElement('span');
    badge.className = 'pet-reduction';
    badge.textContent = sale.textContent;
    badge.setAttribute('aria-hidden','true');
    price.append(badge);
  }
}
for (const image of document.querySelectorAll('.pet-shelf img,.bx-letter img,.pet-news img,.pet-reviews img')) image.loading='eager';
for (const sale of document.querySelectorAll('.pet-shelf .od-badge-sale')) {
  const card = sale.closest('.od-product-card');
  const discount = sale.textContent.trim().replace(/^[-−]/,'');
  sale.textContent = discount;
  if (card?.querySelector('.p-4 a.w-full') && !card.closest('.pet-sale')) {
    sale.dataset.kind = 'options';
    sale.textContent = 'Tùy chọn';
  } else if (parseInt(discount,10) >= 20) {
    sale.dataset.kind = 'deal';
  }
}
// Calendar links use the date and hour edited in the event block.
for (const item of document.querySelectorAll('.pet-events .pet-cell')) {
  const copy = item.querySelector('.pet-copy');
  const title = copy?.querySelector('strong')?.textContent;
  const fields = copy?.textContent.match(/(\d\d)\/(\d\d)\/(\d{4}) · (\d\d):(\d\d) – (\d\d):(\d\d)/);
  if (!fields || !title) continue;
  const [,day,month,year,hour,min,endHour,endMin] = fields;
  const date = year + month + day;
  const label = document.createElement('time');
  label.dateTime = year + '-' + month + '-' + day;
  label.textContent = day;
  const caption = document.createElement('small');
  caption.textContent = 'Tháng ' + month;
  label.append(caption);
  const link = document.createElement('a');
  link.textContent = '＋ Thêm vào lịch';
  const start = date + 'T' + hour + min + '00';
  const stop = date + 'T' + endHour + endMin + '00';
  const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bong Xu Pet//Events//VI','BEGIN:VEVENT',
    'UID:' + start + '@bongxu.example','DTSTAMP:20261219T000000Z',
    'DTSTART;TZID=Asia/Ho_Chi_Minh:' + start,'DTEND;TZID=Asia/Ho_Chi_Minh:' + stop,
    'SUMMARY:[Demo] ' + title.replace(/[\r\n]/g,' '),'END:VEVENT','END:VCALENDAR',''];
  link.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
  link.download = 'bong-xu-' + date + '.ics';
  copy.append(link);
  item.append(label);
}
const localeBadge = document.querySelector('.bx-locale:empty');
if (localeBadge) {
  localeBadge.setAttribute('role','img');
  localeBadge.setAttribute('aria-label','Tiếng Việt');
}

// Core closes siblings on focusin. Delay pointer focus until click so an
// expanded group cannot shift the next link away before mouseup.
for (const nav of document.querySelectorAll('.bx-nav .od-menu')) {
  nav.addEventListener('mousedown', event => {
    if (event.button !== 0) return;
    const item = event.target.closest('summary, a');
    if (!item || !nav.querySelector('details[open]')) return;
    event.preventDefault();
  });
  nav.addEventListener('click', event => {
    const summary = event.target.closest('summary');
    if (summary && !event.target.closest('a')) summary.focus({preventScroll:true});
  });
}
const locator = document.querySelector('.sub-locator');
if (locator) {
  const stores = [...locator.querySelectorAll('.sub-place')];
  const summary = locator.querySelector('.sub-region');
  const city = document.createElement('select');
  const keyword = document.createElement('input');
  const status = document.createElement('p');
  city.setAttribute('aria-label','Tỉnh hoặc thành phố');
  city.add(new Option('Tất cả tỉnh thành',''));
  keyword.type = 'search';
  keyword.placeholder = 'Nhập tên cửa hàng';
  keyword.setAttribute('aria-label', keyword.placeholder);
  status.setAttribute('role','status');
  summary.setAttribute('aria-live','polite');
  stores[0].before(city,keyword,status);
  function selectStore(store) {
    stores.forEach(s => s.querySelector('button').setAttribute('aria-pressed', String(s === store)));
    summary.replaceChildren();
    if (!store) return;
    const name = document.createElement('strong');
    name.textContent = store.querySelector('button').textContent;
    summary.append(name,...[...store.querySelectorAll('p')].map(p=>p.cloneNode(true)));
  }
  for (const store of stores) {
    const area = store.querySelector('p').textContent.trim();
    store.dataset.city = area;
    if (![...city.options].some(opt=>opt.value===area)) city.add(new Option(area,area));
    const h = store.querySelector('h3');
    const button = document.createElement('button');
    button.textContent = h.textContent;
    button.type = 'button';
    button.addEventListener('click',()=> {
      selectStore(store);
      if (matchMedia('(max-width:899px)').matches) summary.scrollIntoView({block:'center'});
    });
    h.replaceChildren(button);
  }
  const fold = value => value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
  function filterStores() {
    for (const s of stores) s.hidden = Boolean((city.value && s.dataset.city !== city.value) || !fold(s.textContent).includes(fold(keyword.value)));
    const matches = stores.filter(s=>!s.hidden);
    status.textContent = matches.length ? matches.length + ' cửa hàng' : 'Không tìm thấy cửa hàng. Thử tên khác.';
    selectStore(matches[0]);
  }
  city.addEventListener('change', filterStores);
  keyword.addEventListener('input', filterStores);
  filterStores();
}

function foldSection(heading, elements, open) {
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = heading.textContent;
  heading.replaceWith(details);
  details.open = open;
  details.append(summary,...elements);
  return details;
}
const help = document.querySelector('.sub-help h2');
if (help) foldSection(help,[...help.parentElement.querySelectorAll('p')],false);
const toc = document.querySelector('.sub-article .od-entry-content p:has(strong) + ol');
if (toc) foldSection(toc.previousElementSibling,[toc],true);
const deals = document.querySelector('.sub-deals');
if (deals) {
  const output = document.createElement('output');
  const choices = [];
  const updateTotal = () => {
    const sum = choices.reduce((n,choice)=>n+(choice.checked ? Number(choice.value) : 0),0);
    output.textContent = 'Tạm tính món mua cùng · '+sum.toLocaleString('vi-VN')+' ₫';
  };
  for (const card of deals.querySelectorAll('article:has([data-od-quick-add])')) {
    const amount = card.querySelector('.tabular-nums')?.firstChild?.textContent.replace(/\D/g,'');
    if (!amount) continue;
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.value = amount;
    box.setAttribute('aria-label','Tính giá '+card.querySelector('h3').textContent);
    label.append(box,' Chọn mua');
    card.prepend(label);
    choices.push(box);
    box.addEventListener('change',updateTotal);
  }
  if (choices.length) {
    deals.append(output);
    updateTotal();
  }
}

// Access newsletter and support without changing the shared theme parts.
const innerPage = document.querySelector('.sub-main .od-breadcrumbs');
if (innerPage) {
  function shortcut(label,href,icon,position) {
    const link = document.createElement('a');
    link.className = 'sub-shortcut '+position;
    link.href = href;
    link.title = label;
    link.setAttribute('aria-label',label);
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',icon);
    svg.append(path);
    link.append(svg);
    innerPage.after(link);
  }
  const signup = document.querySelector('.bx-letter')?.closest('.od-row')?.querySelector('input[type=email]');
  if (signup) {
    if (!signup.id) signup.id='sub-signup';
    shortcut('Đăng ký nhận tin','#'+signup.id,'M6 9a6 6 0 0 1 12 0c0 5 3 6 3 8H3c0-2 3-3 3-8M10 20q2 3 4 0','sub-bell');
  }
  shortcut('Liên hệ tư vấn','/lien-he#tu-van','M20 13a8 8 0 0 1-8 7 10 10 0 0 1-4-1l-5 2 1-5A9 9 0 1 1 20 13M8 10h8M8 14h5','sub-assist');
}
const contact = document.querySelector('.sub-contact form');
if (contact) contact.id='tu-van';
if (locator) {
  const fields = locator.querySelectorAll('select,input');
  for (const field of fields) {
    const label = document.createElement('label');
    label.textContent = field.matches('select') ? 'Tỉnh / Thành' : 'Tên cửa hàng';
    field.before(label);
    label.append(field);
  }
}
for (const badge of document.querySelectorAll('.sub-main .od-badge-sale')) {
  const value=badge.textContent.trim().replace(/^[-−]/,'');
  const card=badge.closest('article');
  if (card?.querySelector('.p-4 a.w-full')) {
    badge.dataset.kind='options';
    badge.textContent='Tùy chọn';
    badge.title='Giảm '+value;
  } else {
    badge.textContent=value;
    if (parseInt(value,10)>=20) badge.dataset.kind='deal';
  }
}
const buyBox = document.querySelector('.sub-buy [data-od-buy-box]');
const excerpt = document.querySelector('.sub-buy .od-entry-excerpt');
if (buyBox && excerpt) {
  const price = buyBox.querySelector('[data-od-price]');
  const discount = buyBox.querySelector('[data-od-discount]');
  if (price && discount) {
    price.parentElement.after(excerpt);
    const strip = document.createElement('div');
    strip.className='sub-saving';
    const title = document.createElement('strong');
    const heading = document.querySelector('.petsavings');
    title.textContent = heading?.textContent.trim() || '';
    heading?.remove();
    const amount = document.createElement('span');
    strip.append(title,amount);
    excerpt.before(strip);
    const syncSaving = () => {
      const oldPrice = buyBox.querySelector('[data-od-compare-at]');
      const read = node => Number(node?.textContent.replace(/\D/g,''));
      const saved = read(oldPrice)-read(price);
      strip.hidden = !oldPrice || oldPrice.hidden || discount.hidden || !(saved>0);
      amount.textContent='Tiết kiệm '+saved.toLocaleString('vi-VN')+' ₫';
    };
    syncSaving();
    const observer = new MutationObserver(syncSaving);
    observer.observe(price.parentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden']});
  }
}
const description = document.querySelector('.sub-tabs .od-entry-content');
if (description && description.scrollHeight>360) {
  const more=document.createElement('button');
  more.type='button';
  more.className='sub-expand';
  function expand(open) {
    more.textContent=open?'Thu gọn':'Xem thêm';
    more.setAttribute('aria-expanded',String(open));
    description.classList.toggle('sub-truncated',!open);
  }
  more.addEventListener('click',()=>expand(more.getAttribute('aria-expanded')==='false'));
  description.after(more);
  expand(false);
}

// Preserve Core share actions, focus labels and destinations.
const sharePaths = {
  X:'M2 2h6.1l5.2 7.1L19.5 2H22l-7.55 8.6L22.7 22h-6.1l-5.7-7.8L4.1 22H1.6l8.15-9.3L2 2Zm3.2 1.7L17.5 20.3h2L7.2 3.7Z',
  Telegram:'M22.7 3.8 19.4 20c-.25 1.2-1 1.5-2 .8l-5.3-4-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.5 10-9c.44-.4-.1-.61-.68-.25L6 12.7 1 11.1c-1-.35-1-1.08.2-1.55L21 2c1-.35 1.95.25 1.7 1.8Z',
  Facebook:'M14 23V13h3.35l.5-4H14V6.65C14 5.47 14.33 5 15.94 5H18V1.42C17.27 1.26 16.1 1 14.58 1 11.45 1 9.5 2.89 9.5 6.32V9H6v4h3.5v10Z',
  LinkedIn:'M2 8h4.3v14H2zM4.15 1a2.5 2.5 0 1 1 0 5 2.5 2.5 0 1 1 0-5ZM9 8h4.1v1.94h.06C13.78 8.83 15.25 7.6 17.46 7.6 22 7.6 22.5 10.6 22.5 14.2V22h-4.3v-7c0-1.68-.03-3.69-2.35-3.69-2.37 0-2.56 1.84-2.56 3.57V22H9Z'
};
for (const link of document.querySelectorAll('.sub-contact .od-social-share a, .bx-share a, .sub-buy .od-social-share a')) {
  const pathData = sharePaths[link.getAttribute('aria-label')];
  if (!pathData) continue;
  const icon = document.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('aria-hidden','true');
  icon.setAttribute('viewBox','0 0 24 24');
  const path = document.createElementNS(icon.namespaceURI,'path');
  path.setAttribute('fill','currentColor');
  path.setAttribute('d',pathData);
  icon.append(path);
  link.replaceChildren(icon);
}

const purchaseBar=document.querySelector('.sub-detail [data-od-sticky-buy-bar]');
if (purchaseBar && buyBox) {
  const label = document.createElement('strong');
  label.className='sub-bar-title';
  label.textContent=document.querySelector('.sub-buy h1')?.textContent;
  purchaseBar.prepend(label);
  const storesLink=document.querySelector('.sub-buy a[href="/he-thong-cua-hang"]');
  if (storesLink) {
    const nearby=storesLink.cloneNode(true);
    nearby.textContent='⌖  Tìm cửa hàng gần bạn';
    nearby.className='sub-nearby';
    buyBox.after(nearby);
  }
}

// The compact controls delegate purchases and variant selection to Commerce.
if (purchaseBar && buyBox) {
  const qty=buyBox.querySelector('[data-od-qty]');
  const groups=new Map();
  for (const button of buyBox.querySelectorAll('[data-od-opt-idx]')) {
    const index=button.dataset.odOptIdx;
    if (!groups.has(index)) groups.set(index,[]);
    groups.get(index).push(button);
  }
  const controls=document.createElement('div');
  controls.className='sub-bar-controls';
  const sync=[];
  for (const [index,buttons] of groups) {
    const select=document.createElement('select');
    select.setAttribute('aria-label',buttons[0].parentElement.previousElementSibling?.textContent||'Phân loại '+(Number(index)+1));
    for (const button of buttons) select.add(new Option(button.textContent,button.dataset.odOptVal));
    select.addEventListener('change',()=>buttons[select.selectedIndex]?.click());
    sync.push(()=>{
      buttons.forEach((button,i)=>{
        select.options[i].disabled=button.disabled;
        if (button.getAttribute('aria-pressed')==='true') select.selectedIndex=i;
      });
    });
    controls.append(select);
  }
  if (qty) {
    const stepper=document.createElement('div');
    const amount=document.createElement('output');
    stepper.className='sub-bar-step';
    for (const direction of [-1,1]) {
      const step=document.createElement('button');
      step.type='button';
      step.setAttribute('aria-label',direction<0?'Giảm số lượng mua':'Tăng số lượng mua');
      step.textContent=direction<0?'−':'+';
      step.addEventListener('click',()=>buyBox.querySelector('[data-od-qty-step="'+direction+'"]')?.click());
      stepper.append(step);
      if (direction<0) stepper.append(amount);
    }
    controls.append(stepper);
    sync.push(()=>{amount.value=qty.value;});
  }
  purchaseBar.querySelector('[data-od-sticky-price]').after(controls);
  const refresh=()=>sync.forEach(fn=>fn());
  buyBox.addEventListener('click',()=>setTimeout(refresh,0));
  qty?.addEventListener('input',refresh);
  if (document.readyState==='complete') refresh();
  else window.addEventListener('load',refresh,{once:true});
}

if (purchaseBar && buyBox) {
  const galleryImage=document.querySelector('.sub-buy [data-od-gallery-main]');
  if (galleryImage) {
    const thumb=document.createElement('img');
    thumb.alt='';
    thumb.className='sub-bar-photo';
    const syncThumb=()=>{thumb.src=galleryImage.src;};
    syncThumb();
    purchaseBar.prepend(thumb);
    new MutationObserver(syncThumb).observe(galleryImage,{attributes:true,attributeFilter:['src']});
  }
}
if (deals?.querySelector('output')) {
  const addSelected=document.createElement('button');
  addSelected.type='button';
  addSelected.className='sub-add-choices';
  addSelected.textContent='Thêm món đã chọn';
  const selected=()=>[...deals.querySelectorAll('article input:checked')].map(input=>input.closest('article').querySelector('[data-od-quick-add]'));
  function syncChoiceButton(){addSelected.disabled=!selected().length;}
  deals.addEventListener('change',syncChoiceButton);
  syncChoiceButton();
  addSelected.addEventListener('click',()=>{
    for (const button of selected()) if (!button.disabled) button.click();
  });
  deals.append(addSelected);
}

const specPanel=document.querySelector('.sub-specification');
if (specPanel && buyBox) {
  const list=document.createElement('dl');
  specPanel.prepend(list);
  function syncSpecs() {
    const fields=[
      ['Mã sản phẩm',buyBox.querySelector('[data-od-sku]')?.textContent],
      ['Phân loại',[...buyBox.querySelectorAll('[data-od-opt-idx][aria-pressed=true]')].map(b=>b.textContent).join(' · ')],
      ['Tình trạng',buyBox.querySelector('[data-od-stock]')?.textContent],
      ['Đơn giá',buyBox.querySelector('[data-od-price]')?.textContent]
    ];
    list.replaceChildren();
    for (const [name,value] of fields) {
      if (!value) continue;
      const key=document.createElement('dt');
      const data=document.createElement('dd');
      key.textContent=name;
      data.textContent=value;
      list.append(key,data);
    }
  }
  syncSpecs();
  new MutationObserver(syncSpecs).observe(buyBox,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-pressed']});
}
const relatedTitle=document.querySelector('.sub-detail [data-block-id="core/related-products"] h2');
if (relatedTitle) {
  relatedTitle.classList.add('pet-title');
  const caption = document.querySelector('.petrelated');
  const subtitle = caption?.querySelector('p');
  if (subtitle) {
    subtitle.className = 'sub-related-caption';
    relatedTitle.after(subtitle);
    caption.remove();
  }
}

// Product gallery: show the first individual view after the group cover.
const galleryRoot = document.querySelector('.sub-buy [data-od-product-gallery]');
if (galleryRoot) {
  const thumbs = [...galleryRoot.querySelectorAll('[data-od-gallery-thumb]')];
  if (thumbs.length > 1) {
    const cycle = document.createElement('button');
    cycle.className = 'detail-cycle';
    cycle.type = 'button';
    const main = galleryRoot.querySelector('[data-od-gallery-main]');
    main.parentElement.append(cycle);
    let timer;
    function stopCycle() {
      clearInterval(timer);
      timer = null;
      cycle.textContent = 'Xem ảnh  ▶';
      cycle.setAttribute('aria-pressed','false');
    }
    function nextView() {
      const current = thumbs.findIndex(el=>el.getAttribute('aria-current')==='true');
      thumbs[(current+1)%thumbs.length].click();
    }
    stopCycle();
    cycle.addEventListener('click',()=>{
      if (timer) return stopCycle();
      nextView();
      timer = setInterval(nextView,2800);
      cycle.textContent='Tạm dừng  Ⅱ';
      cycle.setAttribute('aria-pressed','true');
    });
    galleryRoot.addEventListener('click',e=>{
      if (e.isTrusted && !cycle.contains(e.target)) stopCycle();
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden) stopCycle();});
    if (thumbs.length>=4 && !location.search) {
      const initView=()=>{if(thumbs[0].getAttribute('aria-current')==='true') thumbs[1].click();};
      if(document.readyState==='complete') initView();
      else window.addEventListener('load',initView,{once:true});
    }
  }
}
if (buyBox) {
  const ol=document.querySelector('.sub-single-product .od-breadcrumbs ol');
  if (ol?.children.length===3) {
    const item=document.createElement('li');
    const link=document.createElement('a');
    link.href='/shop';
    link.textContent='Cửa hàng';
    item.append(link);
    ol.lastElementChild.before(item,ol.children[1].cloneNode(true));
  }
  const title=document.querySelector('.sub-buy h1');
  const sku=buyBox.querySelector('[data-od-sku]')?.parentElement;
  const availability=buyBox.querySelector('[data-od-stock]');
  const info=document.createElement('div');
  info.className='detail-meta';
  if (availability) info.append(availability);
  if (sku) info.append(sku);
  buyBox.prepend(info);
  const share=document.querySelector('.sub-buy .od-social-share');
  if (share) {
    const disclosure=document.createElement('details');
    disclosure.className='detail-share';
    const summary=document.createElement('summary');
    summary.setAttribute('aria-label','Chia sẻ sản phẩm');
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 24 24');
    const shape=document.createElementNS(icon.namespaceURI,'path');
    shape.setAttribute('d','M8 11 17 5M8 13l9 6M8 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0M22 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0M22 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0');
    icon.append(shape);
    summary.append(icon);
    disclosure.append(summary,share);
    title.before(disclosure);
  }
  const qty=buyBox.querySelector('[data-od-qty]');
  if(qty) {
    qty.setAttribute('aria-label','Số lượng');
    qty.parentElement.classList.add('detail-quantity');
  }
  if (excerpt) {
    const lines=excerpt.textContent.trim().split(/(?<=\.)\s+/);
    if (lines.length>1) {
      excerpt.replaceChildren();
      for (const text of lines) {
        const point=document.createElement('span');
        point.textContent=text;
        excerpt.append(point);
      }
    }
    const policies = document.querySelector('.petpolicy');
    if (policies) {
      const shortcuts = document.createElement('nav');
      shortcuts.className = 'detail-links';
      shortcuts.setAttribute('aria-label','Thông tin mua hàng');
      shortcuts.append(...policies.querySelectorAll('strong, a'));
      excerpt.after(shortcuts);
      policies.remove();
    }
  }
}

// Share the same controls between the Builder catalog and native taxonomy routes.
for (const catalog of document.querySelectorAll('.sub-results')) {
  const [side, results] = catalog.querySelectorAll(':scope > .od-column');
  const form = side?.querySelector('form[data-od-facets]');
  const sort = results?.querySelector('select[name=sort]');
  if (!form || !sort) continue;
  const query = new URLSearchParams(location.search);
  const drawer = form.querySelector('details');
  if (drawer) {
    drawer.querySelector('summary')?.remove();
    drawer.replaceWith(...drawer.children);
  }

  // The Shop search block has its own form. Keep autocomplete and submit all fields together.
  const search = side.querySelector('[data-od-product-search]');
  if (search) {
    const input = search.querySelector('input[type=search]');
    const inner = search.querySelector('form');
    const label = document.createElement('label');
    input.id = 'catalog-query';
    label.htmlFor = input.id;
    label.textContent = 'Tìm kiếm';
    input.placeholder = 'Tên sản phẩm…';
    inner.replaceWith(input.parentElement);
    search.prepend(label);
    form.prepend(search);
  }
  const field = name => form.querySelector('[name="'+name+'"]:not([type=hidden])');
  const category = field('category');
  if (category) category.options[0].textContent = 'Tất cả danh mục';
  const rating = field('stars');
  const flags = field('in_stock')?.closest('label')?.parentElement;
  if (flags) flags.classList.add('catalog-flags');
  if (rating) {
    const select = document.createElement('select');
    select.name = 'stars';
    select.add(new Option('Tất cả đánh giá',''));
    for (let i=5;i>=1;i--) select.add(new Option(i===5?'5 sao':i+' sao trở lên',String(i)));
    const label = rating.closest('label');
    label.className = 'catalog-rating';
    label.replaceChildren('Đánh giá tối thiểu',select);
    flags.after(label);
  }
  if (!field('min_price')) {
    const range = document.createElement('fieldset');
    range.className = 'catalog-range';
    const legend = document.createElement('legend');
    legend.textContent = 'Khoảng giá (₫)';
    range.append(legend);
    for (const [name,caption] of [['min_price','Từ'],['max_price','Đến']]) {
      const input = document.createElement('input');
      input.type='number';
      input.min='0';
      input.inputMode='numeric';
      input.name=name;
      input.placeholder=caption;
      input.setAttribute('aria-label','Giá '+caption.toLowerCase()+' (đồng)');
      range.append(input);
    }
    flags.before(range);
  }
  for (const name of ['q','category','stars','min_price','max_price','on_sale','in_stock']) {
    const control=field(name);
    if (!control) continue;
    form.querySelectorAll('input[type=hidden][name="'+name+'"]').forEach(el=>el.remove());
    if (control.type==='checkbox') control.checked=query.get(name)==='1';
    else control.value=query.get(name)||'';
  }
  const low=field('min_price'), high=field('max_price');
  const validate=()=>{
    high.setCustomValidity(low.valueAsNumber>high.valueAsNumber?'Giá đến phải lớn hơn hoặc bằng giá từ.':'');
  };
  form.addEventListener('input',validate);
  validate();
  // Return to the results rather than the promotional shelf on full page loads.
  if (catalog.closest('.sub-catalog')) {
    catalog.id='san-pham';
    for (const target of [form,sort.form,...results.querySelectorAll('.od-commerce-pagination a')]) {
      if (target instanceof HTMLFormElement) target.action=target.action.split('#')[0]+'#san-pham';
      else target.hash='san-pham';
    }
  }
  const reset=document.createElement('a');
  reset.href=form.action;
  reset.textContent='Xóa bộ lọc';
  reset.className='catalog-reset';
  form.append(reset);
  const wide=matchMedia('(min-width:900px)');
  const panel=foldSection(side.querySelector('h2'),[form],wide.matches);
  const count=[...query.entries()].filter(([key,value])=>value && !['page','sort'].includes(key)).length;
  if (count) panel.querySelector('summary').textContent+=' ('+count+')';
  wide.addEventListener('change',()=>{panel.open=wide.matches;});

  const toolbar=document.createElement('div');
  toolbar.className='catalog-toolbar';
  results.prepend(toolbar);
  const title=results.querySelector('h1');
  const total=results.querySelector('.catalog-total');
  toolbar.append(title);
  if (total) toolbar.append(total);
  toolbar.append(sort.form);
  const sortLabel=document.createElement('label');
  sortLabel.textContent='Sắp xếp';
  sortLabel.htmlFor=sort.id='catalog-sort';
  sort.setAttribute('aria-label','Sắp xếp');
  sort.before(sortLabel);
  const sortButton = sort.form.querySelector('button');
  if (sortButton) sortButton.hidden = true;
  if (sort.form.dataset.odAutoSubmit !== '1') {
    sort.addEventListener('change', () => sort.form.requestSubmit());
  }
  for (const target of [form,sort.form]) {
    target.addEventListener('formdata',({formData})=>{
      for (const key of new Set(formData.keys())) {
        if (formData.getAll(key).every(value=>!value)) formData.delete(key);
      }
      if (formData.get('sort')==='newest') formData.delete('sort');
    });
  }
}
