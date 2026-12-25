const uiText=Object.freeze({
 saving:'Tiết kiệm ',
 rating:'Số sao tối thiểu ',
 cartRetry:'Chưa thêm được toàn bộ. Kiểm tra giỏ hàng và thử lại các món còn lại.',
 subtotal:'Tạm tính · ',
 loading:'Đang tải lựa chọn…',
 choose:'Chọn',
 unselect:'Bỏ chọn',
 variants:'Mở chi tiết sản phẩm để xem các cỡ hiện có.',
 featured:'Một số mẫu nổi bật',
 empty:'Chưa tìm thấy cửa hàng phù hợp.',
 collapse:'Thu gọn'
})
const one=(s,el=document)=>el.querySelector(s)
const all=(s,el=document)=>Array.from(el.querySelectorAll(s))
one('.es-bar')?.setAttribute('role','banner')
one('.es-foot')?.setAttribute('role','contentinfo')
function button(parent,name,label,content,action){
 const b=document.createElement('button')
 b.type='button'
 b.className=name
 b.setAttribute('aria-label',label)
 b.textContent=content
 b.onclick=action
 parent.append(b)
 return b
}
const nav=one('.es-nav'), search=one('.es-search')
if(nav && search){
 nav.id='elia-navigation'
 nav.setAttribute('role','navigation')
 nav.classList.add('mobile-menu')
 const menu=button(one('.es-bar>.tg-cell:last-child'),'menu od-menu-toggle','Mở menu','☰',()=>toggle(nav,menu))
 menu.setAttribute('aria-controls',nav.id)
 menu.setAttribute('aria-expanded','false')
 const find=one('.es-tools a')
 function close(){
  nav.classList.remove('open')
  search.classList.remove('open')
  for(const trigger of [find,menu]) trigger.setAttribute('aria-expanded','false')
 }
 function toggle(panel,trigger){
  const show=!panel.classList.contains('open')
  close()
  if(show){
   panel.classList.add('open')
   trigger.setAttribute('aria-expanded','true')
   if(panel===search) one('input:not([type=hidden])',search)?.focus()
  }
 }
 all('.es-tools a').forEach((a,i)=>{
  a.setAttribute('aria-label',a.textContent)
  const path=i?'M4 22a8 8 0 0 1 16 0M17 7a5 5 0 1 1-10 0a5 5 0 0 1 10 0':'M17 10a7 7 0 1 1-14 0a7 7 0 0 1 14 0M15 15l7 7'
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
  const shape=document.createElementNS(icon.namespaceURI,'path')
  for(const [key,value] of Object.entries({'aria-hidden':'true',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.6'}))icon.setAttribute(key,value)
  shape.setAttribute('d',path)
  icon.append(shape)
  a.replaceChildren(icon)
 })
 find.onclick=e=>{e.preventDefault();toggle(search,find)}
 nav.onclick=close
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})
 document.addEventListener('click',e=>{if(!e.target.closest('.es-head'))close()})
}
if(!one('.es-hero')){
 for(const a of all('.es-head a[href^="#"],.es-foot a[href^="#"]'))if(a.hash!=='#tim')a.href='/'+a.hash
}
const hero=one('.es-hero')
if(hero){
 for(const [key,sel] of Object.entries({'gioi-thieu':'.split0','noi-y':'.es-noi-y','do-boi':'.es-tabs','do-ngu':'.es-ban-chay',sale:'.es-sale','tin-tuc':'.es-blog','lien-he':'.es-foot',moi:'.es-moi','ban-chay':'.es-ban-chay','dang-ky':'.es-news'})){
  const el=one(sel)
  if(el) el.id=key
 }
 for(const rail of all('.rail')){
  const track=one('.track,.od-product-list-grid',rail)
  if(!track)continue
  const arrows=document.createElement('div')
  arrows.className='arrows'
  rail.firstElementChild.append(arrows)
  for(const dir of [-1,1])button(arrows,'',dir<0?'Xem trước':'Xem tiếp',dir<0?'←':'→',()=>{
   const stride=track.children[1].offsetLeft-track.children[0].offsetLeft
   const max=track.scrollWidth-track.clientWidth
   track.scrollTo({left:dir<0&&track.scrollLeft<2?max:dir>0&&track.scrollLeft>=max-2?0:track.scrollLeft+stride*dir,behavior:'smooth'})
  })
  new ResizeObserver(()=>arrows.hidden=track.scrollWidth<=track.clientWidth+1).observe(track)
 }
 const panel=hero.firstElementChild
 const dots=document.createElement('div')
 dots.className='dots'
 panel.append(dots)
 function slide(n){
  hero.classList.toggle('second',!!n)
  all('button',dots).forEach((b,i)=>b.classList.toggle('active',i===n))
  one('h1',hero).textContent=n?'Sắc Hè Bên Biển':'Bộ Sưu Tập Mới'
  one('.es-caption a',hero).href=n?'/product-category/do-boi':'/shop'
 }
 for(const i of [0,1]){
  button(panel,'slide '+(i?'right':''),i?'Ảnh tiếp':'Ảnh trước',i?'→':'←',()=>slide(Number(!hero.classList.contains('second'))))
  button(dots,'','Ảnh '+(i+1),'',()=>slide(i))
 }
 slide(0)
 const tabs=all('.tabbar a')
 function select(n){
  all('.es-tabs .es-list').forEach((el,i)=>el.hidden=i!==n)
  tabs.forEach((a,i)=>{a.classList.toggle('active',i===n);a.setAttribute('aria-current',String(i===n))})
 }
 tabs.forEach((a,i)=>a.onclick=e=>{e.preventDefault();select(i)})
 select(0)
 all('a[href="#do-boi"]').forEach(a=>a.addEventListener('click',()=>select(0)))
 const benefitsLine=one('.benefits p')
 if(benefitsLine)benefitsLine.append(document.createTextNode('　　 '+benefitsLine.textContent))
 if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
}
// Load alternate slides and offscreen rail items before the first swipe.
for(const img of all('.es-hero img,.track img,.logos img,.insta img')) img.loading='eager'
const compact=matchMedia('(max-width:767px)')
for(const [i,list] of all('.es-foot .es-links').entries()){
 const title=one('h3',list.previousElementSibling)
 if(!title) continue
 const label=title.textContent
 list.id='foot-links-'+i
 function render(){
  title.textContent=compact.matches?'':label
  list.hidden=compact.matches
  if(!compact.matches)return
  const toggle=button(title,'',label,label,()=>{
   list.hidden=!list.hidden
   toggle.setAttribute('aria-expanded',String(!list.hidden))
  })
  toggle.setAttribute('aria-controls',list.id)
  toggle.setAttribute('aria-expanded','false')
 }
 render()
 compact.addEventListener('change',render)
}
// Indicate the photographed color only, without implying additional variants.
const colors={84:'ca1222',97:'75944a',104:'ac487d',89:'f3d1bf',75:'efc9bb',92:'131110',81:'181718',91:'f2bc9b',86:'efe5df',93:'ecc0ad',73:'eed5c6',98:'c82835',71:'111112',90:'eed3ba',85:'141414',57:'c7132c',94:'f8cf9a',108:'f4bac8',95:'bea89a',80:'f7ddd4',106:'c7222d',61:'1972aa',76:'141414',88:'f9e4cb',105:'1b1a1a',70:'141315',87:'e5cd53',100:'dc9cc2'}
for(const card of all('.es-list article')){
 const key=one('h3 a',card)?.pathname.split('elia-')[1]
 if(colors[key]){
  const sample=document.createElement('span')
  sample.className='swatch'
  sample.setAttribute('aria-hidden','true')
  sample.style.backgroundColor='#'+colors[key]
  one('h3',card).parentElement.append(sample)
 }
 if(!card.closest('.es-sale'))continue
 const value=one('.tabular-nums',card)
 const prices=value.textContent.match(/[\d.]+/g)?.map(s=>Number(s.replaceAll('.','')))
 if(prices?.length!==2 || prices[0]>=prices[1])continue
 const saving=document.createElement('span')
 saving.className='saving'
 saving.textContent=uiText.saving+(prices[1]-prices[0]).toLocaleString('vi-VN')+' ₫'
 value.parentNode.append(saving)
}
const glyphs={
 'es-location':'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 0-6 0a3 3 0 0 0 6 0',
 'es-mail':'M2 5h20v14H2zM2 6l10 8 10-8',
 'es-hours':'M22 12a10 10 0 1 1-20 0a10 10 0 0 1 20 0M12 6v6l5 3',
 'es-support':'M3 13v-2a9 9 0 0 1 18 0v6a4 4 0 0 1-4 4h-5M3 11h4v7H5a2 2 0 0 1-2-2zM21 11h-4v7h4'
}
for(const [name,d] of Object.entries(glyphs)){
 const el=one('.'+name)
 if(!el)continue
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',d)
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.5','aria-hidden':'true'}))svg.setAttribute(k,v)
 svg.append(path)
 el.prepend(svg)
}
for(const link of all('.es-nav a')){
 if(link.pathname===location.pathname)link.setAttribute('aria-current','page')
}
function anchor(parent,url,label,style){
 const a=document.createElement('a')
 a.className=style
 a.href=url
 a.textContent=label
 parent.append(a)
 return a
}
if(hero){
 anchor(one('.es-blog>.od-section-inner'),'/tin-tuc','Xem tất cả','es-more')
 for(const el of all('.es-info a'))el.setAttribute('aria-label','Xem '+one('h3',el.closest('.es-info')).textContent)
}
for(const form of all('.silk-shop .od-commerce-facets')){
 const details=one('details',form)
 if(details && (compact.matches || (form.closest('.od-commerce-taxonomy-archive') && matchMedia('(max-width:850px)').matches)))details.open=false
 const sort=one('select[name=sort]',form)
 if(sort)sort.setAttribute('aria-label','Sắp xếp sản phẩm')
 // Match the approved numeric rating input on CMS versions with radio pills.
 const pills=one('.od-star-pills',form)
 if(details && pills){
  const group=one('[name="on_sale"]',form)?.closest('label')?.parentElement
  const submit=one('button[type="submit"]',form)
  if(group && submit && pills.closest('fieldset')){
   const field=document.createElement('label')
   field.className='flex items-center gap-2 text-sm'
   const stars=document.createElement('input')
   Object.assign(stars,{type:'number',min:'1',max:'5',name:'stars',value:one('input:checked',pills)?.value||'',className:'w-20 border border-od-border rounded px-2 py-1 text-sm bg-od-surface'})
   field.append(uiText.rating,stars)
   pills.closest('fieldset').remove()
   form.classList.remove('space-y-3');group.className='mt-3 space-y-1.5'
   group.append(field)
   submit.textContent='Áp dụng bộ lọc'
   submit.classList.add('mt-3')
   if(submit.parentElement.parentElement===form)submit.parentElement.replaceWith(submit)
  }
 }
 const rating=one('input[type=number]',form)
 if(rating?.parentElement.textContent.trim()==='★')rating.parentElement.firstChild.textContent=uiText.rating
}
const stores=one('.silk-stores')
function chooser(label,items){
 const select=document.createElement('select')
 select.setAttribute('aria-label',label)
 items.forEach(value=>select.add(new Option(value,value)))
 return select
}
if(stores){
 const places=all('.silk-store',stores)
 const city=el=>all('p',el)[1].textContent
 const pick=chooser('Tỉnh, thành phố',['Tất cả địa phương',...new Set(places.map(city))])
 one('.silk-h',stores).after(pick)
 const show=el=>{
  places.forEach(row=>row.classList.toggle('active',row===el))
  one('.silk-story h2',stores).textContent=one('h3',el).textContent
  one('.silk-story p',stores).textContent=all('p',el).map(x=>x.textContent).join(' · ')+' (minh họa)'
 }
 for(const el of places){
  el.setAttribute('role','button')
  el.tabIndex=0
  el.onclick=()=>show(el)
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();show(el)}}
 }
 pick.onchange=()=>{
  places.forEach(el=>el.hidden=pick.selectedIndex!==0 && city(el)!==pick.value)
  show(places.find(el=>!el.hidden))
 }
 pick.onchange()
}
const combo=one('.silk-combo')
if(combo){
 const target=combo.lastElementChild
 const total=document.createElement('div')
 total.className='bundle-total'
 total.setAttribute('aria-live','polite')
 one('.silk-text',target).after(total)
 const note=document.createElement('p')
 const selected=new Map()
 const progress=document.createElement('progress')
 progress.max=2
 progress.setAttribute('aria-label','Số món tối thiểu để tạo bộ')
 one('.silk-text',target).after(progress)
 const count=button(one('.silk-h',target),'silk-count','Thu gọn bộ của bạn','',()=>{
  target.classList.toggle('folded')
  refresh()
 })
 one('.silk-h',target).prepend(count)
 const money=n=>n.toLocaleString('vi-VN')+' ₫'
 let busy=false
 const add=button(target,'silk-action','Thêm bộ vào giỏ','Thêm bộ vào giỏ',async()=>{
  if(busy||selected.size<2&&!retry)return
  busy=true
  refresh()
  try{
   for(const [card,item] of selected){
    const response=await fetch('/api/public/commerce/cart/items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({variant_id:item.variant.id,qty:1})})
    if(!response.ok)throw new Error()
    selected.delete(card)
    item.reset()
   }
   location.assign('/cart')
  }catch{
   retry=true
   note.textContent=uiText.cartRetry
   busy=false
   refresh()
  }
 })
 let retry=false
 target.append(note)
 function refresh(){
  progress.value=Math.min(selected.size,2)
  count.textContent=selected.size+(selected.size<2?'/2 món ':' món ')+(target.classList.contains('folded')?'＋':'−')
  count.setAttribute('aria-expanded',String(!target.classList.contains('folded')))
  count.setAttribute('aria-label',target.classList.contains('folded')?'Mở bộ của bạn':'Thu gọn bộ của bạn')
  total.replaceChildren()
  let sum=0
  for(const item of selected.values()){
   sum+=item.variant.price_minor
   const line=document.createElement('p')
   line.textContent=item.name+' · '+(item.variant.title&&item.variant.title!=='Default'?item.variant.title:'Tiêu chuẩn')+' · '+money(item.variant.price_minor)
   total.append(line)
  }
  const result=document.createElement('strong')
  result.textContent=uiText.subtotal+money(sum)
  total.append(result)
  add.disabled=busy||selected.size<(retry?1:2)
  for(const el of all('.bundle-options :is(select,button)',combo))el.disabled=busy
 }
 refresh()
 for(const card of all('article',combo))setup(card)
 async function setup(card){
  const link=one('h3 a',card)
  const old=one('.p-4 a.block,[data-od-quick-add]',card)
  const pending=document.createElement('button')
  pending.disabled=true
  pending.className='silk-action pending-selection'
  pending.textContent=uiText.loading
  old?.replaceWith(pending)
  const restore=()=>{if(old)pending.replaceWith(old)}
  try{
   const res=await fetch(link.href)
   if(!res.ok)return restore()
   const html=new DOMParser().parseFromString(await res.text(),'text/html')
   const variants=JSON.parse(one('.od-product-variants-json',html).textContent).variants.filter(v=>v.in_stock)
   if(!variants.length)return restore()
   const controls=document.createElement('div')
   controls.className='bundle-options'
   const name=link.textContent
   const picker=chooser('Phân loại và giá '+name,[])
   variants.forEach(v=>{
    const desc=[v.option1,v.option2].filter(Boolean).join(' / ')
    const amount=money(v.price_minor)
    picker.add(new Option(desc?desc+' · '+amount:amount,v.id))
   })
   controls.append(picker)
   function reset(){toggle.textContent=uiText.choose;toggle.setAttribute('aria-pressed','false')}
   function update(){
    const v=variants[picker.selectedIndex]
    if(selected.has(card))selected.set(card,{name,variant:v,reset})
    refresh()
   }
   picker.onchange=update
   const toggle=button(controls,'silk-action','Chọn '+name,uiText.choose,()=>{
    if(selected.delete(card))reset()
    else{selected.set(card,{});toggle.textContent=uiText.unselect;toggle.setAttribute('aria-pressed','true')}
    update()
   })
   const action=pending; if(action)action.replaceWith(controls);else card.append(controls);
   update()
  }catch{restore();note.textContent=uiText.variants}
 }
}
const email=one('.es-mail a')
if(email){
 email.id='email-tu-van'
 for(const a of all('.silk-contact a[href="#email-tu-van"]'))a.href=email.href
}
for(const rail of all('.silk-page:has(.silk-clock) .es-list')){
 const track=one('.od-product-list-grid',rail)
 for(const dir of [-1,1])button(rail,'silk-step '+(dir<0?'prev':'next'),dir<0?'Sản phẩm trước':'Sản phẩm sau',dir<0?'←':'→',()=>{
  const end=track.scrollWidth-track.clientWidth
  const left=track.scrollLeft
  track.scrollTo({left:dir<0&&left<2?end:dir>0&&left>=end-2?0:left+dir*(track.clientWidth+12),behavior:'smooth'})
 })
 for(const img of all('img',track))img.loading='eager'
}
for(const thumb of all('.silk-detail .od-product-gallery button:has(img)')){
 thumb.addEventListener('click',()=>{
  if(matchMedia('(min-width:1024px)').matches)requestAnimationFrame(()=>one('.silk-detail .od-product-gallery>div:first-child img')?.click())
 })
}
for(const faq of all('.silk-faq .silk-acc')){const first=one('details',faq);if(first)first.open=true}
const articleCopy=one('.silk-post .silk-copy')
if(articleCopy){
 const picks=one('.silk-picks')
 const pivot=all('figure',articleCopy)[2]
 if(picks&&pivot){const label=document.createElement('h2');label.textContent=uiText.featured;picks.prepend(label);pivot.after(picks)}
}
for(const a of all('.silk-recent .silk-four a'))if(a.pathname===location.pathname)a.closest('.tg-cell').hidden=true
if(combo){
 const badge=document.createElement('p')
 badge.className='bundle-savings'
 one('.bundle-total',combo).before(badge)
 const updateSavings=()=>{
  let saving=0
  for(const b of all('.bundle-options [aria-pressed=true]',combo)){
   const price=one('.tabular-nums',b.closest('article'))
   const previous=one('del',price)
   if(previous)saving+=Math.max(0,Number(previous.textContent.replace(/\D/g,''))-Number(price.firstChild.textContent.replace(/\D/g,'')))
  }
  badge.textContent=saving?uiText.saving+saving.toLocaleString('vi-VN')+' ₫ so với giá gốc':''
 }
 combo.addEventListener('click',updateSavings)
}
const buy=one('.silk-detail .od-buy-box')
const benefits=one('.silk-detail .silk-offer')
if(buy&&benefits&&buy.firstElementChild)buy.children[1].after(benefits)
if(stores){
 const district=chooser('Quận, huyện',['Tất cả quận, huyện'])
 const pick=one('select',stores)
 const places=all('.silk-store',stores)
 const districts=()=>{district.replaceChildren(new Option('Tất cả quận, huyện',''));for(const row of places.filter(el=>!el.hidden)){const area=one('p',row).textContent;district.add(new Option(area,area))}}
 pick.after(district)
 districts()
 pick.addEventListener('change',districts)
 district.onchange=()=>{
  for(const el of places)el.hidden=!!((pick.selectedIndex&&all('p',el)[1].textContent!==pick.value)||(district.value&&one('p',el).textContent!==district.value))
  places.find(el=>!el.hidden)?.click()
 }
}
for(const a of all('main .silk-contact [data-od-share-href],main .silk-detail [data-od-share-href]')){
 const shape={
 Facebook:'M14 22v-9h3l.5-3H14V8c0-1 .3-1.7 1.8-1.7H18V3.1L15 3c-3 0-5 1.8-5 5v2H7v3h3v9Z',
 LinkedIn:'M3 8h4v13H3zm2-6a2 2 0 1 1 0 4 2 2 0 1 1 0-4M10 8h4v2c1-2 3-2.5 4-2.5 3 0 4 2 4 5V21h-4v-7c0-2-.5-3-2-3s-2 1-2 3v7h-4Z',
 Email:'M2 4h20v16H2zm2 2 8 6 8-6zm0 2v10h16V8l-8 6Z'
 }[a.getAttribute('aria-label')]
 if(!shape)continue
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
 const path=document.createElementNS(icon.namespaceURI,'path')
 path.setAttribute('d',shape);path.setAttribute('fill-rule','evenodd')
 icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','white');icon.setAttribute('width','21');icon.setAttribute('aria-hidden','true')
 icon.append(path);a.replaceChildren(icon);a.classList.add('silk-share-icon')
}
for(const el of all('.silk-store')){
 const locationText=one('h3',el).textContent.replace('Elia Silk ','')+', '+all('p',el).slice(0,2).map(n=>n.textContent).join(', ')
 const route=anchor(el,'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(locationText),'Chỉ đường đến khu vực ↗','location-map')
 route.target='_blank';route.rel='noopener noreferrer'
 route.addEventListener('keydown',e=>e.stopPropagation())
}
for(const rail of all('.silk-page:has(.silk-clock) .es-list')){
 const discount=Math.max(...all('article',rail).map(card=>Number(card.innerText.match(/(\d+)%/)?.[1])||0))
 if(discount)rail.dataset.sale='GIẢM ĐẾN '+discount+'%'
}
if(combo){
 const ticketLinks=one('.silk-kit .silk-links')
 const choices=all('article',combo).slice(0,3)
 if(ticketLinks&&choices.length===3){
  ticketLinks.replaceChildren()
  choices.forEach((card,i)=>{
   const name=one('h3 a',card)
   const price=one('.tabular-nums',card)
   const a=anchor(ticketLinks,name.href,['Đầm ngủ','Bralette','Đồ bơi'][i],'silk-ticket')
   const amount=document.createElement('strong')
   amount.textContent=price.firstChild.textContent.trim().replace(/\.000\s*₫/,'K')
   a.append(amount)
  })
 }
}
if(stores){
 const filter=document.createElement('input')
 filter.type='search'
 filter.placeholder='Nhập tên cửa hàng'
 filter.setAttribute('aria-label','Tìm theo tên cửa hàng')
 const fields=all('select',stores)
 fields[1].before(filter)
 const empty=document.createElement('p')
 empty.textContent=uiText.empty
 empty.hidden=true
 fields[1].after(empty)
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
 const toggleList=button(fields[0].parentElement,'silk-action reveal-locations','Hiển thị cửa hàng','Xem tất cả cửa hàng',()=>{stores.classList.toggle('locations-open');toggleList.textContent=stores.classList.contains('locations-open')?uiText.collapse:'Xem tất cả cửa hàng'})
 fields[1].after(toggleList)
 const updateStores=()=>{
  stores.classList.add('locations-open')
  toggleList.textContent=uiText.collapse
  const places=all('.silk-store',stores)
  for(const el of places){
   const [area,city]=all('p',el)
   el.hidden=!!((fields[0].selectedIndex&&fields[0].value!==city.textContent)||(fields[1].value&&fields[1].value!==area.textContent)||!normalize(el.textContent).includes(normalize(filter.value.trim())))
  }
  const current=places.find(row=>!row.hidden)
  empty.hidden=!!current
  current?.click()
 }
 filter.oninput=updateStores
 fields.forEach(f=>f.addEventListener('change',updateStores))
}
if(stores){
 const info=stores.lastElementChild
 for(const el of all('.silk-store',stores)){
  el.addEventListener('click',event=>{
   if(event.isTrusted&&!event.target.closest('a'))info.classList.add('show-store')
  })
  el.addEventListener('keydown',event=>{
   if(event.key==='Enter'||event.key===' ')info.classList.add('show-store')
  })
 }
 for(const input of all('input,select',stores))input.addEventListener('input',()=>info.classList.remove('show-store'))
}
if(stores)for(const image of all('img',stores))image.loading='eager'
if(combo){
 const more=button(combo,'silk-action more-bundle','Hiển thị các mẫu còn lại','Xem thêm 2 mẫu',()=>{
  combo.classList.remove('short-bundle')
  more.remove()
 })
 combo.querySelector(':scope > .tg-cell:nth-child(2)').before(more)
 if(all('article',combo).length===8)combo.classList.add('short-bundle')
 else more.remove()
}

for(const link of all('.od-commerce-taxonomy-archive .silk-cats a.od-cat-card')){
 if(link.pathname.replace(/\/$/,'')===location.pathname.replace(/\/$/,'')){
  link.setAttribute('aria-current','page')
 }
}
for(const choice of all('.od-commerce-taxonomy-archive .es-list .p-4 a.block')){
 choice.title=choice.textContent.trim()
}
