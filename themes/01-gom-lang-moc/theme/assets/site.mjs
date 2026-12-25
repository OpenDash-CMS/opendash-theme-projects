const one=(q,p=document)=>p.querySelector(q),all=(q,p=document)=>[...p.querySelectorAll(q)]
const mobile=matchMedia('(max-width:767px)')
for(const a of all('.moc-navigation a')){
 const path=location.pathname
 if(a.search&&path==='/shop'&&new URL(a.href).searchParams.get('category')===new URLSearchParams(location.search).get('category'))a.setAttribute('aria-current','true')
 if(a.hash||a.search)continue
 if(a.pathname===path||(a.pathname==='/shop'&&path.startsWith('/products/'))||(a.pathname==='/posts'&&one('.reading,.archive')))a.setAttribute('aria-current','page')
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-open]')
 if(btn){one('dialog[open]')?.close();document.getElementById(btn.dataset.open)?.showModal()}
 if(e.target.closest('a,.dismiss')||e.target.matches('dialog'))e.target.closest('dialog')?.close()
})
const hero=one('.hero')
function swipe(el,fn){
 let x,y
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
 el.addEventListener('touchend',e=>{const t=e.changedTouches[0];if(Math.abs(x-t.clientX)>Math.max(45,Math.abs(y-t.clientY)))fn()})
}
if(hero){
 const slides=all('.slide',hero)
 function turn(){
  slides.forEach(el=>el.hidden=!el.hidden)
  const n=slides[0].hidden?2:1
  one('.controls span',hero).textContent=n+' / 2'
  one('progress',hero).value=n
 }
 all('.controls button',hero).forEach(el=>el.onclick=turn)
 swipe(hero,turn)
}
const film=one('.film>div'),track=one('#men')
if(film && film.childElementCount){
 const links=all('.clay>div:first-child a:not(.pill)')
 function move(){
  const fraction=Math.min(1,Math.max(0,-track.getBoundingClientRect().top/Math.max(1,track.offsetHeight-innerHeight)))
  const dy=(film.lastElementChild.offsetTop-film.firstElementChild.offsetTop)*fraction
  film.style.transform=mobile.matches?'none':'translateY('+(-dy)+'px)'
  links.forEach((a,i)=>a.classList.toggle('active',i===Math.round(fraction*(links.length-1))))
 }
 addEventListener('scroll',move,{passive:true});addEventListener('resize',move);move()
}
for(const id of ['noi-bat','moi','song','mua','qua','xuong','tin']){
 const block=one('.home-'+id)
 if(block)block.id=id
}
for(const section of all('.home-noi-bat+.od-product-list,.home-qua+.od-product-list')){
 section.classList.add('rail')
 const row=one('.od-cols-grid',section),controls=document.createElement('div')
 if(!row)continue
 controls.className='actions'
 controls.innerHTML='<progress aria-label="Vị trí sản phẩm"></progress><a class="pill"></a><div><button aria-label="Sản phẩm trước">‹</button><button aria-label="Sản phẩm tiếp">›</button></div>'
 const link=one('.rail-link',section.previousElementSibling)
 if(link)one('a',controls).replaceWith(link)
 else one('a',controls).remove()
 section.append(controls)
 const [prev,next]=all('button',controls),bar=one('progress',controls)
 if(row.children.length<2){one('div',controls).hidden=true;bar.hidden=true;continue}
 const step=()=>row.children[1].getBoundingClientRect().left-row.children[0].getBoundingClientRect().left
 function update(){
  const last=Math.max(0,row.scrollWidth-row.clientWidth)
  prev.disabled=row.scrollLeft<2;next.disabled=row.scrollLeft>=last-2
  bar.max=last+step();bar.value=row.scrollLeft+step()
 }
 prev.onclick=()=>row.scrollBy({left:-step(),behavior:'smooth'})
 next.onclick=()=>row.scrollBy({left:step(),behavior:'smooth'})
 row.onscroll=update;addEventListener('resize',update);update()
}
const shop=one('.inside .od-commerce-shop')
if(shop){
 for(const link of all('a[href^="/product-category/"]',shop)){
  const slug=link.pathname.split('/')[2]
  if(slug)link.href='/shop?category='+slug
 }
 const heading=one('h1',shop)
 const trail=one('main .shop-cover .shop-trail')||one('main>.mast nav')
 if(trail && heading)trail.after(heading)
 if(location.search || !one('main .types a'))one('main .types')?.remove()
 const form=one(':scope>form',shop)
 const filters=one('details',form)
 const sort=one('select[name=sort]',form)
 const category=form.elements.category
 const purpose=form.elements.tag
 if(sort){
  form.id='shop-filters'
  sort.setAttribute('form',form.id)
  const label=sort.closest('label')
  label.classList.add('shop-sort')
  one(':scope>header',shop).append(label)
  sort.addEventListener('change',()=>form.requestSubmit())
 }
 if(filters){
  const priceFrom=form.elements.min_price,priceTo=form.elements.max_price
  const summary=one('summary',filters)
  summary.textContent='Bộ lọc sản phẩm'
  const panel=one('div',filters)
  panel.prepend(one('[name=q]',form).closest('label'))
  // Let the CMS restore URL values on the original selects first.
  function renderFilterChoices(){
   for(const [select,caption] of [[category,'Danh mục sản phẩm'],[purpose,'Công dụng']]){
    if(!select)continue
    const field=document.createElement('fieldset')
    const legend=document.createElement('legend')
    legend.textContent=caption
    field.append(legend)
    for(const option of select.options){
     const label=document.createElement('label')
     const radio=document.createElement('input')
     radio.type='radio'
     radio.name=select.name
     radio.value=option.value
     radio.defaultChecked=option.selected
     radio.checked=option.selected
     label.append(radio,option.textContent)
     field.append(label)
    }
    select.closest('label').replaceWith(field)
   }
  }
  if(document.readyState==='complete')renderFilterChoices()
  else window.addEventListener('DOMContentLoaded',renderFilterChoices,{once:true})
  const submit=one('button[type=submit]',form)
  submit.textContent='Áp dụng bộ lọc'
  panel.append(submit)
  filters.open=!mobile.matches||!!location.search
  mobile.addEventListener('change',()=>{filters.open=!mobile.matches||!!location.search})
  form.addEventListener('invalid',()=>{filters.open=true},true)
  const active=document.createElement('div')
  active.className='active-filters'
  const params=new URLSearchParams(location.search)
  const query=one('[name=q]',form).value.trim()
  const headerQuery=one('.moc-search [name=q]')
  if(headerQuery)headerQuery.value=query
  const represented=new Set(['page','sort'])
  function addFilter(key,label){
   represented.add(key)
   const remove=document.createElement('a')
   const rest=new URLSearchParams(params)
   rest.delete(key)
   rest.delete('page')
   remove.href=rest.size?'/shop?'+rest:'/shop'
   remove.textContent=label+' ×'
   remove.setAttribute('aria-label','Bỏ lọc '+label)
   active.append(remove)
  }
  if(query)addFilter('q','“'+query+'”')
  for(const select of [category,purpose]){
   if(select?.value)addFilter(select.name,select.selectedOptions[0].textContent)
  }
  for(const [field,label] of [[priceFrom,'Từ'],[priceTo,'Đến']]){
   if(field?.value)addFilter(field.name,label+' '+Number(field.value).toLocaleString('vi-VN')+' ₫')
  }
  if(form.elements.in_stock?.checked)addFilter('in_stock','Còn hàng')
  if(active.childElementCount){
   if(active.childElementCount>1)active.insertAdjacentHTML('beforeend','<a href="/shop">Xóa tất cả</a>')
   one(':scope>header>div',shop).append(active)
   // Keep the native filter links when any filter has no equivalent chip.
   if([...params.keys()].every(key=>represented.has(key))){
    one(':scope>[data-od-active-filters]',shop)?.remove()
   }
   one(':scope>div:has(>span)',form)?.remove()
  }
  if(!one('a[href="/shop"]',form))panel.insertAdjacentHTML('beforeend','<a href="/shop">Xóa bộ lọc</a>')
 }

}
const buy=one('.product-page .od-buy-box')
if(buy){
 const add=one('[data-od-add-to-cart]',buy)
 if(add){
  new IntersectionObserver(([entry])=>{
   buy.classList.toggle('past-actions',entry.boundingClientRect.bottom<=0)
  },{rootMargin:'0px 0px 10000px 0px'}).observe(add)
 }
 const footer=one('footer.moc-footer')
 if(footer)new IntersectionObserver(([entry])=>{
  buy.classList.toggle('at-footer',entry.isIntersecting)
 }).observe(footer)
 const sku=one('[data-od-sku]',buy)
 if(sku){
  const stockCode=()=>sku.parentElement.hidden=['','-'].includes(sku.textContent.trim())
  stockCode()
  new MutationObserver(stockCode).observe(sku,{childList:true,characterData:true,subtree:true})
 }
 const qty=one('[data-od-qty]',buy)
 if(qty)qty.setAttribute('aria-label','Số lượng')
 const row=one('.product-page .od-product-list .od-cols-grid')
 if(row){
  const controls=document.createElement('div')
  controls.className='similar-controls'
  controls.innerHTML='<button type="button" aria-label="Sản phẩm liên quan trước">‹</button><button type="button" aria-label="Sản phẩm liên quan tiếp">›</button>'
  row.before(controls)
  const [prev,next]=all('button',controls)
  function state(){
   const end=row.scrollWidth-row.clientWidth
   controls.hidden=end<2
   prev.disabled=row.scrollLeft<2
   next.disabled=row.scrollLeft>=end-2
  }
  prev.onclick=()=>row.scrollBy({left:-row.clientWidth,behavior:'smooth'})
  next.onclick=()=>row.scrollBy({left:row.clientWidth,behavior:'smooth'})
  row.addEventListener('scroll',state,{passive:true})
  new ResizeObserver(state).observe(row)
  state()
 }
}
for(const time of all('.news time')){
 const date=new Date(time.dateTime)
 if(!isNaN(date))time.textContent=date.toLocaleDateString('vi-VN')
}
// The desktop offer sits in the sticky sidebar. Resolve its lazy image
// before a mobile reader rotates to a wider layout.
const offerImage=one('.post-side .offer img[loading="lazy"]')
if(offerImage)offerImage.loading='eager'
function bindReading(){
 const contents=one('.reading .od-toc-list')
 const stamp=one('.reading .byline time')
 const body=one('.reading .od-entry-content')
 if(stamp&&body){
  const date=new Date(stamp.dateTime)
  const minutes=Math.ceil(body.innerText.trim().split(/\s+/).length/200)
  stamp.textContent=date.toLocaleDateString('vi-VN')+'　 ·　 '+minutes+' phút đọc'
 }
 bindSharing()
 if(!contents)return
 const panel=contents.closest('details')
 const links=all('a',contents)
 const sections=links.map(a=>document.getElementById(decodeURIComponent(a.hash.slice(1))))
 panel.hidden=!links.length
 const compact=matchMedia('(max-width: 900px)')
 const fit=()=>panel.open=!compact.matches
 fit()
 compact.addEventListener('change',fit)
 contents.addEventListener('click',event=>{
  if(compact.matches&&event.target.closest('a'))panel.open=false
 })
 let current=-1
 function mark(){
  let index=0
  sections.forEach((node,i)=>{if(node && node.getBoundingClientRect().top<=130)index=i})
  if(index===current||!links.length)return
  links[current]?.removeAttribute('aria-current')
  current=index
  const a=links[index]
  a.setAttribute('aria-current','location')
  if(!compact.matches&&panel.open){
   const offset=a.getBoundingClientRect().top-contents.getBoundingClientRect().top
   if(offset<0||offset+a.offsetHeight>contents.clientHeight)contents.scrollTop+=offset-contents.clientHeight/2
  }
 }
 addEventListener('scroll',mark,{passive:true})
 mark()
}
function bindSharing(){
 const url=location.origin+location.pathname
 const share=one('[data-share]')
 if(one('[data-facebook]'))one('[data-facebook]').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)
 const status=one('.share-post [role=status]')
 if(share && navigator.share){
  share.hidden=false
  share.onclick=async()=>{
   try{await navigator.share({title:one('.reading h1').textContent,url})}
   catch(e){if(e.name!=='AbortError')status.textContent='Hãy dùng nút sao chép liên kết.'}
  }
 }
 if(one('[data-copy]'))one('[data-copy]').onclick=async()=>{
  try{await navigator.clipboard.writeText(url);status.textContent='Đã sao chép liên kết'}
  catch{status.textContent=url}
 }
}
if(document.readyState==='complete')bindReading()
else addEventListener('load',bindReading,{once:true})
const season=one('#mua')
if(season && !matchMedia('(prefers-reduced-motion:reduce)').matches){
 const pan=()=>{
  const r=season.getBoundingClientRect()
  const position=mobile.matches?50:Math.min(100,Math.max(0,100*(innerHeight-r.top)/(innerHeight+r.height)))
  season.style.backgroundPosition='center '+position+'%'
 }
 addEventListener('scroll',pan,{passive:true});pan()
}

const navigation=one('.moc-navigation')
if(navigation){
 const drawer=one('[data-od-menu-drawer] .od-popup-surface',navigation)
 const lookup=one('.moc-lookup',navigation)
 if(drawer && lookup){
  const sync=()=>{if(mobile.matches)drawer.append(lookup);else navigation.append(lookup)}
  sync()
  mobile.addEventListener('change',sync)
 }
 for(const menu of all('.od-menu-sub',navigation)){
  menu.addEventListener('keydown',event=>{
   if(event.key==='Escape' && menu.open){
    event.preventDefault();event.stopPropagation();menu.open=false;one('summary',menu).focus()
   }
  })
  document.addEventListener('click',event=>{if(!menu.contains(event.target))menu.open=false})
  menu.addEventListener('focusout',event=>{if(event.relatedTarget&&!menu.contains(event.relatedTarget))menu.open=false})
 }
}
const picks=one('.shop-picks')
if(picks && one('.od-cols-grid',picks)){
 const row=one('.od-cols-grid',picks)
 const dots=document.createElement('div')
 dots.className='pick-pages'
 const cards=all('.od-product-card',row)
 let stops=[]
 function mark(){
  let index=0
  stops.forEach((stop,i)=>{if(Math.abs(stop-row.scrollLeft)<Math.abs(stops[index]-row.scrollLeft))index=i})
  all('button',dots).forEach((el,i)=>el.setAttribute('aria-current',String(i===index)))
 }
 function layout(){
  if(!cards.length)return
  const max=Math.max(0,row.scrollWidth-row.clientWidth)
  const step=cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:row.clientWidth
  const count=Math.max(1,Math.round(row.clientWidth/step))
  stops=[]
  for(let i=0;i<cards.length;i+=count)stops.push(Math.min(max,step*i))
  dots.replaceChildren()
  if(max>1)stops.forEach((stop,i)=>{
   const btn=document.createElement('button')
   btn.type='button'
   btn.setAttribute('aria-label','Nhóm sản phẩm '+(i+1))
   btn.onclick=()=>row.scrollTo({left:stop,behavior:'smooth'})
   dots.append(btn)
  })
  mark()
 }
 picks.append(dots)
 row.addEventListener('scroll',mark,{passive:true})
 new ResizeObserver(layout).observe(row)
 layout()
}
if(shop){
 const info=one('#shop-pages')
 const pager=one(':scope>nav:not([data-od-active-filters])',shop)
 if(pager&&Number(info?.dataset.total)>1){
  const current=Number(info.dataset.current),total=Number(info.dataset.total)
  const links=document.createDocumentFragment()
  function pageLink(n,text,label){
   const url=new URL(location.href)
   if(n===1)url.searchParams.delete('page')
   else url.searchParams.set('page',n)
   const a=document.createElement('a')
   a.href=url.pathname+url.search
   a.textContent=text
   a.setAttribute('aria-label',label)
   if(n===current)a.setAttribute('aria-current','page')
   links.append(a)
  }
  if(current>1)pageLink(current-1,'‹','Trang trước')
  for(let n=1;n<=total;n++){
   if(n===1||n===total||Math.abs(n-current)<=2)pageLink(n,n,'Trang '+n)
   else if(n===current-3||n===current+3)links.append('…')
  }
  if(current<total)pageLink(current+1,'›','Trang sau')
  pager.replaceChildren(links)
  pager.className='shop-pager'
  pager.setAttribute('aria-label','Phân trang sản phẩm')
 }
 const form=one('#shop-filters')
 const controls=one(':scope>header',shop)
 const button=document.createElement('button')
 button.type='button'
 button.className='open-filters'
 button.setAttribute('aria-haspopup','dialog')
 button.textContent='Lọc'
 controls.append(button)
 const sheet=document.createElement('dialog')
 sheet.className='filter-sheet'
 sheet.setAttribute('aria-labelledby','filter-title')
 sheet.innerHTML='<div><h2 id="filter-title">Bộ lọc sản phẩm</h2><button type="button" aria-label="Đóng bộ lọc" autofocus>×</button></div>'
 shop.append(sheet)
 const anchor=document.createComment('shop-filters')
 form.before(anchor)
 const details=one('details',form)
 const showFilters=()=>{
  if(!mobile.matches||sheet.open)return
  details.open=true
  sheet.append(form)
  sheet.showModal()
  sheet.scrollTop=0
 }
 button.onclick=showFilters
 one('button',sheet).onclick=()=>sheet.close()
 sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()}
 sheet.onclose=()=>{
  anchor.after(form)
  form.reset()
  details.open=!mobile.matches
 }
 form.addEventListener('invalid',showFilters,true)
 mobile.addEventListener('change',()=>{if(!mobile.matches&&sheet.open)sheet.close()})
}

const countries=all('[data-od-checkout-form] select[name=country_code]')
if(countries.length && typeof Intl.DisplayNames==='function'){
 const regions=new Intl.DisplayNames(['vi'],{type:'region'})
 for(const select of countries)for(const option of select.options){
  if(/^[A-Z]{2}$/.test(option.value)&&option.textContent.trim()===option.value)option.textContent=regions.of(option.value)
 }
}
const shippingRates=one('[data-od-shipping-rates]')
if(shippingRates){
 const localizeRates=()=>{
  for(const label of all('input[name=shipping_rate_id] + span',shippingRates)){
   if(label.textContent.trim()==='Standard shipping')label.textContent='Giao hàng tiêu chuẩn'
  }
 }
 localizeRates()
 new MutationObserver(localizeRates).observe(shippingRates,{childList:true})
}
one('.od-commerce-steps')?.setAttribute('aria-label','Các bước đặt hàng')
one('.od-commerce-step[data-active="1"]')?.setAttribute('aria-current','step')

// Keep background crops and overlays in CSS, with media selected in Studio.
function applyCovers(){
 for(const el of all('[data-cover]')){
  const src=(mobile.matches && el.dataset.compact)||el.dataset.cover
  if(!src){el.style.removeProperty('--moc-cover');continue}
  try{
   const url=new URL(src,document.baseURI)
   if(['http:','https:'].includes(url.protocol))el.style.setProperty('--moc-cover','url('+JSON.stringify(url.href)+')')
  }catch{el.style.removeProperty('--moc-cover')}
 }
}
applyCovers()
mobile.addEventListener('change',applyCovers)

const head=one('header.top')
if(head)head.id='dau-trang'
const foot=one('footer.moc-footer')
if(foot)foot.id='lien-he'
for(const link of all('.back-top[href="/#dau-trang"]'))link.setAttribute('href','#dau-trang')

// Preserve incoming links when Builder renders anchors as node IDs.
for(const [block,id] of [['process','quy-trinh'],['people','con-nguoi'],['spaces','khong-gian']]){
 const section=one('.page .od-entry-content [data-node-id="'+block+'"]')
 if(section)section.id=id
}
const supportImage=one('.contact .vase img[loading="lazy"]')
if(supportImage)supportImage.loading='eager'

for(const tag of all('.tags a'))if(tag.pathname===location.pathname)tag.setAttribute('aria-current','page')
