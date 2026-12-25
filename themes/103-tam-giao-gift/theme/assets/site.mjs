const giftLabels = Object.freeze({
  "consult": "Nhận tư vấn quà tặng",
  "close": "Đóng",
  "add": "Thêm vào giỏ hàng",
  "suffix": "Gift"
});
const one=(s,root=document)=>root.querySelector(s),all=(s,root=document)=>[...root.querySelectorAll(s)];
const paths={
gift:'M3 9h18v4H3zM5 13v9h14v-9M12 9v13M12 9C-2 8 8-6 12 9c14-1 4-15 0 0',
search:'M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 22a8 8 0 0 1 16 0',
heart:'M12 21 3 12C-2 5 7-1 12 6c5-7 14-1 9 6z',
bag:'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4',
star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
box:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5M12 12v10M7 4.5l10 5',
edit:'M3 21l2-6L17 3l4 4L9 19zM14 6l4 4M3 21h18',
check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M7 12l3 3 7-7',
truck:'M2 17V5h12v12H8M14 9h4l4 5v3h-1M5 19a2 2 0 1 0 0-4 2 2 0 1 0 0 4M18 19a2 2 0 1 0 0-4 2 2 0 1 0 0 4',
phone:'M5 2h4l1 6-3 2q2 5 7 7l2-3 6 1v4q0 4-6 2Q4 17 2 6q-1-4 3-4',
mail:'M2 5h20v14H2zM2 5l10 8L22 5'};
function icon(el,k){
 if(!el)return;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 for(const [a,v] of Object.entries({class:'tg-icon',viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.45','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true'}))svg.setAttribute(a,v);
 p.setAttribute('d',paths[k]);svg.append(p);el.prepend(svg);
}
function button(title,text,fn){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',title);b.onclick=fn;return b;
}
all('.tg-mark a').forEach(e=>icon(e,'gift'));
all('.tg-contact a').forEach((e,i)=>icon(e,i?'mail':'phone'));
for(const [s,k] of [['.tg-wish','heart'],['.tg-cart','bag'],['.tg-account a','user']])icon(one(s),k);
all('.tg-stats .tg-info,.tg-icons .tg-info,.tg-solutions .tg-info,.tg-guides .tg-info').forEach((e,i)=>icon(e,['edit','gift','truck','star','check','box','user','heart'][i%8]));
const find=one('.tg-find');
if(find){
 const toggle=button('Tìm kiếm','',()=>{find.hidden=!find.hidden;if(!find.hidden)one('input',find).focus()});
 toggle.className='tg-search';icon(toggle,'search');find.before(toggle);find.hidden=true;
 document.addEventListener('click',e=>{if(!toggle.contains(e.target)&&!find.contains(e.target))find.hidden=true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')find.hidden=true});
}
const hero=one('.tg-hero>.od-section-inner');
if(hero){
 const slides=all('figure',hero);let current=0;
 const select=n=>{current=(n+slides.length)%slides.length;slides.forEach((el,i)=>el.hidden=i!==current)};
 select(0);
 for(const step of [-1,1]){
  const b=button(step<0?'Ảnh trước':'Ảnh sau',step<0?'‹':'›',()=>select(current+step));b.className='tg-arrow';hero.append(b)
 }
}
const cards=all('.tg-products article'),tabs=all('.tg-tabs a');
function show(i){
 tabs.forEach((el,k)=>{el.classList.toggle('active',k===i);el.setAttribute('aria-pressed',k===i)});
 cards.forEach((el,k)=>el.hidden=i>0&&![[0,2,4,7],[1,2,3,6],[0,3,5,6]][i-1].includes(k));
 one('.tg-products .od-cols-grid')?.scrollTo(0,0)
}
tabs.forEach((a,i)=>{a.onclick=e=>{e.preventDefault();show(i)}});show(0);
const form=one('.tg-form');
if(form){
 const dlg=document.createElement('dialog'),title=document.createElement('h2');title.textContent=giftLabels.consult;
 dlg.className='tg-dialog';const closeButton=button(giftLabels.close,'×',()=>dlg.close());dlg.append(closeButton,title,form);document.body.append(dlg);
 all('a[href="#tu-van"]').forEach(a=>a.onclick=e=>{e.preventDefault();dlg.showModal()});
}
for(const h of all('.tg-footer h3')){
 h.tabIndex=0;h.onclick=()=>h.parentElement.classList.toggle('expanded');
 h.onkeydown=e=>{if(e.key==='Enter')h.click()}
}
all('.tg-address p').forEach((el,i)=>icon(el,['phone','mail','gift','check'][i]));
const share=one('.tg-share p');
if(share){
 const mail=one('a',share);mail.href+='&body='+encodeURIComponent(location.origin);icon(mail,'mail');mail.setAttribute('aria-label','Gửi qua email');
 paths.link='M9 15l6-6M7 11l-2 2a5 5 0 0 0 7 7l3-3M9 7l3-3a5 5 0 0 1 7 7l-2 2';
 const copy=button('Sao chép liên kết','',async()=>{await navigator.clipboard.writeText(location.origin);copy.replaceChildren();icon(copy,'check')});icon(copy,'link');share.append(copy);
 for(const [label,path,url] of [['Facebook','M14 22V13h3l1-4h-4V7q0-2 2-2h2V2h-3q-5 0-5 5v2H7v4h3v9','https://www.facebook.com/sharer/sharer.php?u='],['Telegram','M2 11 22 3l-4 18-8-6 7-7-10 6z','https://t.me/share/url?url=']]){
  paths[label]=path;const a=document.createElement('a');a.href=url+encodeURIComponent(location.origin);a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',label);icon(a,label);share.prepend(a);
 }
}
for(const b of all('.tg-products [data-od-quick-add]')){b.textContent=giftLabels.add;icon(b,'bag')}

const descriptions={"qua-tang-9": "Hộp gỗ sáng màu, khắc tên riêng từng người nhận.", "qua-tang-10": "Pha lê trong suốt, điểm nhấn cho bàn tiếp khách.", "qua-tang-11": "Cặp da có quai xách, đựng vừa tài liệu văn phòng.", "qua-tang-12": "Pha lê khắc biểu trưng, dành cho buổi vinh danh.", "bo-qua-tang-cao-cap": "Bộ ba phụ kiện đồng màu trong hộp quà trang nhã.", "qua-tang-14": "Da mềm, dáng gọn, có thể ép chìm tên thương hiệu.", "qua-tang-15": "Ấm và chén sứ đồng bộ, tặng khách dịp lễ Tết.", "qua-tang-16": "Vân gỗ tự nhiên làm nền cho logo khắc laser."};
for(const card of cards){
 const name=one('h3 a',card),text=descriptions[name?.pathname.split('/').pop()];
 if(text){const p=document.createElement('p');p.textContent=text;p.className='tg-detail';name.parentElement.after(p)}
}
for(const img of all('.tg-zone img'))img.loading='eager';
const trust=one('.tg-trust p');
if(trust){
 const labels=trust.textContent.split(/\s{2,}/);trust.replaceChildren();
 labels.forEach((s,i)=>{const span=document.createElement('span');span.textContent=s;icon(span,['check','truck','phone'][i]);trust.append(span)})
}
all('.od-brand-title').forEach(el=>{
 if(!el.textContent.endsWith(giftLabels.suffix))return;
 const tail=document.createElement('span');tail.className='tg-brand-tail';tail.textContent=giftLabels.suffix;el.textContent=el.textContent.slice(0,-giftLabels.suffix.length);el.append(tail);
});
for(const [i,label] of [[1,'Khắc logo'],[3,'Khắc 3D'],[5,'In logo']]){
 if(!cards[i])continue;
 const tag=document.createElement('span');tag.textContent=label;tag.className='tg-tag';cards[i].firstElementChild.append(tag);
}
paths.wood='M2 6q7 4 12 0t8 0M2 11q5 5 12 0t8 0M2 16q6 5 12 0t8 0';
paths.gem='M2 9l5-6h10l5 6-10 12zM2 9h20M7 3l5 18 5-18';
paths.layers='M2 8l10-6 10 6-10 6zM2 12l10 6 10-6M2 16l10 6 10-6';
paths.cup='M3 5h14v8a7 7 0 0 1-14 0zM17 7h2a3 3 0 0 1 0 6h-2M2 22h17';
all('.tg-materials p').forEach((e,i)=>icon(e,['wood','gem','layers','star','cup','box'][i]));
for(const rail of all('.tg-cats .tg-cards,.tg-products .od-cols-grid,.tg-solutions .tg-cards,.tg-custom .tg-six,.tg-projects .tg-cards,.tg-guides .tg-cards,.tg-news .tg-cards')){
 const nav=document.createElement('div'),label=document.createElement('span');
 nav.className='tg-rail-actions';
 const items=()=>[...rail.children].filter(e=>!e.hidden);
 function update(){
  const a=items();if(!a.length)return;
  label.textContent=(1+Math.round(rail.scrollLeft/(a[0].offsetWidth+14)))+' / '+a.length;
 }
 for(const dir of [-1,1]){
  nav.append(button(dir<0?'Mục trước':'Mục sau',dir<0?'‹':'›',()=>{
   let x=rail.scrollLeft+dir*(items()[0].offsetWidth+14);
   if(x<0)x=rail.scrollWidth;else if(rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2&&dir>0)x=0;
   rail.scrollTo({left:x,behavior:'smooth'});
  }));
 }
 nav.append(label);rail.after(nav);rail.addEventListener('scroll',update);tabs.forEach(a=>a.addEventListener('click',update));update();
}
