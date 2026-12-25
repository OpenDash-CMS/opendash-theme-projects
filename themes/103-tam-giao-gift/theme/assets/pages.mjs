const giftLabels = Object.freeze({
  "directions": "Chỉ đường ↗",
  "quote": "Yêu cầu báo giá",
  "add": "Thêm vào giỏ hàng",
  "priceLegend": "Khoảng giá (₫)",
  "filterTitle": "Bộ lọc sản phẩm",
  "officeIntro": "Tìm văn phòng gần bạn để xem mẫu, chọn chất liệu và trao đổi về bộ quà doanh nghiệp.",
  "bookingLink": "Đặt lịch tư vấn",
  "projectIntro": "Những bộ quà thực tế, từ ý tưởng và lựa chọn chất liệu đến đóng gói và giao nhận.",
  "colorLegend": "Màu sắc",
  "pageHint": "Lọc trong trang này",
  "teaserTitle": "Tư vấn quà tặng doanh nghiệp",
  "priceHint": "Giá tham khảo · Báo giá riêng theo số lượng và kỹ thuật in",
  "storyLink": "Khám phá câu chuyện",
  "contactIntro": "Đội ngũ Tâm Giao tư vấn chọn quà, thiết kế hộp và in logo theo ngân sách của doanh nghiệp.",
  "faqIntro": "Giải đáp về báo giá, thiết kế, in logo và giao quà cho doanh nghiệp.",
  "categoryLabel": "Cẩm nang quà tặng"
});
const root=document.querySelector('.gs-main');
if(root) start(root);
async function start(main){
 const tax=main.querySelector('.od-commerce-taxonomy-archive');
 if(tax){
   const head=main.querySelector('.gs-head>.od-section-inner');
   const title=tax.querySelector('header h1');
   if(!head.querySelector('h1')&&title)head.append(title);
  const nativeFilter=tax.querySelector('form');
  if(nativeFilter)nativeFilter.hidden=true;
  const slug=location.pathname.split('/').filter(Boolean).pop();
  const url=new URL('/shop',location.origin);
  url.search=location.search;
  url.searchParams.set('category',slug);
  try{
   const response=await fetch(url,{signal:AbortSignal.timeout(4500)});
   if(!response.ok)throw Error('shop');
   const doc=new DOMParser().parseFromString(await response.text(),'text/html');
   const shop=doc.querySelector('.gs-shop');
   if(!shop?.querySelector('.gs-listing'))throw Error('listing');
   const intro=doc.querySelector('.gs-head p');
   if(intro)head.append(intro);
   for(const form of shop.querySelectorAll('form')){
    if(!form.querySelector('[name=category]')){
     const hidden=document.createElement('input');
     hidden.type='hidden';hidden.name='category';hidden.value=slug;form.append(hidden);
    }
   }
   for(const a of shop.querySelectorAll('.gs-categories a'))if(a.pathname===location.pathname)a.setAttribute('aria-current','page');
   for(const a of shop.querySelectorAll('.od-pagination a')){
    const target=new URL(a.href,location.origin);target.pathname=location.pathname;target.searchParams.delete('category');a.href=target;
   }
   const page=tax.closest('.gs-page');
   tax.replaceChildren(shop);tax.classList.add('gs-tax-listing');
   page.replaceWith(tax);
  }catch{if(nativeFilter)nativeFilter.hidden=false}
 }
 initialize(main);
}
function initialize(main){
 const one=(s,e=main)=>e.querySelector(s),all=(s,e=main)=>[...e.querySelectorAll(s)];
 function el(tag,c,text){
  const e=document.createElement(tag);if(c)e.className=c;if(text)e.textContent=text;return e;
 }
 const tax=one('.od-commerce-taxonomy-archive'),list=one('.gs-listing');
 if(tax&&!list){
  const title=one('header h1',tax);
  const heading=el('h1','od-entry-title',title?.textContent.trim()||'Danh mục sản phẩm');
  if(!one('.gs-head h1'))one('.gs-head>.od-section-inner').append(heading);
  const header=one('header',tax);
  const count=one('p',header)?.textContent;
  header.remove();
  const cats=one('.gs-categories');
  const sidebar=el('div','gs-facets');
  cats.before(sidebar);sidebar.append(cats);
  const filter=one('form',tax);if(filter)sidebar.append(filter);
  if(count){const totalLabel=el('p','gs-aux',count); tax.prepend(totalLabel);}
  one('nav',tax)?.setAttribute('hidden','');
  all('.gs-categories a').forEach(a=>{if(a.pathname===location.pathname)a.setAttribute('aria-current','page')});
 }
 if(list){
  const facet=one('form[data-block-id="core/product-filters"]');
  if(facet){
   const details=one('details',facet);
   const range=el('fieldset'),controls=el('div','gs-price');
   const priceLegend=el('legend','',giftLabels.priceLegend); range.append(priceLegend,controls);
   for(const [key,label] of [['min_price','Giá từ'],['max_price','Giá đến']]){
    const input=el('input');input.type='number';input.min=0;input.name=key;input.placeholder=label;input.setAttribute('aria-label',label);
    input.value=new URLSearchParams(location.search).get(key)||'';controls.append(input);
   }
   if(details&&!one('[name=min_price]',facet))one('fieldset',details)?.after(range);
   const stars=one('input[name=stars]',facet);
   if(stars){stars.placeholder='Số sao tối thiểu';stars.setAttribute('aria-label',stars.placeholder)}
   if(location.search){const clear=el('a','gs-aux','Xóa bộ lọc');clear.href=location.pathname;facet.after(clear)}
  }
 }
 if(list||tax){
  const aside=one('.gs-facets')||one('.gs-listing>.tg-cell:first-child');
  const fold=el('details','gs-filterbox'),inner=el('div');
  const filterTitle=el('summary','',giftLabels.filterTitle); fold.append(filterTitle,inner);
  const mq=matchMedia('(max-width:767px)');
  function resize(){if(mq.matches&&!fold.isConnected){const filters=one("form details",aside);if(filters){filters.querySelector("summary")?.remove();filters.replaceWith(...filters.childNodes)}inner.append(...aside.childNodes);aside.append(fold)}else if(!mq.matches&&fold.isConnected)fold.replaceWith(...inner.childNodes)}
  resize();mq.addEventListener('change',resize);
 }
 const foldText=s=>s.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim();
 const input=one('.gs-find input[name=s]');
 if(input&&one('.gs-help')){
  const help=one('.gs-help'),groups=all('.gs-group'),offices=all('.gs-branches .gs-office');
  const message=el('p','gs-aux','Không tìm thấy kết quả phù hợp. Hãy thử từ khóa khác.');message.hidden=true;message.setAttribute('role','status');
  one('.gs-find').after(message);
  let current=0;
  if(!help)input.placeholder='Tìm theo khu vực hoặc tên văn phòng';
  const links=all('.gs-topics a');
  function filter(){
   const query=foldText(input.value);
   links.forEach((a,i)=>a.classList.toggle('is-active',!query&&current===i));
   groups.forEach((group,i)=>{
    const qs=all('details',group);
    qs.forEach(item=>item.hidden=!!query&&!foldText(item.textContent).includes(query));
    group.hidden=query?qs.every(x=>x.hidden):current!==i;
   });
   offices.forEach(x=>x.hidden=!foldText(x.textContent).includes(query));
   message.hidden=[...groups,...offices].some(x=>!x.hidden);
  }
  links.forEach((a,i)=>a.onclick=e=>{e.preventDefault();current=i;input.value='';filter();a.scrollIntoView({block:'nearest',inline:'nearest'})});
  input.addEventListener('input',filter);input.form.onsubmit=e=>{e.preventDefault();filter()};filter();
 }
 for(const a of all('.gs-post .gs-mini a'))if(a.pathname===location.pathname)a.closest('.gs-mini').hidden=true;
 const head=one('.gs-head>.od-section-inner');
 const anchor=(url,label,c='')=>{const a=el('a',c,label);a.href=url;return a};
 const button=(label,c='')=>{const b=el('button',c,label);b.type='button';return b};
 const branches=one('.gs-branches');
 if(branches){
  const offices=all('.gs-office',branches),left=branches.firstElementChild,right=branches.lastElementChild;
  const officeIntro=el('p','',giftLabels.officeIntro); head.append(officeIntro);
  const city=el('select'),kind=el('select'),search=one('.gs-find'),q=one('input[name=s]',search);
  const cities=offices.map(o=>one('.gs-tile p',o).textContent.split('|')[0].split(',').at(-1).trim().split('Tư vấn')[0].split('Xem chất')[0].trim());
  const labels=offices.map(o=>one('h3',o).textContent.trim());
  const types=labels.map(n=>n.startsWith('Văn phòng')?'Văn phòng':'Điểm hẹn');
  for(const [select,name,values] of [[city,'Tất cả tỉnh thành',cities],[kind,'Tất cả địa điểm',types]]){
   select.setAttribute('aria-label',name);select.add(new Option(name,''));
   for(const v of new Set(values))select.add(new Option(v,v));
  }
  const tools=el('div','gs-locator');tools.append(search,city,kind);branches.before(tools);
  q.placeholder='Tìm văn phòng, quận, tỉnh thành';
  const count=el('p','gs-count');count.setAttribute('role','status');left.append(count);
  const chart=el('div','gs-region'),surface=el('div','gs-surface');
  chart.append(surface,el('small','','Sơ đồ khu vực minh họa · Chọn điểm để xem chỉ đường'));
  right.replaceChildren(chart);
  const pins=offices.map((office,i)=>{
   const address=one('.gs-tile p',office),a=one('.gs-dir a',office);
   const pin=button(cities[i],'gs-pin');surface.append(pin);
   const detail=button('Xem chi tiết','gs-detail');
   const note=el('div','gs-appointment','Xem mẫu theo hẹn · Thứ 2 – Thứ 7, 8:00 – 17:30. ');
   const bookingLink=anchor('/lien-he',giftLabels.bookingLink); note.append(bookingLink);note.hidden=true;
   a.textContent=giftLabels.directions;a.parentElement.append(detail);office.append(note);
   detail.setAttribute('aria-expanded','false');
   function show(open){
    note.hidden=!open;detail.setAttribute('aria-expanded',String(open));detail.textContent=open?'Thu gọn':'Xem chi tiết';
    pin.classList.toggle('selected',open);
   }
   pin.onclick=()=>{show(true);detail.focus()};
   detail.onclick=()=>show(note.hidden);
   return pin;
  });
  function update(){
   offices.forEach((o,i)=>o.hidden=pins[i].hidden=!!((city.value&&city.value!==cities[i])||(kind.value&&kind.value!==types[i])||!foldText(o.textContent).includes(foldText(q.value))));
   const n=offices.filter(o=>!o.hidden).length;
   count.textContent=n?'Hiển thị '+n+' trên '+offices.length+' địa điểm':'Không tìm thấy địa điểm. Hãy thử khu vực khác.';
  }
  city.onchange=kind.onchange=update;q.addEventListener('input',update);q.form.onsubmit=e=>{e.preventDefault();update()};update();
 }
 const loop=one('.gs-loop'),deck=one('.gs-newsgrid .gs-deck');
 if(loop||deck){
  const area=loop||deck,lead=loop?loop.firstElementChild:one('.gs-feature');
  const tags=el('nav','gs-topnav');tags.setAttribute('aria-label','Chuyên mục');
  for(const [url,n] of [['/tin-tuc','Tất cả bài viết'],['/du-an','Dự án'],['/shop','Sản phẩm'],['/gioi-thieu','Giới thiệu'],['/lien-he','Liên hệ']]){
   const a=anchor(url,n);if(url===location.pathname)a.setAttribute('aria-current','page');tags.append(a);
  }
  one('.gs-newsgrid').before(tags);
  if(!one('p',head)){const projectIntro=el('p','',giftLabels.projectIntro); head.append(projectIntro);}
  const rail=el('div','gs-rail'),title=el('h2','gs-latest',loop?'Bài viết mới nhất':'Dự án mới nhất');
  if(deck){deck.previousElementSibling.replaceWith(title);deck.before(rail)}
  else {loop.after(title,rail)}
  const items=[...area.children].filter(x=>x!==lead);
  rail.append(...items);
  if(deck)deck.remove();
  const pages=el('div','gs-pages');rail.after(pages);
  const compact=matchMedia('(max-width:767px)');
  const show=(page)=>{
   const offset=(page-1)*3;
   items.forEach((item,i)=>item.hidden=compact.matches&&(i<offset||i>=offset+3));
   for(const b of pages.children)b.setAttribute('aria-pressed',String(+b.textContent===page));
   rail.scrollLeft=0;
  };
  for(let i=1;i<=Math.ceil(items.length/3);i++){const b=button(String(i));b.onclick=()=>show(i);pages.append(b)}
  compact.addEventListener('change',()=>show(1));show(1);
  for(const item of [lead,...items]){
   const a=one('h2 a,h3 a,.gs-more a',item);
   if(a&&!one('.gs-more',item))item.append(anchor(a.href,'Xem thêm →','gs-more'));
  }
  const sidebar=one('.gs-newsgrid>.tg-cell:last-child');
  const cta=one('.gs-cta'), parent=cta?.parentElement;
  function placeBanner(){if(cta)(compact.matches?sidebar:parent).append(cta)}
  compact.addEventListener('change',placeBanner);placeBanner();
 }
 const gallery=one('.od-product-gallery');
 if(gallery){
  const thumbs=all('[data-od-gallery-thumb]',gallery);
  if(thumbs.length>1)for(const step of [-1,1]){
   const b=button(step===1?'›':'‹','gs-arrow');b.setAttribute('aria-label',step===1?'Ảnh sau':'Ảnh trước');
   b.onclick=()=>thumbs[(thumbs.findIndex(t=>t.getAttribute('aria-current')==='true'||t.classList.contains('od-thumb-active'))+thumbs.length+step)%thumbs.length].click();
   gallery.firstElementChild.append(b);
  }
  const box=one('.od-buy-box'),hints=one('.gs-hints');
  if(box&&hints)box.querySelector('[data-od-stock]')?.after(hints);
  const cta=one('.gs-pair .gs-go');
  if(cta)cta.after(anchor('/lien-he','Liên hệ tư vấn','gs-advice'));
 }
 const first=one('.gs-help .gs-group details');
 if(first)first.open=true;
 const opening=one('.gs-post .gs-copy>p:first-child'),excerpt=one('.gs-head .od-entry-excerpt');
 if(opening&&excerpt&&foldText(opening.textContent)===foldText(excerpt.textContent))opening.hidden=true;
 const descriptions={"qua-tang-9": "Hộp gỗ sáng màu, khắc tên riêng từng người nhận.", "qua-tang-10": "Pha lê trong suốt, điểm nhấn cho bàn tiếp khách.", "qua-tang-11": "Cặp da có quai xách, đựng vừa tài liệu văn phòng.", "qua-tang-12": "Pha lê khắc biểu trưng, dành cho buổi vinh danh.", "bo-qua-tang-cao-cap": "Bộ ba phụ kiện đồng màu trong hộp quà trang nhã.", "qua-tang-14": "Da mềm, dáng gọn, có thể ép chìm tên thương hiệu.", "qua-tang-15": "Ấm và chén sứ đồng bộ, tặng khách dịp lễ Tết.", "qua-tang-16": "Vân gỗ tự nhiên làm nền cho logo khắc laser.", "qua-tang-80": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-81": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-82": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-83": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-84": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-85": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-86": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-87": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-88": "Dành cho bàn làm việc hoặc bộ quà chào đón thành viên mới.", "qua-tang-89": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-90": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-91": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-92": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-93": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-94": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-95": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-96": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-97": "Gọn gàng cho những chuyến công tác và ngày làm việc linh hoạt.", "qua-tang-98": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-99": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-100": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-101": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-102": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-103": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-104": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-105": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-106": "Lựa chọn cho chương trình khuyến khích tái sử dụng mỗi ngày.", "qua-tang-107": "Dành cho dịp ký kết và tri ân đối tác lâu năm."};
 for(const card of all('.od-product-card')){
  const title=one('h2 a,h3 a',card), description=descriptions[title?.pathname.split('/').pop()];
  if(description)title.parentElement.after(el('p','gs-description',description));
 }
 if(list){
  const facet=one('form[data-od-facets]'),colors=el('fieldset','gs-colors');
  const colorLegend=el('legend','',giftLabels.colorLegend); colors.append(colorLegend);
  const choices=[['Đen','#252932'],['Trắng','#fff'],['Vàng','#d6aa54'],['Xanh','#577d92'],['Nâu','#936044'],['Bạc','#bec5ce']];
  const cards=all('.gs-listing .od-product-card');
  const palette={"9": 2, "10": 0, "11": 4, "12": 5, "bo-qua-tang-cao-cap": 1, "14": 4, "15": 1, "16": 4, "80": 4, "81": 1, "82": 1, "83": 0, "84": 4, "85": 1, "86": 1, "87": 4, "88": 0, "89": 0, "90": 5, "91": 5, "92": 0, "93": 1, "94": 0, "95": 5, "96": 0, "97": 1, "98": 3, "99": 3, "100": 4, "101": 4, "102": 4, "103": 4, "104": 4, "105": 1, "106": 1, "107": 0};
  const group=card=>palette[one('a[href*="/product/"]',card)?.pathname.split('/').pop().replace('qua-tang-','')];
  for(const [i,[label,color]] of choices.entries()){
   if(!cards.some(c=>group(c)===i))continue;
   const mark=button('','gs-swatch');mark.style.backgroundColor=color;
   mark.setAttribute('aria-label',label+' trên trang này');mark.title=label;mark.setAttribute('aria-pressed','false');
   mark.onclick=()=>{const clear=mark.getAttribute('aria-pressed')==='true';for(const m of all('button',colors))m.setAttribute('aria-pressed',String(!clear&&m===mark));cards.forEach(c=>c.hidden=!clear&&group(c)!==i)};
   colors.append(mark);
  }
  if(colors.children.length>1){const pageHint=el('small','',giftLabels.pageHint); colors.append(pageHint);facet?.after(colors)}
 }
 const contact=()=>anchor('tel:02873001030','028 7300 1030','gs-phone');
 if(gallery){
  const quote=one('.gs-pair .gs-go'),box=one('.od-buy-box');
  if(quote&&box){
   const link=one('a',quote);
   link.textContent=giftLabels.quote;
   const qty=one('[data-od-qty]',box);
   if(qty)qty.parentElement.before(quote);
   const line=el('div','gs-hotline','Tư vấn quà tặng doanh nghiệp');
   line.append(contact());box.after(line);
  }
  const body=one('.gs-tabs .gs-copy');
  if(body){
   const more=button('Xem thêm ⌄','gs-expand');
   more.setAttribute('aria-expanded','false');
   body.classList.add('gs-folded');body.after(more);
   more.onclick=()=>{const closed=body.classList.toggle('gs-folded');more.textContent=closed?'Xem thêm ⌄':'Thu gọn ⌃';more.setAttribute('aria-expanded',String(!closed))};
  }
 }
 for(const btn of all('[data-od-quick-add]')){
  const card=btn.closest('.od-product-card'),target=card?.querySelector('a[href*="/product/"]');
  if(!target)continue;
  if(/\/(bo-qua-tang-cao-cap|qua-tang-(9|12|83|86|98|107))$/.test(target.pathname)){
   btn.replaceWith(anchor(target.href,'Xem lựa chọn →','gs-options'));
  }else{
   btn.textContent=giftLabels.add;
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
   icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
   const path=document.createElementNS(icon.namespaceURI,'path');
   path.setAttribute('d','M2 3h3l3 13h11l3-10H6M11 20a1 1 0 1 0-2 0 1 1 0 1 0 2 0M20 20a1 1 0 1 0-2 0 1 1 0 1 0 2 0');
   icon.append(path);btn.prepend(icon);
  }
 }
 if(branches){
  const cards=all('.gs-branches .gs-office');
  cards.forEach((card,i)=>one('h3',card).after(el('span','gs-type',i?'Điểm hẹn':'Văn phòng chính')));
 }
 const map=one('.gs-map>.od-section-inner');
 if(map){
  const locations=el('div','gs-locations');
  for(const office of all('.gs-showrooms .gs-office')){
   const link=one('.gs-dir a',office);
   if(link)locations.append(anchor(link.href,one('h3',office).textContent+' ↗'));
  }
  map.append(locations);
 }
 const side=one('.gs-post .gs-newsgrid>.tg-cell:last-child');
 if(side){
  const banner=one('.gs-cta');
  if(banner){
   const teaser=el('div','gs-promo');
   const teaserTitle=el('h3','',giftLabels.teaserTitle); teaser.append(teaserTitle,anchor('/lien-he','Liên hệ tư vấn →'));
   side.append(teaser);
  }
  const tags=one('.gs-chips',side),by=one('.gs-by');
  if(tags&&by){const topics=el('div','gs-chips');const tagList=one('p',tags).cloneNode(true); topics.append(tagList);by.before(topics)}
 }
 const promises=all('.gs-values .gs-tile,.gs-stores .gs-four .gs-tile,.gs-contactgrid .gs-tile');
 const icons=[
 'M4 18H2V9h3v9H4M19 9h3v9h-3zM3 9a9 9 0 0 1 18 0M20 18q0 4-8 4',
 'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4M4 16l4 4',
 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5v5',
 'M2 17V5h12v12H8M14 9h5l3 4v4h-2M6 17a2 2 0 1 0 .1 0M18 17a2 2 0 1 0 .1 0',
 'M4 3h5l1 5-3 2q2 5 7 7l2-3 5 1v5C12 23 1 12 4 3z',
 'M2 5h20v14H2zM2 5l10 8L22 5',
 'M12 2a10 10 0 1 0 .1 0M12 6v6l5 3'
 ];
 promises.forEach((item,i)=>{
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
  const path=document.createElementNS(icon.namespaceURI,'path');
  path.setAttribute('d',icons[item.closest('.gs-contactgrid')?4+i%3:i%4]);icon.append(path);item.prepend(icon);
 });
 if(gallery){
  const price=one('[data-od-price]'),qty=one('[data-od-qty]');
  if(price){const priceHint=el('small','gs-rate',giftLabels.priceHint); price.parentElement.append(priceHint);}
  if(qty){
   const note=anchor('/lien-he','Nhận báo giá cho đơn từ 100 sản phẩm →','gs-volume');
   qty.parentElement.after(note);
  }
  const advice=one('.gs-advice'),quote=one('.gs-pair .gs-go');
  if(advice&&quote)quote.after(advice);
 }
 const about=one('.gs-introduction');
 if(about){
  const intro=one('.gs-introduction .tg-cell');
  const heading=one('h2',intro),actions=one('.gs-go p',intro),story=one('.gs-story');
  if(heading&&heading.textContent.trim()==='Quà tặng doanh nghiệp'){
   heading.replaceChildren('Tâm Giao Gift',el('em','','Quà tặng doanh nghiệp'));
  }
  if(story&&actions){
   story.id='cau-chuyen';
   const storyLink=anchor('#cau-chuyen',giftLabels.storyLink); actions.prepend(storyLink);
   const facts=el('div','gs-figures');
   for(const item of all('.gs-numbers .gs-stat').slice(0,3)){const statLabel=el('span','',one('h3',item).textContent+' '+one('p',item).textContent.toLowerCase()); facts.append(statLabel);}
   one('.gs-go',story)?.before(facts);
  }
  const summaries=['Gọn nhẹ để trao tại hội thảo.','Một lời cảm ơn gửi đến đối tác.','Bộ quà chào đón thành viên mới.','Chọn theo đặc thù công việc.','Phối hộp và thiệp theo mùa.','Khắc tên, in biểu trưng theo mẫu.'];
  all('.gs-range .gs-mini p').forEach((item,i)=>{if(summaries[i]){const caption=el('small','',summaries[i]); item.append(caption);}});
  if(head&&intro){intro.prepend(...head.children);head.closest('.gs-head').hidden=true}
 }
 const contactGrid=one('.gs-contactgrid');
 if(contactGrid){
  const contactIntro=el('p','',giftLabels.contactIntro); head.append(contactIntro);
  const form=one('form',contactGrid);
  if(form){
   const names={name:'Nhập họ và tên',email:'Nhập email công việc',company:'Nhập tên doanh nghiệp',phone:'Nhập số điện thoại',date:'Ngày cần nhận',message:'Mô tả mẫu quà, cách in và địa điểm giao…'};
   for(const [n,label] of Object.entries(names)){
    const field=form.elements.namedItem(n);if(field)field.placeholder=label;
   }
   for(const [n,label,choices] of [['amount','Chọn số lượng',['Dưới 50','50 – 99','100 – 299','300 – 499','Từ 500']],['budget','Chọn ngân sách',['Dưới 200.000 ₫','200.000 – 500.000 ₫','500.000 – 1.000.000 ₫','Trên 1.000.000 ₫']]]){
    const field=form.elements.namedItem(n);
    if(!field)continue;
    const select=el('select');select.name=n;select.id=field.id;select.required=field.required;
    select.add(new Option(label,''));for(const v of choices)select.add(new Option(v,v));
    select.add(new Option('Nhập số khác','custom'));
    select.onchange=()=>{if(select.value==='custom'){select.replaceWith(field);field.focus()}};
    field.replaceWith(select);
   }
   const date=form.elements.namedItem('date');if(date)date.type='date';
  }
  const sidebar=contactGrid.lastElementChild;
  one('h2',sidebar)?.after(el('p','gs-reach','Liên hệ trực tiếp để chọn mẫu hoặc đặt lịch đến văn phòng.'));
 }
 if(about){
  const labels=[['.gs-story','Câu chuyện thương hiệu'],['.gs-values','Giá trị cốt lõi'],['.gs-why','Chúng tôi là ai'],['.gs-steps','Hành trình đơn hàng']];
  for(const [s,text] of labels)one(s+' h2')?.before(el('span','gs-eyebrow',text));
  all('.gs-stat').forEach((stat,i)=>{
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(svg.namespaceURI,'path');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   path.setAttribute('d',icons[[2,1,3,0][i]]);svg.append(path);stat.prepend(svg);
  });
 }
 if(one('.gs-help')){
  const heading=one('h1',head);
  if(heading?.textContent.trim()==='Câu hỏi thường gặp')heading.replaceChildren('Câu hỏi ',el('em','','thường gặp'));
  const faqIntro=el('p','',giftLabels.faqIntro); head.append(faqIntro);
  const symbols=['M3 7h18v14H3zM8 9V6a4 4 0 0 1 8 0v3','M2 5h20v14H2zM2 10h20M5 15h5',icons[1],icons[3],icons[0]];
  all('.gs-topics a').forEach((a,i)=>{
   const icon=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS(icon.namespaceURI,'path');
   icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
   path.setAttribute('d',symbols[i]||icons[2]);icon.append(path);a.prepend(icon);
  });
 }
 if(branches){
  const surface=one('.gs-surface'),layer=el('div','gs-mapstage'),tools=el('div','gs-zoom');
  layer.append(...surface.children);surface.append(layer,tools);
  let scale=1;
  for(const delta of [1,-1]){
   const control=button(delta===1?'+':'−');
   control.setAttribute('aria-label',delta===1?'Phóng to sơ đồ':'Thu nhỏ sơ đồ');
   control.onclick=()=>{scale=Math.min(1.4,Math.max(.8,scale+.2));layer.style.transform='scale('+scale+')'};
   tools.append(control);
  }
  const count=one('.gs-count'),pager=el('span','gs-current','1');
  pager.setAttribute('aria-current','page');pager.setAttribute('aria-label','Trang 1');count.after(pager);
 }
 if(loop){
  const item=one('.gs-loop article');
  const meta=one('.od-entry-meta',item);
  if(meta){const categoryLabel=el('span','gs-type',giftLabels.categoryLabel); meta.prepend(categoryLabel);}
  const read=one('.gs-more',item);if(read)read.classList.add('gs-read');
 }
 if(side){
  const nav=one('.od-entry-nav'),other=one('.gs-mini:not([hidden]) a',side);
  if(nav&&other&&all('a',nav).length===1&&one('a',nav).pathname!==other.pathname)nav.append(anchor(other.href,'Đọc thêm · '+other.textContent.trim(),'gs-other'));
 }
 // Detail navigation and introduction
 if(side){
  const copy=one('.gs-post .gs-copy'),title=one('.gs-head h1');
  if(copy&&title){
   const group=location.pathname.startsWith('/du-an/')?'Dự án':'Tin tức';
   const meta=el('div','gs-reading',group+'  ·  Tâm Giao Gift  ·  '+Math.ceil(copy.innerText.trim().split(/\s+/).length/210)+' phút đọc');
   title.before(meta);
   if(title.textContent.trim()==='7 tiêu chí chọn quà tặng doanh nghiệp')
    all('h2',copy).slice(7).forEach(h=>{h.textContent=h.textContent.replace(/^[89]\. /,'')});
  }
  const nav=one('.od-entry-nav');
  if(nav&&all('a',nav).length<2){
   const other=all('.gs-mini:not([hidden]) a',side).find(a=>a.textContent.trim()&&a.pathname!==location.pathname&&!all('a',nav).some(b=>a.pathname===b.pathname));
   if(other)nav.append(anchor(other.href,'Đọc thêm · '+other.textContent.trim()+' →','gs-other'));
  }
 }
 if(about){
  const photo=one('.gs-two>.tg-cell:last-child img',about);
  if(photo)about.style.setProperty('--story-photo','url("'+photo.src+'")');
  const range=one('.gs-range h2');
  if(range)range.after(anchor('/shop','Xem tất cả quà tặng →','gs-catalog-link'));
  const logos=one('.gs-logos');
  if(logos){
   const controls=el('div','gs-slide-tools');
   for(const step of [-1,1]){
    const btn=button(step<0?'←':'→');
    btn.setAttribute('aria-label',step<0?'Logo trước':'Logo tiếp theo');
    btn.onclick=()=>logos.scrollBy({left:step*135,behavior:'smooth'});
    controls.append(btn);
   }
   logos.after(controls);
  }
 }
 for(const img of all('img'))img.loading='eager';
}
