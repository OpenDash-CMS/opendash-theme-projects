const ui = {
  "search": "Tìm dịch vụ",
  "empty": "Chưa tìm thấy dịch vụ phù hợp.",
  "nearest": "Tìm khu vực gần nhất",
  "failed": "Không lấy được vị trí. Bạn có thể chọn khu vực trong danh sách.",
  "locating": "Đang tìm khu vực…",
  "result": "Khu vực gần nhất trong danh sách là ",
  "copied": "Đã sao chép"
}
const one=(s,root=document)=>root.querySelector(s)
const all=(s,root=document)=>Array.from(root.querySelectorAll(s))
const mobile=matchMedia('(max-width:760px)')
const icons={
 menu:'M3 5h18M3 12h18M3 19h18',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 support:'M3 16v-5a9 9 0 0 1 18 0v6q0 4-8 4M3 11h4v7H3zM17 11h4v7h-4z',
 shield:'M12 2l9 4v5q0 7-9 11Q3 18 3 11V6zM8 12l3 3 5-6',
 leaf:'M4 18Q0 6 21 3q0 21-17 15M3 22L16 9',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 1 1 16 0z',
 calendar:'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4M9 15l2 2 4-4'
}
function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d',icons[name])
 for(const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(key,value)
 svg.append(path)
 return svg
}
function button(text,action){
 const b=document.createElement('button')
 b.type='button';b.textContent=text;b.onclick=action
 return b
}
function iconButton(label,name,action){
 const b=button('',action);b.append(icon(name));b.setAttribute('aria-label',label);return b
}
for(const a of all('.tc-brand a')){
 const logo=icon('leaf')
 logo.firstChild.setAttribute('d','M2 11L11 3l5 4M5 10v10h14v-7M9 17q-2-7 8-7-1 8-8 7l5-4M20 2v6m-3-3h6')
 a.prepend(logo)
}
for(const [s,key] of Object.entries({'.tc-top':'dau-trang','.tc-book':'dat-lich','.tc-about':'gioi-thieu','.tc-services':'dich-vu','.tc-why':'ly-do','.tc-promo':'uu-dai','.tc-packages':'bang-gia','.tc-news':'cam-nang','.tc-foot':'lien-he'})){
 const e=one(s);if(e)e.id=key
}
for(const [s,names] of [['.tc-trust .tc-info',['shield','leaf','star','support']],['.tc-count .tc-info',['person','calendar','star']],['.tc-assist a',['support']]]){
 all(s).forEach((el,i)=>el.prepend(icon(names[i])))
}
const menu=one('.tc-menu')
if(menu){
 const nav=document.createElement('nav')
 nav.setAttribute('aria-label','Điều hướng chính')
 nav.id='tc-navigation'
 menu.before(nav);nav.append(menu)
 const toggle=iconButton('Menu chính','menu',()=>toggle.setAttribute('aria-expanded',String(menu.classList.toggle('is-open'))))
 toggle.className='tc-menu-toggle';toggle.setAttribute('aria-controls',nav.id);toggle.setAttribute('aria-expanded','false');one('.tc-bar').append(toggle)
 const closeMenu=()=>{menu.classList.remove('is-open');toggle.setAttribute('aria-expanded','false')}
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))closeMenu()})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('is-open')){closeMenu();toggle.focus()}})
}
for(const h of all('.tc-fh h2')){
 const list=one('.tc-links',h.closest('.tc-cell')),title=h.textContent
 function init(){
  const b=button(title,()=>{list.hidden=!list.hidden;b.setAttribute('aria-expanded',String(!list.hidden))})
  list.hidden=mobile.matches;b.setAttribute('aria-expanded','false');h.replaceChildren(mobile.matches?b:title)
 }
 init();mobile.addEventListener('change',init)
}
const dialog=document.createElement('dialog')
dialog.className='tc-dialog';document.body.append(dialog)
function show(title,...content){
 const close=button('×',()=>dialog.close());close.setAttribute('aria-label','Đóng')
 const h=document.createElement('h2');h.textContent=title
 dialog.replaceChildren(close,h,...content);dialog.setAttribute('aria-label',title);dialog.showModal()
}
dialog.onclick=e=>{if(e.target.closest('a')||e.target===dialog)dialog.close()}
const form=one('.tc-form')
if(form){
 const day=one('[name=day]',form)
 day.type='date';day.min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
 const phone=one('[name=phone]',form);phone.type='tel';phone.autocomplete='tel';phone.pattern='[+]?[0-9 ]{9,15}'
 const open=button('＋　Bấm vào đây để đặt lịch',()=>fold(!form.classList.contains('is-folded')))
 open.className='tc-open';form.before(open)
 function fold(v){form.classList.toggle('is-folded',v);open.setAttribute('aria-expanded',String(!v));open.textContent=v?'＋　Bấm vào đây để đặt lịch':'−　Thu gọn biểu mẫu'}
 fold(mobile.matches&&location.hash!=='#dat-lich');mobile.addEventListener('change',()=>fold(mobile.matches))
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href$="#dat-lich"]');if(!a)return
  fold(false)
  const title=one('h3',a.closest('.tc-pack,.tc-offer')||a)?.textContent||a.dataset.service||a.textContent
  const field=one('[name=service]',form)
  if(all('option',field).some(o=>o.value===title))field.value=title
 })
 const cards=all('.tc-five>.tc-cell'),rows=all('.tc-five')
 const tabs=all('.tc-tabs a');tabs[0]?.setAttribute('aria-current','true')
 tabs.forEach((a,i)=>a.onclick=e=>{
  e.preventDefault()
  tabs.forEach(t=>t.setAttribute('aria-current',String(t===a)))
  const visible=cards.filter(c=>!i||one('.tc-pack p',c).textContent===a.textContent)
  rows.forEach((row,j)=>{row.replaceChildren(...visible.slice(j*5,j*5+5));row.hidden=!row.childElementCount})
 })
 const searchButton=iconButton(ui.search,'search',()=>{
  const input=document.createElement('input');input.type='search';input.placeholder=ui.search;input.setAttribute('aria-label',input.placeholder)
  const results=document.createElement('div')
  function search(){
   const keys=all('option',one('[name=service]',form)).filter(o=>o.value&&o.value.toLowerCase().includes(input.value.toLowerCase()))
   results.replaceChildren(...keys.map(o=>{const a=document.createElement('a');a.href='#dat-lich';a.textContent=o.value;return a}))
   if(!keys.length)results.textContent=ui.empty
  }
  input.oninput=search;search();show(ui.search,input,results);input.focus()
 })
 one('.tc-tools p').prepend(searchButton)
 const up=iconButton('Đặt lịch dịch vụ','calendar',()=>{fold(false);one('.tc-book').scrollIntoView()})
 up.className='tc-up';document.body.append(up)
}
const head=one('header')
if(head&&one('.tc-top',head))head.before(one('.tc-top',head))
const rows=all('.tc-five')
if(rows.length){
 const packs=document.createElement('div')
 packs.className='tc-packs';rows[0].before(packs);packs.append(...rows)
 for(const a of all('.tc-pack>a')){
  a.setAttribute('aria-label',a.textContent+' '+one('h3',a.parentElement).textContent)
  a.replaceChildren(icon('calendar'))
 }
}
for(const img of all('.tc-hero img,.tc-pail img,.tc-shield img'))img.loading='eager'
const hero=one('.tc-hero')
if(hero&&one('.tc-slide',hero)){
 const dots=document.createElement('div')
 dots.className='tc-dots'
 const prev=iconButton('Vệ sinh gia đình','menu',()=>go(false))
 const next=iconButton('Vệ sinh cửa kính','menu',()=>go(true))
 prev.replaceChildren();next.replaceChildren()
 function go(second){
  hero.classList.toggle('is-second',second)
  prev.setAttribute('aria-pressed',String(!second));next.setAttribute('aria-pressed',String(second))
 }
 go(false);dots.append(prev,next);one('.od-section-inner',hero).append(dots)
}

const end=one('.tc-end .tc-cell')
if(end){
 const actions=document.createElement('div')
 actions.className='tc-quick'
 const mail=document.createElement('a')
 mail.href='mailto:hello@tinhtuom.example'
 mail.setAttribute('aria-label','Gửi email')
 const mailIcon=icon('support')
 mail.append(mailIcon)
 const booking=document.createElement('a')
 booking.href='/#dat-lich';booking.setAttribute('aria-label','Mở đặt lịch');const bookingIcon=icon('calendar')
 booking.append(bookingIcon)
 const search=one('.tc-tools button')
 actions.append(mail,booking)
 if(search){
  const trigger=iconButton(ui.search,'search',()=>search.click())
  actions.append(trigger)
 }
 end.append(actions)
}
for(const [i,el] of all('.tc-form .builder-contact-field label').entries())el.prepend(icon(['leaf','shield','calendar','star','support'][i]))
if(one('.tc-tools')){
 icons.heart='M12 21L3 12C-2 5 7 0 12 7 17 0 26 5 21 12Z'
 const tools=one('.tc-tools p'),book=one('a',tools)
 book.replaceChildren(icon('calendar'));book.setAttribute('aria-label','Đặt lịch')
 const saved=new Set(JSON.parse(sessionStorage.getItem('tc-saved')||'[]'))
 const fav=iconButton('Gói đã lưu','heart',()=>{
  const links=[...saved].map(name=>Object.assign(document.createElement('a'),{href:form?'#dat-lich':'/lien-he?service='+encodeURIComponent(name),textContent:name}))
  show('Gói đã lưu',...(links.length?links:['Chọn trái tim trên gói dịch vụ để lưu tại đây.']))
 })
 fav.dataset.count=saved.size
 book.before(iconButton('Tư vấn','support',()=>location.assign('/lien-he')),fav)
 for(const [i,c] of all('.tc-five>.tc-cell').entries()){
  const name=one('h3',c).textContent
  const save=iconButton('Lưu '+name,'heart',()=>{
   if(saved.has(name))saved.delete(name);else saved.add(name)
   sessionStorage.setItem('tc-saved',JSON.stringify([...saved]));save.setAttribute('aria-pressed',String(saved.has(name)));fav.dataset.count=saved.size
  })
  save.setAttribute('aria-pressed',String(saved.has(name)));save.className='tc-save';one('figure',c).append(save)
  if(i%5%2===1){
   const price=one('strong',c),old=price.textContent
   price.textContent=(Number.parseInt(old)*900).toLocaleString('vi-VN')+'đ'
   price.after(Object.assign(document.createElement('del'),{textContent:old}))
   price.title='Giá khi đặt hai dịch vụ'
  }
 }
 const qr=new Image();qr.src='/themes/tinh-tuom-clean/assets/checklist.png';qr.alt='Quét để lưu hướng dẫn chuẩn bị trước buổi vệ sinh'
 const footer=one('.tc-end'),box=footer.lastElementChild
 const guide=button('Quét mã xem hướng dẫn chuẩn bị',()=>show('Trước buổi vệ sinh',qr.cloneNode(), 'Cất đồ quý, dọn lối đi, báo trước khu vực cần lưu ý và kiểm tra từng phòng khi bàn giao.'))
 guide.prepend(qr);guide.className='tc-guide';box.replaceChildren(guide)
 const group=footer.children[1],iconsRow=document.createElement('div')
 iconsRow.className='tc-icons'
 for(const el of all('.tc-service img')){
  const a=document.createElement('a');a.href='/#dat-lich';a.dataset.service=one('h3',el.closest('.tc-service')).textContent;a.append(el.cloneNode());iconsRow.append(a)
 }
 group.append(iconsRow)
 const help=one('.tc-columns .tc-btn a')
 const helpIcon=icon('support')
 help.prepend(helpIcon)
}
for(const [i,meta] of all('.tc-pack p').entries()){
 const rating=document.createElement('span')
 rating.className='tc-rating'
 rating.textContent=['4.9','5.0','4.8'][i%3]+' ★'
 rating.title='Điểm đánh giá minh họa'
 meta.before(rating)
}

if(!form&&one('.tc-tools')){
 const serviceImages=["/themes/tinh-tuom-clean/assets/files/service-8.jpg", "/themes/tinh-tuom-clean/assets/files/service-9.jpg", "/themes/tinh-tuom-clean/assets/files/service-10.jpg", "/themes/tinh-tuom-clean/assets/files/service-11.jpg", "/themes/tinh-tuom-clean/assets/files/service-12.jpg", "/themes/tinh-tuom-clean/assets/files/service-13.jpg", "/themes/tinh-tuom-clean/assets/files/service-14.jpg", "/themes/tinh-tuom-clean/assets/files/service-15.jpg"]
 const searchButton=iconButton(ui.search,'search',()=>{
  const input=document.createElement('input')
  input.placeholder=ui.search
  const list=document.createElement('div')
  const links=all('.tc-columns>.tc-cell:nth-child(2) a')
  input.oninput=()=>list.replaceChildren(...links.filter(a=>a.textContent.toLowerCase().includes(input.value.toLowerCase())).map(a=>a.cloneNode(true)))
  input.oninput();show(ui.search,input,list);input.focus()
 })
 one('.tc-tools p').prepend(searchButton)
 const group=one('.tc-icons')
 all('.tc-columns>.tc-cell:nth-child(2) a').forEach((a,i)=>{
  const link=a.cloneNode(false),image=new Image()
  image.src=serviceImages[i];image.alt=a.textContent;link.append(image);group.append(link)
 })
}
for(const el of all('.tc-storyrow,.tc-newsgrid>.tc-cell:first-child,.tc-service,.tc-five>.tc-cell')){
 const a=one('h3 a',el),pic=one('picture',el)
 if(a&&pic){const dest=a.cloneNode(false);pic.before(dest);dest.append(pic)}
}
const contact=one('.cx-form')
if(contact){
 const args=new URLSearchParams(location.search),field=one('[name=service]',contact)
 const day=one('[name=day]',contact)
 day.type='date';day.min=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
 one('[name=phone]',contact).type='tel'
 if(args.has('goi'))field.selectedIndex=Number(args.get('goi'))+1
 if(args.has('service'))field.value=args.get('service')
}
for(const [i,a] of all('.cx-tabs a').entries()){
 a.setAttribute('aria-current',String(i===0))
 a.onclick=e=>{
  e.preventDefault()
  for(const b of all('.cx-tabs a'))b.setAttribute('aria-current',String(b===a))
  for(const card of all('.cx-price>.tc-cell'))card.hidden=!!i&&one('.cx-text p',card).textContent!==a.textContent
 }
}
for(const [i,a] of all('.cx-regions a').entries()){
 const coords=['106.70,10.776','106.68,10.784','106.72,10.735','106.71,10.806','106.76,10.85']
 const [x,y]=coords[i].split(',').map(Number)
 a.href='https://www.openstreetmap.org/#map=14/'+y+'/'+x
 a.target='_blank';a.rel='noopener'
}

{
 const main=document.querySelector('.aa-detail .cx-img img')
 const thumbs=document.querySelectorAll('.aa-thumbs a')
 if(main)for(const [i,thumb] of thumbs.entries()){
  if(!i)thumb.setAttribute('aria-current','true')
  thumb.onclick=e=>{
   e.preventDefault()
   const img=thumb.querySelector('img')
   main.closest('picture')?.querySelectorAll('source').forEach(s=>s.remove())
   main.removeAttribute('srcset')
   main.src=img.src
   main.alt=img.alt
   thumbs.forEach(t=>t.removeAttribute('aria-current'))
   thumb.setAttribute('aria-current','true')
  }
 }
}

{
 const plans=document.querySelector('.cx-bplans')
 if(plans)for(const [i,a] of document.querySelectorAll('.cx-tabs a').entries()){
  a.addEventListener('click',()=>{plans.hidden=i!==0;document.querySelector('.cx-bextra').hidden=i===0})
  document.querySelector('.cx-bextra').hidden=true
 }
 const controls=document.querySelector('.cx-bfilter p')
 if(controls){
  const select=document.createElement('select'),places=[...document.querySelectorAll('.cx-regions a')],cards=[...document.querySelectorAll('.cx-bpoint')]
  select.setAttribute('aria-label','Chọn khu vực')
  select.add(new Option('Tất cả khu vực',''))
  places.forEach((a,i)=>{select.add(new Option(a.textContent,String(i)));a.title='Mở bản đồ '+a.textContent; a.textContent+=' ↗'})
  select.onchange=()=>places.forEach((a,i)=>{cards[i].hidden=a.hidden=select.value!==''&&Number(select.value)!==i})
  controls.prepend(select)
 }
}
{
 const select=document.querySelector('.cx-bfilter select')
 if(select){
  const btn=document.createElement('button'),msg=document.createElement('span')
  btn.textContent=ui.nearest
  btn.type='button'
  msg.setAttribute('role','status')
  select.after(btn)
  select.parentElement.after(msg)
  const fail=()=>{msg.textContent=ui.failed}
  btn.onclick=()=>{
   if(!navigator.geolocation)return fail()
   msg.textContent=ui.locating
   navigator.geolocation.getCurrentPosition(({coords:c})=>{
    const distances=Array.from(document.querySelectorAll('.cx-regions a'),a=>{
     const [y,x]=a.hash.split('/').slice(-2).map(Number)
     return Math.hypot(y-c.latitude,(x-c.longitude)*Math.cos(c.latitude*Math.PI/180))
    })
    select.value=String(distances.indexOf(Math.min(...distances)))
    select.onchange()
    msg.textContent=ui.result+select.selectedOptions[0].textContent+'.'
   },fail,{timeout:8000})
  }
  select.addEventListener('change',()=>{msg.replaceChildren()})
 }
}
for(const img of document.querySelectorAll('.cx-bpricing img,.cc-list img'))img.loading='eager';
{
 const panel=document.querySelector('.cx-bform')
 if(panel){
  const params=new URLSearchParams(location.search)
  const booking=['goi','dat','service'].some(k=>params.has(k))
  panel.querySelector('.cx-message').hidden=booking
  panel.querySelector('.cx-form').hidden=!booking
  panel.querySelectorAll('.cx-switch a')[Number(booking)].setAttribute('aria-current','page')
  document.querySelectorAll('.cx-bfaq details,details.cx-bfaq').forEach(el=>el.open=false)
 }
}

(()=>{
 const topic=new URLSearchParams(location.search).get('chude')
 const current=Array.from(document.querySelectorAll('.cc-directory a')).find(a=>a.pathname===location.pathname&&new URL(a.href).searchParams.get('chude')===topic)
 current?.setAttribute('aria-current','page')
 const list=document.querySelector('.cx .cc-list>.tc-cell');
 if(list&&!list.querySelector('.cc-pager')){
  const rows=Array.from(list.children);
  if(topic&&current){
   const cards=rows.flatMap(row=>Array.from(row.children)).filter(card=>card.querySelector('.cc-copy')?.classList.contains('topic-'+topic))
   if(cards.length){
    rows.forEach((row,i)=>row.replaceChildren(...cards.slice(i*3,i*3+3)))
    rows.filter(row=>!row.childElementCount).forEach(row=>row.remove())
    const heading=document.createElement('h2')
    heading.className='cc-topic'
    heading.textContent=current.textContent
    list.prepend(heading)
    return
   }
  }
  const nav=document.createElement('nav');
  nav.className='cc-pager';
  nav.setAttribute('aria-label','Trang cẩm nang');
  const show=index=>{
   rows.forEach((row,i)=>row.hidden=Math.floor(i/2)!==index);
   Array.from(nav.children).forEach((btn,i)=>{
    if(i===index)btn.setAttribute('aria-current','page');
    else btn.removeAttribute('aria-current');
   });
  };
  for(let i=0;i<Math.ceil(rows.length/2);i++){
   const btn=document.createElement('button');
   btn.type='button';
   btn.textContent=String(i+1);
   btn.onclick=()=>{show(i);list.scrollIntoView({block:'start'});};
   nav.append(btn);
  }
  list.append(nav);
  show(0);
 }
 const share=document.querySelector('.cx .cc-share a');
 if(share)share.onclick=async e=>{
  e.preventDefault();
  try{await navigator.clipboard.writeText(location.href);share.textContent=ui.copied;}
  catch{window.prompt('Sao chép liên kết',location.href);}
 };
})();
{
 const row=document.querySelector('.cc-share p')
 if(row)for(const [label,path] of [['Facebook','https://www.facebook.com/sharer/sharer.php?u='],['Email','mailto:?body=']]){
  const anchor=document.createElement('a')
  anchor.href=path+encodeURIComponent(location.href)
  anchor.textContent=label
  anchor.target='_blank'
  anchor.rel='noopener noreferrer'
  row.append(anchor)
 }
}
