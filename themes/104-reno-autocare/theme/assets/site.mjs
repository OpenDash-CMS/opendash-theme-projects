const uiLabels=Object.freeze({
  copy: 'Sao chép',
  copied: 'Đã chép',
})

const q=(s,e=document)=>e.querySelector(s)
const paths=['M4 5h16v16H4z M8 2v6m8-6v6M4 11h16','M16 16l6 6 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0','M4 22a8 8 0 0 1 16 0M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0','M4 7h16l1 14H3zM8 10V6a4 4 0 0 1 8 0v4','M2 5h19M2 12h14M2 19h9','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M2 12l10-9 10 9M5 10v11h14V10']
function icon(i){const el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('viewBox','0 0 24 24');el.setAttribute('aria-hidden','true');const p=document.createElementNS(el.namespaceURI,'path');p.setAttribute('d',paths[i]);el.append(p);return el}
paths.push('M4 16l2-8h12l2 8M3 16h18v4H3zM6 20v2m12-2v2M7 5l2-3h6l2 3')
const bar=q('.ra-bar')
if(bar){
bar.querySelectorAll('.ra-tools a').forEach((a,i)=>{a.setAttribute('aria-label',a.textContent);a.prepend(icon(i))})
const nav=document.createElement('nav')
nav.id='ra-navigation'
nav.setAttribute('aria-label','Điều hướng chính')
const links=q('.ra-nav',bar)
links.before(nav);nav.append(links)
const menu=document.createElement('button')
menu.setAttribute('aria-controls',nav.id)
menu.className='ra-menu';menu.setAttribute('aria-label','Menu');menu.append(icon(4));bar.prepend(menu)
function toggle(open){bar.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open))}
toggle(false)
menu.onclick=()=>toggle(!bar.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})
if(!q('.ra-home'))bar.querySelectorAll('a[href^="#"]').forEach(a=>a.href='/'+a.hash)
}
function quickDock(local){
const dock=document.createElement('nav');dock.className='ra-dock';dock.setAttribute('aria-label','Truy cập nhanh')
for(const [url,title,i] of [['#booking','Đặt lịch',0],['#products','Sản phẩm',5],['#services','Dịch vụ',7],['#price','Bảng giá',6],['#tips','Tin tức',4],['/account','Cá nhân',2]]){
const a=document.createElement('a');a.href=local?url:({'#booking':'/dich-vu#hen','#products':'/shop','#services':'/dich-vu','#price':'/bang-gia','#tips':'/tin-tuc'}[url]||url);a.append(icon(i),title);dock.append(a)}
return dock
}
if(q('.rx-main')){
 const dock=quickDock(false)
 for(const image of document.querySelectorAll(".rx-related img,.rx-suggest img")) image.loading="eager"
 const detail=q('.rx-detail'),product=q('.rx-buy')
 if(detail||product){
  const action=document.createElement('a')
  action.append(icon(detail?0:3),detail?'Đặt lịch dịch vụ':'Chọn mua sản phẩm')
  action.href=detail?'#hen':'#chon-mua'
  if(product)q('.od-buy-box',product).id='chon-mua'
  if(detail)action.onclick=e=>{e.preventDefault();q('.rx-detail .rx-btn a').click()}
  const cart=document.createElement('a')
  cart.href='/cart';cart.append(icon(3),'Giỏ hàng')
  dock.replaceChildren(cart,action);dock.classList.add('rs-actions')
 }
 q('.rx-main').append(dock)
}
if(q('.ra-home')){
for(const section of document.querySelectorAll('.ra-zone'))section.id=[...section.classList].find(c=>c.startsWith('ra-')&&c!=='ra-zone').slice(3)
document.body.append(quickDock(true))
function controls(parent,n,select){
const el=document.createElement('div');el.className='ra-dots'
for(let i=0;i<n;i++){const btn=document.createElement('button');btn.setAttribute('aria-label','Trang '+(i+1));btn.onclick=()=>select(i);el.append(btn)}
parent.append(el)
return idx=>Array.from(el.children).forEach((b,i)=>{b.classList.toggle('active',i===idx);b.setAttribute('aria-pressed',String(i===idx))})
}
const slides=[...document.querySelectorAll('.ra-home figure')]
const dots=controls(slides[0].parentElement,slides.length,i=>{slides.forEach((el,j)=>el.style.display=i===j?'block':'none');dots(i)})
dots(0)
for(const rail of document.querySelectorAll('.ra-rail,.ra-list .od-cols-grid,.ra-steps,.ra-price .ra-four,.ra-offers .ra-four,.ra-tips .ra-four')){
let ui
const update=()=>{
ui?.remove()
if(rail.scrollWidth<=rail.clientWidth+2)return
const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft
const max=rail.scrollWidth-rail.clientWidth
const pages=Math.ceil(rail.children.length/Math.round(rail.clientWidth/step))
const show=controls(rail.parentElement,pages,i=>rail.scrollTo({left:max*i/(pages-1),behavior:'smooth'}))
ui=rail.parentElement.lastChild;rail.after(ui)
rail.onscroll=()=>show(Math.round(rail.scrollLeft/max*(pages-1)))
rail.onscroll()
}
new ResizeObserver(update).observe(rail)
}
document.querySelectorAll('.ra-results .ra-cell').forEach(c=>{
const input=document.createElement('input');input.type='range';input.value=50;input.setAttribute('aria-label',q('.ra-label',c).textContent)
input.oninput=()=>c.style.setProperty('--split',input.value+'%');c.append(input)
})
document.querySelectorAll('a[href="#booking"]').forEach(a=>a.addEventListener('click',()=>{
const col=a.closest('.ra-services .od-column,.ra-price .od-column,.ra-ticket')
const field=q('.ra-booking textarea')
if(col&&field&&(!field.value||field.value===field.dataset.last)){
field.value=q('h3,strong,.ra-info p',col).textContent+' – ';field.dataset.last=field.value}
}))
}
paths.push('M5 5l14 14M19 5 5 19')
const search=q('.ra-tools a:nth-child(2)')
if(search){
const box=document.createElement('dialog')
box.className='ra-search'
box.setAttribute('aria-label','Tìm kiếm')
const form=document.createElement('form')
form.action='/'
const input=document.createElement('input')
input.type='search';input.name='s';input.placeholder='Tìm sản phẩm, dịch vụ…';input.required=true;input.setAttribute('aria-label','Từ khóa')
const submit=document.createElement('button');submit.setAttribute('aria-label','Tìm');submit.append(icon(1))
const close=document.createElement('button');close.type='button';close.append(icon(8));close.setAttribute('aria-label','Đóng')
close.onclick=()=>box.close()
form.append(input,submit,close);box.append(form);document.body.append(box)
search.onclick=e=>{e.preventDefault();box.showModal();input.focus()}
}
// Preload hidden carousel slides and the alternate banner before interaction.
document.querySelectorAll('.ra-home img,.ra-banner img,.ra-rail img,.ra-list img,.ra-tips img').forEach(image=>{image.decoding='sync';image.loading='eager'})
const booking=q('.ra-booking')
if(booking && window.HTMLDialogElement){
const popup=document.createElement('dialog')
popup.className='ra-request'
popup.setAttribute('aria-label','Đặt lịch chăm xe')
const dismiss=document.createElement('button')
dismiss.className='ra-close';dismiss.type='button';dismiss.setAttribute('aria-label','Đóng');dismiss.append(icon(8))
booking.before(popup);popup.append(booking,dismiss)
dismiss.onclick=()=>popup.close()
popup.addEventListener('click',e=>{if(e.target===popup)popup.close()})
function showRequest(){if(!popup.open)popup.showModal()}
document.querySelectorAll('a[href="#booking"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showRequest()}))
if(location.hash==='#booking')showRequest()
}
document.querySelectorAll('.ra-footer a[href^="#"]').forEach(a=>{if(!q('.ra-home'))a.href='/'+a.hash})
const networks={
 Facebook:'M14 22v-9h3l.5-4H14V7c0-1 .3-2 2-2h2V2h-3c-3.5 0-5 2-5 5v2H7v4h3v9z',
 X:'M3 3h5l13 18h-5zM3 21l8-9m3-3 6-6',
 LinkedIn:'M4 9h3v12H4zM4 4h3v2H4zM11 9h3v2c4-4 7-1 7 3v7h-3v-7c0-3-4-3-4 0v7h-3z',
 Telegram:'M2 11 22 3l-4 18-7-6-3 3v-5L2 11zm6 2 10-7-7 9',
 Email:'M2 5h20v14H2zM2 5l10 8L22 5'
}
document.querySelectorAll('.ra-share a').forEach(a=>{
const path=networks[a.getAttribute('aria-label')]
if(!path)return
const svg=icon(0)
svg.firstChild.setAttribute('d',path);svg.setAttribute('width',18);svg.setAttribute('height',18);svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width',1.6);svg.setAttribute('fill','none')
a.replaceChildren(svg)
})
for(const list of document.querySelectorAll('.ra-foot .ra-links')){
const heading=q('h3',list.parentElement)
const trigger=document.createElement('button')
trigger.type='button'
const mq=matchMedia('(max-width:720px)')
function refresh(){
if(mq.matches){trigger.append(...heading.childNodes);heading.append(trigger);list.hidden=true;trigger.setAttribute('aria-expanded','false')}
else{list.hidden=false;if(trigger.parentNode)heading.replaceChildren(...trigger.childNodes)}
}
trigger.onclick=()=>{list.hidden=!list.hidden;trigger.setAttribute('aria-expanded',String(!list.hidden))}
refresh();mq.addEventListener('change',refresh)
}

for(const [cls,index] of [['.ra-calendar p',0],['.ra-email p',paths.push(networks.Email)-1],['.ra-appointment a',0]]){
 const el=q(cls)
 if(el)el.prepend(icon(index))
}
const guides=q('.ra-tips .ra-four')
if(guides){
 const all=q('.ra-all a')
 const initial=all.textContent
 all.setAttribute('aria-expanded','false')
 all.onclick=e=>{
  e.preventDefault()
  const expanded=guides.classList.toggle('is-expanded')
  all.setAttribute('aria-expanded',String(expanded))
  all.replaceChildren(expanded?'Thu gọn  ↑':initial)
  guides.scrollLeft=0
 }
 for(const card of guides.children){
  const copy=q('.ra-read',card)
  const img=q('img',card)
  if(!copy||!img)continue
  const reader=document.createElement('dialog')
  reader.className='ra-reader'
  reader.setAttribute('aria-label',q('h3',copy).textContent)
  const close=document.createElement('button')
  close.type='button';close.setAttribute('aria-label','Đóng');close.append(icon(8))
  close.onclick=()=>reader.close()
  reader.addEventListener('click',e=>{if(e.target===reader)reader.close()})
  reader.append(close,copy)
  document.body.append(reader)
  const target=q('a',card).hash
  const triggers=[...card.querySelectorAll('a'),...document.querySelectorAll('.ra-points a')].filter(a=>a.hash===target)
  triggers.forEach(a=>{
   a.setAttribute('aria-haspopup','dialog')
   a.onclick=e=>{e.preventDefault();if(!reader.querySelector('img'))copy.before(img.cloneNode());reader.showModal();reader.scrollTop=0}
  })
 }
}
for(const line of document.querySelectorAll('.ra-ticket em')){
 const code=line.textContent.trim()
 const copy=document.createElement('button')
 copy.type='button'
 copy.setAttribute('aria-label','Sao chép mã sản phẩm '+code)
 copy.append(uiLabels.copy)
 copy.onclick=async()=>{
  try{
   await navigator.clipboard.writeText(code)
   copy.replaceChildren(uiLabels.copied)
   setTimeout(()=>copy.replaceChildren(uiLabels.copy),2000)
  }catch{
   const range=document.createRange()
   range.selectNodeContents(line.firstChild)
   window.getSelection().removeAllRanges()
   window.getSelection().addRange(range)
  }
 }
 line.append(copy)
}
const hours=q('.ra-clock p')
if(hours)hours.prepend(icon(paths.push('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 5v7l5 3')-1))
const matrix=q('.ra-matrix')
if(matrix){
 const sheet=document.createElement('dialog')
 sheet.className='ra-reader'
 sheet.setAttribute('aria-label',q('h3',matrix).textContent)
 const close=document.createElement('button')
 close.setAttribute('aria-label','Đóng')
 close.append(icon(8))
 close.onclick=()=>sheet.close()
 sheet.append(close,matrix)
 document.body.append(sheet)
 q('.ra-compare a').onclick=e=>{e.preventDefault();sheet.showModal()}
}
