const uiLabels=Object.freeze({
  copy: 'Sao chép',
  copied: 'Đã chép',
  filters: 'Danh mục và bộ lọc',
  close: '×',
  vehicle: 'Cỡ xe · ',
  copyFailed: 'Không thể chép',
  bookPlan: 'Đặt lịch gói này',
  featured: 'Gói nổi bật',
  cart: 'Thêm vào giỏ',
  catalog: 'Phụ kiện ô tô',
  compare: 'So sánh',
})

const find=(s,el=document)=>el.querySelector(s)
const all=(s,el=document)=>Array.from(el.querySelectorAll(s))
const routes={home:'/',services:'/dich-vu',products:'/shop',price:'/bang-gia',tips:'/tin-tuc',booking:'/dich-vu#hen'}
for(const a of all('.ra-nav a,.ra-links a')){
 const path=routes[a.hash.slice(1)]
 if(path&&a.hash!=='#booking')a.href=path
}
const main=find('.rx-main')
if(main){
 for(const el of all('.ra-tools a,.ra-footer a'))if(el.hash==='#booking')el.href=routes.booking
 for(const a of all('.rx-side a'))if(a.pathname===location.pathname)a.remove()
 const title=find('h1',main)
 const tax=find('.od-commerce-taxonomy-archive')
 if(tax)category(tax)
 for(const link of all('.rx-line a')){
  link.onclick=()=>{
   const row=link.closest('.rx-line')
   const index=Array.from(row.children).indexOf(link.closest('p'))
   const field=find('[data-field=service]')
   field.value=find('.rx-line',row.closest('[role=tabpanel]')).children[index].lastChild.textContent
   field.dispatchEvent(new Event('change',{bubbles:true}))
  }
 }
 const book=find('.rx-book')
 if(book)setupBooking(book)
 const grid=find('.rx-services .rx-grid')
 if(grid){
  const filter=find('.rx-filter')
  const select=document.createElement('select')
  select.setAttribute('aria-label','Khoảng giá')
  for(const [value,label] of [['all','Tất cả mức giá'],['low','Dưới 1 triệu'],['mid','Từ 1 đến dưới 5 triệu'],['high','Từ 5 triệu']])select.add(new Option(label,value))
  const count=document.createElement('span')
  count.setAttribute('aria-live','polite')
  select.onchange=()=>{
   let n=0
   for(const card of grid.children){
    const price=Number(find('.rx-desc p',card).textContent.replace(/\D/g,''))
    card.hidden=select.value!=='all'&&select.value!==(price<1e6?'low':price<5e6?'mid':'high')
    if(!card.hidden)n++
   }
   count.replaceChildren(n+' dịch vụ')
  }
  filter.replaceChildren(count,select);select.onchange()
 }
 for(const col of all('.ra-results .ra-cell')){
  const range=document.createElement('input')
  range.type='range';range.setAttribute('aria-label',find('.ra-label',col).textContent)
  range.oninput=()=>col.style.setProperty('--split',range.value+'%')
  col.append(range)
 }
 for(const a of all('.rx-costrow a[href="#hen"],.rx-detail .rx-btn a[href="#hen"],.rx-pick a,.rx-branches a[href="#hen"]')){
  a.addEventListener('click',()=>{
   const card=a.closest('.rx-cell,.rx-costrow')
   const service=card?find('h3,h2,p a',card)?.textContent:title.textContent
   const office=find('[data-field=office]')
   if(a.closest('.rx-branches'))office.value=service
   else find('[data-field=service]').value=service
   if(a.textContent.includes(' · '))find('[data-field=vehicle]').value=a.textContent.split(' · ')[0]
   find('[data-field=service]').dispatchEvent(new Event('change',{bubbles:true}))
  })
 }
}
function setupBooking(section){
 section.id='hen'
 const form=find('form',section)
 const message=find('textarea',form)
 const group=document.createElement('div')
 group.className='rx-options'
 const fields={}
 for(const [key,name,values] of [['service','Dịch vụ',null],['vehicle','Dòng xe',['Sedan','SUV / MPV','Bán tải']],['office','Điểm tiếp nhận',['Reno Hà Nội','Reno TP.HCM']],['date','Ngày hẹn',null],['time','Giờ hẹn',['08:00','09:30','11:00','13:30','15:00','16:30']]]){
  const label=document.createElement('label')
  label.append(name)
  const input=document.createElement(values?'select':'input')
  input.dataset.field=key;input.required=true
  if(values)for(const value of values)input.add(new Option(value,value))
  else if(key==='date'){
   input.type='date'
   const now=new Date()
   input.min=new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10)
  }else input.value=find('.rx-detail')?find('h1',main).textContent:'Tư vấn chọn dịch vụ'
  fields[key]=input;label.append(input);group.append(label)
 }
 let previous=''
 function refresh(){
  const note=message.value.startsWith(previous)?message.value.slice(previous.length):message.value
  previous=Object.values(fields).map(i=>i.value).filter(Boolean).join(' · ')+'\n'
  message.value=previous+note
 }
 form.prepend(group)
 group.onchange=refresh
 form.addEventListener('submit',refresh,true)
 refresh()
 bookingDialog(section)
}
async function category(tax){
 const slug=location.pathname.split('/').filter(Boolean).pop()
 const url=new URL('/shop'+location.search,location.origin)
 url.searchParams.set('category',slug)
 try{
  const response=await fetch(url,{signal:AbortSignal.timeout(15000)})
  if(!response.ok)return
  const doc=new DOMParser().parseFromString(await response.text(),'text/html')
  const shop=find('.rx-shop',doc)
  if(!shop)return
  shop.classList.add('od-commerce-taxonomy-archive')
  if(tax.hasAttribute('data-od-shop-page'))shop.setAttribute('data-od-shop-page','')
  const heading=find('.rx-title .od-section-inner')
  const categoryTitle=find('h1',tax)
  if(categoryTitle&&!find('h1',heading))heading.append(categoryTitle)
  for(const a of all('.od-pagination a',shop)){
   const target=new URL(a.href)
   target.pathname=location.pathname;target.searchParams.delete('category');a.href=target.href
  }
  for(const form of all('form',shop)){
   if(!find('[name=category]',form)){
    const input=document.createElement('input');input.name='category';input.value=slug;input.type='hidden';form.append(input)
   }
  }
  for(const a of all('.rx-cats a',shop))if(a.pathname===location.pathname)a.setAttribute('aria-current','page')
  for(const chip of all(".od-active-filter-chip",shop))if(chip.textContent.includes("category:"))chip.remove()
  const reset=find("[data-block-id=\"core/product-active-filters\"]",shop)
  if(reset&&!find(".od-active-filter-chip",reset))reset.remove()
  const offers=find('.ra-offers',doc)
  if(offers){
   find('.rx-title').before(offers)
   for(const el of all('.ra-ticket em',offers)){
    const code=el.textContent.trim()
    const button=document.createElement('button');button.append(uiLabels.copy)
    button.onclick=async()=>{await navigator.clipboard.writeText(code);button.replaceChildren(uiLabels.copied)}
    el.append(button)
   }
  }
  setupRail(find('.rx-gallery',doc))
  tax.closest('.rx-wrap').replaceWith(shop,find('.rx-explore',doc));mobileFilters(shop)
 }catch{ /* Native CMS taxonomy remains usable without the enhanced listing. */ }
}
function mobileFilters(shop){
 const column=find('.rx-layout>.od-column',shop)
 if(!column)return
 const box=document.createElement('details')
 box.className='rx-tools'
 const summary=document.createElement('summary')
 summary.append(uiLabels.filters)
 const media=matchMedia('(max-width:800px)')
 function update(){
  if(media.matches){
   box.replaceChildren(summary,...column.childNodes)
   column.append(box)
  }else if(box.isConnected){
   summary.remove()
   box.replaceWith(...box.childNodes)
  }
 }
 update();media.addEventListener('change',update)
}
if(find('.rx-shop'))mobileFilters(find('.rx-shop'))
const specs=find('.rx-tabs .rx-copy h3:last-of-type')
if(specs?.nextElementSibling?.matches('ul')){
 const panel=all('.rx-tabs [role=tabpanel]')[1]
 if(panel)panel.prepend(specs,specs.nextElementSibling)
}

function bookingDialog(section){
 if(!window.HTMLDialogElement)return
 const modal=document.createElement('dialog')
 modal.className='rs-booking'
 modal.setAttribute('aria-label','Đặt lịch chăm xe')
 const close=document.createElement('button')
 close.type='button'
 close.textContent=uiLabels.close
 close.setAttribute('aria-label','Đóng')
 close.onclick=()=>modal.close()
 section.before(modal)
 modal.append(close,section)
 function open(){
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
 for(const link of all('a[href="#hen"]')){
  if(link.closest(".rx-detail .rx-links"))continue
  link.addEventListener('click',event=>{event.preventDefault();open()})
 }
 window.addEventListener('hashchange',()=>{if(location.hash==='#hen')open()})
 modal.onclose=()=>{if(location.hash==='#hen')history.replaceState(null,'',location.pathname+location.search)}
 if(location.hash==='#hen')open()
}
function control(label,run){
 const button=document.createElement('button')
 button.type='button'
 button.textContent=label
 button.onclick=run
 return button
}
function serviceDetails(){
 const title=find('.rx-title h1')
 const info=find('.rx-detail .rs-mark')
 if(title&&info){info.before(title);find('.rx-title').remove()}
 const links=all('.rx-detail .rx-links a')
 const vehicle=find('[data-field=vehicle]')
 const choices=links.map(a=>a.textContent.trim().split(' · '))
 function choose(index){
  links.forEach((a,i)=>a.setAttribute('aria-pressed',String(i===index)))
  const [type,price]=choices[index]
  find('.rs-price p').textContent=price
  find('.rs-size p').textContent=uiLabels.vehicle+type
  vehicle.value=type
  vehicle.dispatchEvent(new Event('change',{bubbles:true}))
 }
 links.forEach((a,i)=>{
  a.removeAttribute('href')
  const button=control(choices[i][0],()=>choose(i))
  a.replaceChildren(button)
 })
 if(links.length)choose(0)
 const cover=find('.rx-detail .rx-pic img')
 const thumbs=all('.rs-thumbs img')
 if(cover&&thumbs.length){
  let frame=cover.closest('picture')||cover
  thumbs.forEach((img,i)=>{
   const button=control('',()=>{
    const copy=(img.closest('picture')||img).cloneNode(true)
    for(const el of all('.rs-thumbs button'))el.setAttribute('aria-pressed',String(button===el))
    frame.parentElement?.replaceChildren(copy)
    frame=copy
   })
   button.setAttribute('aria-label','Xem ảnh '+(i+1))
   button.setAttribute('aria-pressed',String(!i))
   const pic=img.closest('picture')||img
   pic.before(button);button.append(pic)
  })
 }
}
if(find('.rx-detail'))serviceDetails()
for(const group of all('.rs-share')){
 const url=encodeURIComponent(location.href)
 for(const [name,path] of [['Facebook','https://www.facebook.com/sharer/sharer.php?u='],['X','https://twitter.com/intent/tweet?url='],['Email','mailto:?body=']]){
  const a=document.createElement('a')
  a.href=path+url;a.textContent=name;a.target='_blank';a.rel='noopener noreferrer'
  group.append(a)
 }
 group.append(control(uiLabels.copy,async event=>{
  const button=event.currentTarget
  try{await navigator.clipboard.writeText(location.href);button.textContent=uiLabels.copied}catch{button.textContent=uiLabels.copyFailed}
 }))
}
const article=find('.rx-post .rx-copy')
if(article){
 const size=document.createElement('select')
 size.setAttribute('aria-label','Cỡ chữ')
 for(const [label,value] of [['Cỡ chữ nhỏ','16'],['Cỡ chữ vừa','18'],['Cỡ chữ lớn','20']])size.add(new Option(label,value))
 size.onchange=()=>article.style.fontSize=size.value+'px'
 article.previousElementSibling.append(size)
}
for(const panel of all('.rx-plans [role=tabpanel]')){
 const lines=all('.rx-line',panel)
 const columns=all('p',lines[0])
 const choice=document.createElement('select')
 choice.setAttribute('aria-label','Chọn gói so sánh')
 columns.slice(1).forEach((p,i)=>choice.add(new Option(p.textContent,i+1)))
 function select(){
  for(const line of lines)Array.from(line.children).forEach((p,i)=>p.classList.toggle('rs-chosen',i===Number(choice.value)))
 }
 choice.value='3';choice.onchange=select;select()
 choice.className='rs-choice';panel.prepend(choice)
}

const services=find('.rx-services')
if(services)find('.rx-title')?.querySelector('h1')&&services.before(find('.rx-title'))
for(const rail of all('.rs-collections .rx-gallery'))setupRail(rail)
function setupRail(rail){
 if(!rail)return
 for(const img of all('img',rail))img.loading='eager'
 const dots=document.createElement('div')
 dots.className='rs-dots'
 rail.after(dots)

 function rebuild(){
  if(!rail.clientWidth)return
  const count=Math.ceil(rail.scrollWidth/rail.clientWidth)
  dots.replaceChildren()
  if(count<=1)return
  for(let i=0;i<count;i++){
   const button=control('',()=>rail.scrollTo({left:i*rail.clientWidth,behavior:'smooth'}))
   button.setAttribute('aria-label','Bộ sưu tập '+(i+1))
   dots.append(button)
  }
  rail.onscroll=()=>{
   const n=Math.round(rail.scrollLeft/(rail.scrollWidth-rail.clientWidth)*(count-1))
   Array.from(dots.children).forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===n)))
  }
  rail.onscroll()
 }
 new ResizeObserver(rebuild).observe(rail)

 rail.tabIndex=0
 rail.setAttribute('aria-label','Các bộ sưu tập')
}
for(const group of all('.rx-plans .rx-line:last-child a'))group.textContent=uiLabels.bookPlan
const plans=find('.rx-plans')
if(plans){
 for(const line of all('.rx-line:first-child',plans)){
  const star=document.createElement('span')
  star.className='rs-star'
  star.textContent=uiLabels.featured
  line.children[3]?.prepend(star)
 }
}

const productBox=find('.rx-buy .od-buy-box')
if(productBox){
 const actions=find('[data-od-add-to-cart]',productBox)?.parentElement
 const sku=find('[data-od-sku]',productBox)
 const offer=find('.rx-buy .rs-perks')
 const productLinks=find('.rx-buy .rs-codes')
 const unit=find('.rx-buy .rs-unit')
 if(actions&&offer&&productLinks&&unit){
  actions.before(offer,productLinks,unit)
  if(sku?.textContent){
   const copy=control(sku.textContent.trim(),async event=>{
    const button=event.currentTarget
    try{
     await navigator.clipboard.writeText(sku.textContent.trim())
     button.textContent=uiLabels.copied
     setTimeout(()=>{button.textContent=sku.textContent.trim()},1500)
    }catch{button.textContent=sku.textContent.trim()}
   })
   copy.setAttribute('aria-label','Sao chép mã sản phẩm '+sku.textContent.trim())
   find('p',productLinks).prepend(copy)
  }
 }
 const description=find('.rx-buy .rx-tabs .rx-copy')
 if(description&&description.textContent.length>550){
  description.classList.add('rs-summary')
  const toggle=control('Xem thêm',()=>{
   const folded=description.classList.toggle('rs-summary')
   toggle.setAttribute('aria-expanded',String(!folded))
   toggle.textContent=folded?'Xem thêm':'Thu gọn'
   if(folded)description.scrollIntoView({block:'nearest'})
  })
  toggle.className='rs-read'
  toggle.setAttribute('aria-expanded','false')
  description.after(toggle)
 }
}
for(const field of all('.rx-contact .builder-contact-field')){
 const input=find('input,textarea',field)
 const label=find('label',field)
 if(input&&label)input.placeholder=label.textContent.trim()+(input.required?' *':'')
}

if(productBox){
 for(const rail of all('.rx-buy .rs-videos,.rx-related .od-cols-grid')){
  for(const el of all('img',rail))el.loading='eager'
  setupRail(rail)
  rail.setAttribute('aria-label',rail.classList.contains('rs-videos')?'Video chăm xe':'Phụ kiện')
 }
 for(const link of all('.rs-videos a')){
  link.target='_blank'
  link.rel='noopener noreferrer'
 }
 const qty=find('[data-od-qty]',productBox)
 if(qty)qty.setAttribute('aria-label','Số lượng')
 const dockAction=find('.rs-actions a:last-child')
 if(dockAction){
  const add=find('[data-od-add-to-cart]',productBox)
  if(add){
   dockAction.lastChild.textContent=uiLabels.cart
   dockAction.addEventListener('click',event=>{
    if(add.disabled)return
    event.preventDefault()
    add.click()
   })
  }
 }
}

if(productBox){
 const crumb=find('.rx-crumb [aria-current=page]')
 if(crumb&&crumb.parentElement.children.length===3){
  const sep=crumb.previousElementSibling.cloneNode(true)
  const li=document.createElement('li')
  const shop=document.createElement('a')
  shop.textContent=uiLabels.catalog;shop.href='/shop'
  li.append(shop);crumb.before(li,sep)
 }
 const compare=find('[data-od-compare-toggle]',productBox)
 if(compare){
  const actions=document.createElement('div')
  actions.className='rs-compare'
  compare.append(uiLabels.compare)
  actions.append(compare)
  const favorite=find('[data-od-wishlist-toggle]',productBox)
  if(favorite)actions.append(favorite)
  find('.rx-buy h1').after(actions)
 }
}
