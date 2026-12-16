/* «Белая линия» — «Зуб в разрезе» */
(()=>{
const {$,$$,reduce,fine}=Kit;
Kit.hold=!reduce;
const PAGE=document.body.dataset.page;
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
const here=location.pathname.split('/').pop()||'index.html';

/* ---------- данные ---------- */
const PAGES=[['index.html','Главная'],['services.html','Услуги'],['doctors.html','Врачи'],['prices.html','Цены'],['contacts.html','Контакты']];
const DOCS=[['Мария Петрова','Терапевт, эндодонтист',12,'#E7E9FF','Терапия'],['Андрей Соколов','Хирург-имплантолог',15,'#E8FF6B','Имплантация'],['Елена Морозова','Ортодонт',9,'#FFE3EC','Ортодонтия'],['Дмитрий Ильин','Ортопед',18,'#DDF5EC','Протезирование'],['Ольга Ким','Детский стоматолог',7,'#FFF1D6','Детская'],['Степан Новиков','Гигиенист',6,'#E3F1FF','Гигиена']];
const S=[['ther','#E7E9FF','Лечение зубов','Лечим кариес и каналы под микроскопом Zeiss — сохраняем зуб даже в сложных случаях.','от 7 000 ₽',[['Лечение кариеса (пломба)','7 000–11 000 ₽'],['Лечение канала, 1 канал','14 000 ₽'],['Перелечивание канала','от 19 000 ₽'],['Художественная реставрация','15 000 ₽']],2],
['imp','#E8FF6B','Имплантация','Планируем по 3D-томограмме, ставим через навигационный шаблон — без разрезов в большинстве случаев.','от 85 000 ₽',[['Имплант Osstem (Корея)','85 000 ₽'],['Имплант Straumann (Швейцария)','135 000 ₽'],['Синус-лифтинг','от 60 000 ₽'],['Коронка на имплант','45 000 ₽']],3],
['orto','#FFE3EC','Ортодонтия','Элайнеры и брекеты для взрослых и подростков. Покажем будущую улыбку на 3D-модели.','от 180 000 ₽',[['Консультация и 3D-сканирование','2 000 ₽'],['Элайнеры, лёгкий случай','180 000 ₽'],['Элайнеры, сложный случай','320 000 ₽'],['Керамические брекеты','220 000 ₽']],4],
['hyg','#DDF5EC','Гигиена и отбеливание','Чистка раз в полгода — лучшая профилактика. Отбеливание — только после гигиены.','от 6 500 ₽',[['Профессиональная гигиена','6 500 ₽'],['Air Flow','4 000 ₽'],['Отбеливание Opalescence','28 000 ₽'],['Фторирование','2 500 ₽']],1],
['prot','#FFF1D6','Протезирование','Цифровой оттиск вместо слепочной массы. Коронки из циркония и E.max за 5 рабочих дней.','от 32 000 ₽',[['Коронка из циркония','32 000 ₽'],['Винир E.max','38 000 ₽'],['Вкладка','24 000 ₽'],['Съёмный протез','от 55 000 ₽']],0],
['kids','#E3F1FF','Детская стоматология','Первый визит — знакомство без лечения. Мультики на потолке и подарки за смелость.','от 3 000 ₽',[['Адаптационный визит','Бесплатно'],['Лечение молочного зуба','от 4 500 ₽'],['Герметизация фиссур','3 000 ₽'],['Детский приём','3 000 ₽']],5]];
const SRV=[['Консультация и план лечения','Бесплатно'],['Профессиональная гигиена','6 500 ₽'],['Лечение кариеса','от 7 000 ₽'],['Консультация имплантолога','Бесплатно'],['Консультация ортодонта','2 000 ₽'],['Детский приём','3 000 ₽']];
const TOOTH='M80 200 C70 130 100 80 140 90 C165 60 200 75 200 75 C200 75 235 60 260 90 C300 80 330 130 320 200 C315 250 300 280 290 300 C290 380 280 470 250 520 C230 530 220 480 215 420 C210 380 190 380 185 420 C180 480 170 530 150 520 C120 470 110 380 110 300 C100 280 85 250 80 200Z';
const ICON='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3c-3 0-4 3-3 7l2 9c.4 2 2.6 2 3 0l1-5c.4-1.4 1.6-1.4 2 0l1 5c.4 2 2.6 2 3 0l2-9c1-4 0-7-3-7-2 0-3 1-4 1S8 3 6 3z" fill="#fff"/></svg>';
const docCard=(d,i)=>`<article class="dc" data-c="${d[4]}"><div class="av" style="--c:${d[3]}"><span class="ex">Стаж ${d[2]} лет</span><img src="img/doc${i+1}.webp" alt="${d[0]}" loading="lazy"><button class="bk" type="button" data-book="${i}">Записаться</button></div><h3>${d[0]}</h3><p>${d[1]}</p><span class="tg2">${d[4]}</span></article>`;

/* ---------- оболочка: шапка, меню, подвал, запись ---------- */
document.body.insertAdjacentHTML('afterbegin',`<div class="hdw" id="hdw"><header class="hd"><a class="logo" href="index.html"><i>${ICON}</i>Белая линия</a>
<nav id="nv"><i class="nav-p" id="navp"></i>${PAGES.map(([h,t])=>`<a href="${h}" class="${h===here?'on':''}">${t}</a>`).join('')}</nav><span class="phn">+7 812 000-00-00</span><button class="btn" data-book>Записаться</button><button class="burger" id="bg" aria-label="Меню" aria-expanded="false"><i></i><i></i></button></header></div>
<div class="mnu" id="mnu"><nav>${PAGES.map(([h,t])=>`<a href="${h}"><span>${t}</span></a>`).join('')}</nav><p>+7 812 000-00-00<br>Санкт-Петербург, Большой пр. П.С., 00</p></div>`);
document.body.insertAdjacentHTML('beforeend',`<footer class="ft"><div class="w"><div class="ft-g"><div><b>Белая линия</b><p>Семейная стоматология в Санкт-Петербурге. Лечим без боли и без навязанных услуг.</p></div>
<div><b>Разделы</b>${PAGES.map(([h,t])=>`<a href="${h}">${t}</a>`).join('')}</div><div><b>Услуги</b><a href="services.html#imp">Имплантация</a><a href="services.html#orto">Элайнеры</a><a href="services.html#hyg">Гигиена</a><a href="services.html#kids">Детям</a></div>
<div><b>Контакты</b><p>Санкт-Петербург, Большой пр. П.С., 00</p><p>Пн–Пт 9:00–21:00, Сб 10:00–16:00</p><p>+7 812 000-00-00</p></div></div>
<a class="ft-big" href="#top" aria-label="Наверх">Белая линия</a><i class="ft-ln" id="ftln"></i>
<div class="ft-d"><span>© 2026 «Белая линия»</span><span>Демо-проект студии noise. Компания вымышленная.</span></div></div></footer>
<div class="md" id="md"><div class="md-bg" id="mdbg"></div><div class="mb" id="mb" role="dialog" aria-modal="true" aria-labelledby="mt"><button class="x" id="mx" aria-label="Закрыть">×</button><h3 id="mt">Запись на приём</h3><div class="prg"><i id="prg"></i></div><div class="stl" id="stl"><span>Услуга</span><span>Врач</span><span>Время</span><span>Контакты</span></div><div class="mc" id="mc"></div></div></div>`);

/* шапка прячется при прокрутке вниз */
const hdw=$('#hdw');let y0=0;
addEventListener('scroll',()=>{const y=scrollY;hdw.classList.toggle('off',y>y0&&y>400&&!document.documentElement.classList.contains('mnu-o'));y0=y},{passive:true});
/* «таблетка» в меню */
const navp=$('#navp'),nv=$('#nv');
const pillTo=(a,d=.5)=>a?gsap.to(navp,{x:a.offsetLeft,width:a.offsetWidth,opacity:1,duration:d,ease:'expo.out'}):gsap.to(navp,{opacity:0,duration:.3});
const navOn=()=>pillTo($('a.on',nv),0);
$$('a',nv).forEach(a=>a.addEventListener('mouseenter',()=>pillTo(a)));
nv.addEventListener('mouseleave',()=>pillTo($('a.on',nv)));
document.fonts.ready.then(navOn);addEventListener('resize',navOn);

/* мобильное меню */
const mnu=$('#mnu'),bg=$('#bg');let mOpen=false;
function menu(o){mOpen=o;document.documentElement.classList.toggle('mnu-o',o);bg.setAttribute('aria-expanded',o);
  if(o){Kit.stop();gsap.set(mnu,{visibility:'visible'});gsap.to(mnu,{clipPath:'circle(150% at calc(100% - 50px) 40px)',duration:.8,ease:'expo.inOut'});gsap.fromTo($$('nav span',mnu),{yPercent:110},{yPercent:0,duration:.9,stagger:.05,delay:.25,ease:'expo.out'})}
  else{Kit.start();gsap.to(mnu,{clipPath:'circle(0% at calc(100% - 50px) 40px)',duration:.6,ease:'expo.inOut',onComplete:()=>gsap.set(mnu,{visibility:'hidden'})})}}
bg.addEventListener('click',()=>menu(!mOpen));

/* ---------- переходы между страницами ---------- */
const pt=$('#pt'),ptp=$('#ptp');
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented)return;const h=a.getAttribute('href');
  if(a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||!/^[\w-]+\.html/.test(h))return;
  const [file,hash]=h.split('#');
  if(file===here){e.preventDefault();if(mOpen)menu(false);if(hash&&$('#'+hash))Kit.scrollTo($('#'+hash),{offset:-150});else Kit.scrollTo(0);return}
  if(reduce)return;
  e.preventDefault();
  pt.classList.remove('off');gsap.set(ptp,{strokeDashoffset:0});gsap.set('.pt-t',{opacity:1,y:0});
  gsap.fromTo(pt,{yPercent:100},{yPercent:0,duration:.65,ease:'expo.inOut',onComplete:()=>location.href=h})});
addEventListener('pageshow',e=>{if(e.persisted){gsap.set(pt,{yPercent:-100});pt.classList.add('off')}});

/* ---------- запись: 4 шага ---------- */
const md=$('#md'),mb=$('#mb'),mc=$('#mc');let B={},bOpen=false,lastF;
const DN=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];
const busy=(d,t)=>((d*7+t*13+((B.doc??0)+1)*5)%5)===0;
function step(n,dir=1){B.n=n;
  gsap.to('#prg',{scaleX:(n+1)/4,duration:.6,ease:'expo.out'});
  $$('#stl span').forEach((s,i)=>s.classList.toggle('on',i<=n));
  let h='';
  if(n===0)h=`<p class="mq2">Что нужно?</p><div class="ch">${SRV.map((s,i)=>`<button type="button" data-v="${i}" class="${B.srv===i?'on':''}">${s[0]}<small>${s[1]}</small></button>`).join('')}</div>`;
  if(n===1)h=`<p class="mq2">К какому врачу?</p><div class="ch"><button type="button" data-v="-1" class="${B.doc===-1?'on':''}">Любой свободный врач<small>быстрее всего</small></button>${DOCS.map((d,i)=>`<button type="button" data-v="${i}" class="${B.doc===i?'on':''}">${d[0]}<small>${d[1]}</small></button>`).join('')}</div><div class="nav2"><button class="btn o" type="button" data-go="0">← Назад</button></div>`;
  if(n===2){const t0=new Date();B.ds=[...Array(14)].map((_,i)=>{const d=new Date(t0);d.setDate(t0.getDate()+i+1);return d});
    h=`<p class="mq2">Когда удобно?</p><div class="dates">${B.ds.map((d,i)=>`<button type="button" data-i="${i}" ${d.getDay()===0?'disabled':''} class="${B.di===i?'on':''}">${DN[d.getDay()]}<b>${d.getDate()}</b></button>`).join('')}</div><div class="times" id="tm"></div><div class="nav2"><button class="btn o" type="button" data-go="1">← Назад</button><button class="btn" type="button" id="nx" disabled>Далее <i>→</i></button></div>`}
  if(n===3){const d=B.date;h=`<div class="sum"><b>${SRV[B.srv][0]}</b><br>${B.doc>=0?DOCS[B.doc][0]:'Любой свободный врач'}<br>${DN[d.getDay()]}, ${d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})} в ${B.t}</div>
    <form class="fb" id="bf" novalidate><input type="text" placeholder="Имя*" required autocomplete="name"><input type="tel" placeholder="Телефон*" required autocomplete="tel"><label><input type="checkbox" checked> Напомнить за день в Telegram</label></form><div class="nav2"><button class="btn o" type="button" data-go="2">← Назад</button><button class="btn" type="button" id="bgo">Записаться <i>→</i></button></div>`}
  mc.innerHTML=h;
  if(n===2)times();
  if(!reduce)gsap.from(mc.children,{x:40*dir,opacity:0,duration:.55,stagger:.05,ease:'expo.out'});
  if(!reduce&&n<2)gsap.from($$('.ch button',mc),{y:14,opacity:0,duration:.5,stagger:.025,ease:'expo.out',delay:.05})}
function times(){const T=['09:00','10:00','11:30','13:00','14:30','16:00','17:30','19:00'],tm=$('#tm');
  tm.innerHTML=B.di==null?'<p class="mq2" style="grid-column:1/-1;margin:0">Выберите дату</p>':T.map((t,j)=>`<button type="button" data-t="${t}" ${busy(B.di,j)?'disabled':''} class="${B.t===t?'on':''}">${t}</button>`).join('');
  $('#nx').disabled=!(B.di!=null&&B.t)}
mc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.go){step(+b.dataset.go,-1);return}
  if(B.n===0&&b.dataset.v){B.srv=+b.dataset.v;b.classList.add('on');setTimeout(()=>step(B.doc!=null?2:1),180);return}
  if(B.n===1&&b.dataset.v){B.doc=+b.dataset.v;b.classList.add('on');setTimeout(()=>step(2),180);return}
  if(B.n===2){if(b.dataset.i){B.di=+b.dataset.i;B.date=B.ds[B.di];B.t=null;$$('.dates button',mc).forEach(x=>x.classList.toggle('on',x===b));times();if(!reduce)gsap.from($$('#tm button'),{scale:.8,opacity:0,duration:.4,stagger:.02,ease:'back.out(2)'})}
    else if(b.dataset.t){B.t=b.dataset.t;$$('#tm button').forEach(x=>x.classList.toggle('on',x===b));$('#nx').disabled=false}
    else if(b.id==='nx')step(3);return}
  if(B.n===3&&b.id==='bgo'){let ok=true;$$('#bf [required]').forEach(i=>{const bad=!i.value.trim();i.classList.toggle('err',bad);if(bad)ok=false});
    if(!ok){if(!reduce)gsap.fromTo('#bf .err',{x:-8},{x:0,duration:.5,ease:'elastic.out(1,.3)'});return}
    const d=B.date;$('#mt').textContent='Вы записаны!';gsap.to('#prg',{scaleX:1,duration:.5});
    mc.innerHTML=`<div class="done"><svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="48"/><path id="okp" d="M28 49 L42 63 L69 35"/></svg><p>Ждём вас ${d.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})} в ${B.t}.<br>Администратор позвонит, чтобы подтвердить визит.</p><button class="btn" type="button" id="cl" style="margin-top:24px">Отлично</button></div>`;
    $('#cl').onclick=closeB;
    if(!reduce){const p=$('#okp'),L=p.getTotalLength();gsap.fromTo('.done circle',{scale:0,transformOrigin:'center'},{scale:1,duration:.7,ease:'back.out(2)'});gsap.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,duration:.6,delay:.3,ease:'power2.out'})}}});
function openB(pre){B={};if(pre)Object.assign(B,pre);bOpen=true;lastF=document.activeElement;$('#mt').textContent='Запись на приём';
  if(mOpen)menu(false);md.classList.add('op');Kit.stop();
  step(B.srv!=null?(B.doc!=null?2:1):0);
  if(!reduce){gsap.to('#mdbg',{opacity:1,duration:.4});gsap.fromTo(mb,{y:80,opacity:0,scale:.96},{y:0,opacity:1,scale:1,duration:.8,ease:'expo.out'})}else gsap.set('#mdbg',{opacity:1});
  $('#mx').focus({preventScroll:true})}
function closeB(){if(!bOpen)return;bOpen=false;
  const done=()=>{md.classList.remove('op');Kit.start();lastF&&lastF.focus&&lastF.focus({preventScroll:true})};
  if(reduce)return done();
  gsap.to('#mdbg',{opacity:0,duration:.35});gsap.to(mb,{y:60,opacity:0,duration:.35,ease:'power2.in',onComplete:done})}
document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(!b)return;e.preventDefault();const v=b.dataset.book;
  openB(!v?null:v.startsWith('s')?{srv:+v.slice(1)}:{doc:+v})});
$('#mx').onclick=closeB;$('#mdbg').onclick=closeB;
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(bOpen)closeB();else if(mOpen)menu(false)});

/* ---------- контент страниц ---------- */
if(PAGE==='home'){
  $('#srvg').innerHTML=S.map((s,i)=>`<a class="sc" href="services.html#${s[0]}" style="--c:${s[1]}"><span class="n">0${i+1}<span class="ar">↗</span></span><h3>${s[2]}</h3><p>${s[3]}</p><span class="pr">${s[4]}</span></a>`).join('');
  $('#docs').innerHTML=DOCS.slice(0,4).map(docCard).join('');
  const R=[['Боялась стоматологов с детства. Здесь впервые лечила зуб и не почувствовала укол. Мария — волшебница.','Наталья','лечение кариеса'],
  ['Поставил два импланта. Андрей заранее показал 3D-план и посчитал всё до рубля. Никаких «доплат».','Игорь','имплантация'],
  ['Водим сюда сына — он сам просится к «доктору Оле», потому что там мультики на потолке.','Анна и Марк','детский приём'],
  ['Элайнеры за 10 месяцев. Удобно, что контроль можно проходить раз в 6 недель.','Дарья','элайнеры'],
  ['Записался онлайн в 23:00, утром уже был на приёме. Объяснили всё по-русски, без спешки.','Павел','консультация'],
  ['Сделали гигиену и отбеливание перед свадьбой. Чувствительности не было вообще.','Милана','отбеливание']];
  const rv=R.map(([t,n,s])=>`<article class="rc"><span class="s">★★★★★</span><p>${t}</p><div><b>${n}</b><br><small>${s}</small></div></article>`).join('');
  $('#rv1').innerHTML=rv;$('#rv2').innerHTML=rv;
  $$('.wc').forEach((c,i)=>c.style.setProperty('--i',i));
}
if(PAGE==='services'){
  $('#list').innerHTML=S.map(([id,c,h,p,,L],i)=>`<article class="sv" id="${id}"><div class="sv-v" style="--c:${c}"><span class="nm">0${i+1} / 06</span><span class="big">0${i+1}</span><svg viewBox="0 0 400 560" aria-hidden="true"><path d="${TOOTH}"/></svg></div><div class="sv-c"><h2>${h}</h2><p>${p}</p><ul>${L.map(([a,b])=>`<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul><button class="btn" type="button" data-book="s${[2,3,4,1,0,5][i]}" data-mag>Записаться <i>→</i></button></div></article>`).join('');
  $$('#tabs a').forEach(a=>a.dataset.offset=-150);
  /* зубная арка */
  const arch=$('#arch'),UP=[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28],LO=[48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];
  const pos=(k,low)=>{const th=Math.PI*(.96-k*.92/15);return{x:50+43*Math.cos(th),y:low?54+44*Math.sin(th):46-44*Math.sin(th),r:low?(th*180/Math.PI-90):(90-th*180/Math.PI)}};
  arch.insertAdjacentHTML('beforeend',[...UP.map((n,k)=>[n,pos(k,0)]),...LO.map((n,k)=>[n,pos(k,1)])].map(([n,p])=>`<button type="button" data-n="${n}" data-r="${p.r.toFixed(1)}" style="left:${p.x.toFixed(2)}%;top:${p.y.toFixed(2)}%" aria-pressed="false" aria-label="Зуб ${n}">${n}</button>`).join(''));
  const tb=$$('button',arch);tb.forEach(b=>gsap.set(b,{rotation:+b.dataset.r}));
  const sel=new Set(),tp={v:0};
  function sum(){const k=sel.size,v=(85000+45000)*k*(k>=4?.9:1);$('#tn').textContent=k;
    gsap.to(tp,{v,duration:reduce?0:.8,ease:'power3.out',overwrite:true,onUpdate:()=>$('#tp').textContent=fmt(tp.v)});
    gsap.to('#td',{scale:k>=4?1:0,duration:reduce?0:.5,ease:k>=4?'back.out(3)':'power2.in'})}
  arch.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=b.dataset.n;
    sel.has(n)?sel.delete(n):sel.add(n);const on=sel.has(n);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
    if(!reduce)gsap.fromTo(b,{scale:on?1.35:.8},{scale:1,duration:.6,ease:'elastic.out(1,.4)'});sum()});
  $('#tclr').addEventListener('click',()=>{sel.clear();tb.forEach(b=>{b.classList.remove('on');b.setAttribute('aria-pressed',false)});sum()});
}
if(PAGE==='doctors'){
  const cats=['Все',...new Set(DOCS.map(d=>d[4]))],fl=$('#fl'),flp=$('#flp');
  fl.insertAdjacentHTML('beforeend',cats.map((c,i)=>`<button type="button" class="${i?'':'on'}">${c}</button>`).join(''));
  $('#docs').innerHTML=DOCS.map(docCard).join('');
  const chip=(b,d)=>gsap.to(flp,{x:b.offsetLeft,y:b.offsetTop,width:b.offsetWidth,height:b.offsetHeight,duration:d??.5,ease:'expo.out'});
  const chipOn=()=>chip($('button.on',fl),0);document.fonts.ready.then(chipOn);addEventListener('resize',chipOn);
  fl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('on'))return;
    $$('button',fl).forEach(x=>x.classList.toggle('on',x===b));chip(b);const c=b.textContent,cards=$$('.dc');
    const apply=()=>{cards.forEach(x=>x.hidden=!(c==='Все'||x.dataset.c===c));const vis=cards.filter(x=>!x.hidden);
      if(!reduce)gsap.fromTo(vis,{y:50,opacity:0,rotate:2},{y:0,opacity:1,rotate:0,duration:.8,stagger:.07,ease:'expo.out'});ScrollTrigger.refresh()};
    reduce?apply():gsap.to(cards.filter(x=>!x.hidden),{y:-20,opacity:0,duration:.25,stagger:.03,onComplete:apply})});
}
if(PAGE==='prices'){
  const P={'Диагностика':[['Консультация и план лечения','0'],['Прицельный снимок','1 500'],['Ортопантомограмма','3 000'],['3D-томограмма (КТ)','7 500']],
  'Терапия':[['Лечение кариеса','7 000–11 000'],['Лечение канала (1 канал)','14 000'],['Перелечивание канала','от 19 000'],['Временная пломба','2 000']],
  'Гигиена':[['Профессиональная гигиена','6 500'],['Air Flow','4 000'],['Отбеливание Opalescence','28 000'],['Детская чистка','3 500']],
  'Хирургия и имплантация':[['Удаление зуба простое','5 000'],['Удаление зуба мудрости','от 12 000'],['Имплант Osstem','85 000'],['Имплант Straumann','135 000'],['Синус-лифтинг','от 60 000'],['Костная пластика','от 40 000']],
  'Протезирование':[['Коронка металлокерамика','22 000'],['Коронка цирконий','32 000'],['Винир E.max','38 000'],['Коронка на имплант','45 000']],
  'Ортодонтия':[['Элайнеры, лёгкий случай','180 000'],['Элайнеры, сложный случай','320 000'],['Брекеты металлические','150 000'],['Ретейнер','15 000']]};
  let mode=0;const pl=$('#pl');
  const price=p=>p==='0'?'Бесплатно':mode?p.replace(/\d[\d ]*\d|\d/g,m=>fmt(Math.ceil(+m.replace(/\s/g,'')/60)*10))+' ₽/мес':p+' ₽';
  pl.innerHTML=Object.entries(P).map(([g,L],gi)=>`<div class="pg${gi<2?' op':''}" data-g="${gi}"><button class="pg-h" type="button" aria-expanded="${gi<2}">${g}<small>${L.length} позиций</small><i></i></button><div class="pg-b"><div class="pg-in">${L.map(([n,p])=>`<div class="prw" data-n="${n.toLowerCase()}" data-p="${p}"><span>${n}</span><b>${price(p)}</b></div>`).join('')}</div></div></div>`).join('');
  const groups=$$('.pg',pl);
  function tog(g,o,a=true){g.classList.toggle('op',o);$('.pg-h',g).setAttribute('aria-expanded',o);const b=$('.pg-b',g);
    if(reduce||!a){b.style.height=o?'auto':'0';return}
    gsap.fromTo(b,{height:b.offsetHeight},{height:o?'auto':0,duration:.6,ease:'expo.inOut',onComplete:()=>ScrollTrigger.refresh()});
    if(o)gsap.from($$('.prw:not([hidden])',g),{x:-20,opacity:0,duration:.5,stagger:.04,ease:'expo.out',delay:.1})}
  pl.addEventListener('click',e=>{const h=e.target.closest('.pg-h');if(h){const g=h.parentElement;tog(g,!g.classList.contains('op'))}});
  const q=$('#q');
  function draw(){const v=q.value.trim().toLowerCase();let any=0;$('.srch').classList.toggle('has',!!v);
    const rx=v?new RegExp('('+v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'):null;
    groups.forEach((g,gi)=>{let k=0;$$('.prw',g).forEach(r=>{const hit=!v||r.dataset.n.includes(v);r.hidden=!hit;if(hit)k++;
      const sp=$('span',r),t=sp.textContent;sp.innerHTML=rx?t.replace(rx,'<mark>$1</mark>'):t});
      g.hidden=!k;if(k)any=1;if(v&&k&&!g.classList.contains('op'))tog(g,true,false);if(!v)tog(g,gi<2,false)});
    $('#none').hidden=!!any;ScrollTrigger.refresh()}
  q.addEventListener('input',draw);$('#qx').addEventListener('click',()=>{q.value='';draw();q.focus()});
  const tg=$('#tg'),tgp=$('#tgp');const pill=(b,d)=>gsap.to(tgp,{x:b.offsetLeft-5,width:b.offsetWidth,duration:d??.5,ease:'expo.out'});
  const pillOn=()=>pill($('button.on',tg),0);document.fonts.ready.then(pillOn);addEventListener('resize',pillOn);
  tg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('on'))return;$$('button',tg).forEach(x=>x.classList.toggle('on',x===b));pill(b);mode=+b.dataset.m;
    const bs=$$('.prw b',pl);bs.forEach(x=>x.textContent=price(x.parentElement.dataset.p));
    if(!reduce)gsap.fromTo(bs.filter(x=>x.offsetParent),{yPercent:70,opacity:0},{yPercent:0,opacity:1,duration:.5,stagger:.012,ease:'expo.out'})});
}
if(PAGE==='contacts'){
  const H=[['Понедельник','9:00–21:00'],['Вторник','9:00–21:00'],['Среда','9:00–21:00'],['Четверг','9:00–21:00'],['Пятница','9:00–21:00'],['Суббота','10:00–16:00'],['Воскресенье','выходной']];
  const now=new Date(),wd=(now.getDay()+6)%7,h=now.getHours();
  $('#hr').innerHTML=H.map(([d,t],i)=>`<span class="${i===wd?'now':''}">${d}</span><span class="${i===wd?'now':''}">${t}</span>`).join('');
  const open=wd<5?h>=9&&h<21:wd===5?h>=10&&h<16:false;
  if(!open){$('#op').classList.add('cl');$('#op em').textContent='Сейчас закрыто — запишитесь онлайн'}
  $('#f').addEventListener('submit',e=>{e.preventDefault();let ok=true;$$('#f [required]').forEach(i=>{const b=!i.value.trim();i.classList.toggle('err',b);if(b)ok=false});
    if(!ok){if(!reduce)gsap.fromTo('#f .err',{x:-8},{x:0,duration:.5,ease:'elastic.out(1,.3)'});return}
    e.target.hidden=true;const o=$('#ok');o.hidden=false;ScrollTrigger.refresh();
    if(!reduce){gsap.from('.ok-c',{scale:0,rotate:-90,duration:.8,ease:'back.out(2)'});gsap.from($$('.ok h3, .ok p'),{y:30,opacity:0,duration:.8,stagger:.08,delay:.15,ease:'expo.out'})}});
}

/* ---------- reduced motion: всё статично ---------- */
if(reduce){pt.classList.add('off');gsap.set('#mk',{scaleX:1});return}

/* ---------- вход на страницу ---------- */
const HOME=PAGE==='home';
let hs;
if(HOME){hs=new SplitText('#ht',{type:'words',mask:'words'});gsap.set(hs.words,{yPercent:110});gsap.set('#mk',{scaleX:0});gsap.set('#hph',{clipPath:'inset(100% 0 0 0 round 32px)'});gsap.set('#hph img',{scale:1.3})}
else if($('#pht')){hs=new SplitText('#pht',{type:'words,chars',mask:'chars'});gsap.set(hs.chars,{yPercent:110})}
gsap.set('.hu',{y:30,opacity:0});gsap.set('#hdw',{yPercent:-160});
Kit.stop();
const PL=ptp.getTotalLength();
const tl=gsap.timeline();
if(HOME){gsap.set(ptp,{strokeDasharray:PL,strokeDashoffset:PL});gsap.set('.pt-t',{opacity:0,y:16});
  tl.to(ptp,{strokeDashoffset:0,duration:1.4,ease:'power2.inOut'}).to('.pt-t',{opacity:1,y:0,duration:.6,ease:'expo.out'},.6)
    .to(ptp,{fill:'#fff',duration:.35},'-=.1').to({},{duration:.15})}
else{gsap.set(ptp,{strokeDasharray:PL,strokeDashoffset:0});tl.to({},{duration:.1})}
tl.to(pt,{yPercent:-100,duration:.9,ease:'expo.inOut'})
  .add(()=>{Kit.start();Kit.release();intro()},'-=.45')
  .add(()=>{pt.classList.add('off');gsap.set(ptp,{fill:'none'})});
function intro(){const t=gsap.timeline();
  t.to('#hdw',{yPercent:0,duration:1,ease:'expo.out'},0);
  if(HOME)t.to(hs.words,{yPercent:0,duration:1.2,stagger:.06,ease:'expo.out'},0)
    .to('#mk',{scaleX:1,duration:.9,ease:'expo.inOut'},.75)
    .to('#hph',{clipPath:'inset(0% 0 0 0 round 32px)',duration:1.4,ease:'expo.inOut'},.2).to('#hph img',{scale:1,duration:2,ease:'expo.out'},.4);
  else if(hs)t.to(hs.chars,{yPercent:0,duration:1.1,stagger:.025,ease:'expo.out'},0);
  t.to('.hu',{y:0,opacity:1,duration:1.1,stagger:.08,ease:'expo.out'},.35);
  if(PAGE==='contacts')mapIn();
}

Kit.ready(()=>{
/* фото в герое — лёгкий 3D-наклон за мышью */
if(HOME&&fine){const ph=$('#hph'),rx=gsap.quickTo(ph,'rotationX',{duration:.6}),ry=gsap.quickTo(ph,'rotationY',{duration:.6});gsap.set(ph,{transformPerspective:900});
  ph.addEventListener('mousemove',e=>{const r=ph.getBoundingClientRect();ry((e.clientX-r.left)/r.width*10-5);rx(-((e.clientY-r.top)/r.height*10-5))});
  ph.addEventListener('mouseleave',()=>{rx(0);ry(0)})}

if(HOME){
/* ---------- СИГНАТУРА: зуб раскладывается на слои ---------- */
const thr=$('#thr');thr.innerHTML=`<path d="${[...Array(22)].map((_,k)=>`M160 ${320+k*18} L240 ${334+k*18}`).join('')}"/>`;
const ST=[['Зуб в разрезе','Листайте — разберём зуб по слоям и покажем, что мы лечим на каждом.',''],
['Эмаль','Самая твёрдая ткань тела. Бережём её гигиеной раз в полгода и безопасным отбеливанием.','Гигиена от 6 500 ₽'],
['Дентин','Здесь живёт кариес. Лечим под микроскопом и восстанавливаем форму художественной реставрацией.','Лечение от 7 000 ₽'],
['Пульпа','Нерв и сосуды зуба. Каналы проходим под микроскопом Zeiss — сохраняем зуб даже в сложных случаях.','Канал от 14 000 ₽'],
['Корень','Держит зуб в кости. Если его не спасти — это не приговор.',''],
['Имплант','Титановый корень по 3D-шаблону и коронка из циркония. Гарантия 15 лет — в договоре.','Под ключ от 130 000 ₽']];
let cur=0;const ann=$('#ann'),antx=$('#antx'),lis=$$('#anl li');
function setStep(i){if(i===cur)return;cur=i;ann.textContent='0'+i;lis.forEach((l,k)=>l.classList.toggle('on',k===i-1));
  const [h,p,pr]=ST[i];antx.innerHTML=`<h2 class="an-h">${h}</h2><p class="an-p">${p}</p><span class="an-pr">${pr}</span>`;
  gsap.fromTo(antx.children,{y:24,opacity:0},{y:0,opacity:1,duration:.6,stagger:.05,ease:'expo.out'});gsap.fromTo(ann,{yPercent:40,opacity:0},{yPercent:0,opacity:1,duration:.6,ease:'expo.out'})}
gsap.set('#tIm',{y:520,opacity:0});gsap.set('#tBadge',{scale:0,svgOrigin:'330 60'});
const L=['#tEn','#tDe','#tPu','#tRoot'];
const at=gsap.timeline({defaults:{ease:'power2.inOut'},onUpdate:()=>{const t=at.time();setStep(t<2?0:t<3.5?1:t<4.5?2:t<5.5?3:t<6.5?4:5)},
  scrollTrigger:{trigger:'#anp',start:'top top',end:()=>'+='+innerHeight*3.6,pin:true,scrub:.5,invalidateOnRefresh:true}});
at.to('#anh',{opacity:0,duration:.5},.2)
  .to('#tEn',{y:-190,duration:1.5},1).to('#tDe',{y:-95,duration:1.5},1).to('#tRoot',{y:150,duration:1.5},1).to('#tsh',{scaleX:.7,svgOrigin:'200 560',duration:1.5},1)
  .to(L.slice(1),{opacity:.25,duration:.5},2.6)
  .to('#tEn',{opacity:.25,duration:.4},3.5).to('#tDe',{opacity:1,duration:.4},3.5)
  .to('#tDe',{opacity:.25,duration:.4},4.5).to('#tPu',{opacity:1,duration:.4},4.5)
  .to('#tPu',{opacity:.25,duration:.4},5.5).to('#tRoot',{opacity:1,duration:.4},5.5)
  .to('#tRoot',{y:700,rotation:12,svgOrigin:'200 400',opacity:0,duration:1,ease:'power2.in'},6.5)
  .to(['#tPu','#tDe'],{opacity:0,duration:.6},6.5).to('#tEn',{opacity:1,duration:.5},6.6)
  .to('#tIm',{y:0,opacity:1,duration:1.2,ease:'power3.out'},6.8)
  .fromTo(thr,{y:0},{y:-108,duration:2,ease:'none'},6.8)
  .to('#tEn',{y:0,duration:1,ease:'power3.in'},7.8)
  .to('#tsh',{scaleX:1,svgOrigin:'200 560',duration:1},7.8)
  .to('#tBadge',{scale:1,rotation:-8,svgOrigin:'330 60',duration:.6,ease:'back.out(3)'},8.9)
  .to({},{duration:.6},9.5);
/* 3D-модель (js/tooth3d.js) читает это состояние каждый кадр */
const TS=window.TS||(window.TS={ex:0,en:1,de:1,pu:1,ro:1,out:0,imp:0,cap:0,crn:0,rot:0});
at.to(TS,{rot:1,duration:10.1,ease:'none'},0)
  .to(TS,{ex:1,duration:1.5},1)
  .to(TS,{de:.14,pu:.14,ro:.14,duration:.5},2.6)
  .to(TS,{en:.14,de:1,duration:.4},3.5)
  .to(TS,{de:.14,pu:1,duration:.4},4.5)
  .to(TS,{pu:.14,ro:1,duration:.4},5.5)
  .to(TS,{out:1,duration:1,ease:'power2.in'},6.5)
  .to(TS,{de:0,pu:0,duration:.6},6.5)
  .to(TS,{en:0,crn:1,duration:.6},6.6)
  .to(TS,{imp:1,duration:1.2,ease:'power3.out'},6.8)
  .to(TS,{cap:1,duration:1,ease:'power3.in'},7.8);

/* ---------- услуги: заливка из точки курсора ---------- */
$$('.sc').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')}));
ScrollTrigger.batch('.sc',{start:'top 90%',once:true,onEnter:b=>gsap.from(b,{y:80,rotate:2,opacity:0,duration:1.1,stagger:.08,ease:'expo.out'})});

/* ---------- почему: карточки складываются в стопку ---------- */
const wc=$$('.wc');
wc.forEach((c,i)=>{if(i===wc.length-1)return;
  gsap.to(c,{scale:1-(wc.length-1-i)*.04,ease:'none',scrollTrigger:{trigger:wc[i+1],start:'top bottom',end:()=>'top '+(110+(i+1)*18)+'px',scrub:true,invalidateOnRefresh:true}})});
gsap.from(wc.map(c=>c.firstElementChild),{yPercent:60,opacity:0,duration:1.2,ease:'expo.out',stagger:.1,scrollTrigger:{trigger:'.wy',start:'top 80%'}});

/* ---------- врачи ---------- */
ScrollTrigger.batch('.dc',{start:'top 90%',once:true,onEnter:b=>gsap.from(b,{y:90,rotate:-3,opacity:0,duration:1.2,stagger:.09,ease:'expo.out'})});

/* ---------- CTA: белая линия-улыбка ---------- */
const cl=$('#ctal'),CL=cl.getTotalLength();gsap.set(cl,{strokeDasharray:CL,strokeDashoffset:CL});
gsap.to(cl,{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'#cta',start:'top 85%',end:'bottom 70%',scrub:true}});
}

if(PAGE==='services'){
  const tabs=$$('#tabs a'),tp=$('#tabsp'),ti=$('.tabs-in');
  const tab=(a,d)=>{tabs.forEach(x=>x.classList.toggle('on',x===a));gsap.to(tp,{x:a.offsetLeft,width:a.offsetWidth,duration:d??.5,ease:'expo.out'});
    if(ti.scrollWidth>ti.clientWidth)ti.scrollTo({left:a.offsetLeft-20,behavior:d===0?'auto':'smooth'})};
  ScrollTrigger.create({trigger:'#list',start:'top top',end:'bottom 30%',onToggle:e=>$('#tabs').classList.toggle('gone',!e.isActive&&e.progress>.5)});
  tab(tabs[0],0);addEventListener('resize',()=>tab($('#tabs a.on'),0));
  $$('.sv').forEach((s,i)=>{ScrollTrigger.create({trigger:s,start:'top 55%',end:'bottom 55%',onToggle:e=>e.isActive&&tab(tabs[i])});
    gsap.fromTo($('.sv-v',s),{clipPath:'inset(0 0 100% 0 round 32px)'},{clipPath:'inset(0 0 0% 0 round 32px)',duration:1.3,ease:'expo.inOut',scrollTrigger:{trigger:s,start:'top 85%'}});
    gsap.from($('.big',s),{yPercent:60,opacity:0,duration:1.4,ease:'expo.out',delay:.3,scrollTrigger:{trigger:s,start:'top 85%'}});
    gsap.fromTo($('svg',s),{y:80,rotation:-12},{y:-30,rotation:6,ease:'none',scrollTrigger:{trigger:s,start:'top bottom',end:'bottom top',scrub:true}});
    gsap.from($$('li',s),{x:-30,opacity:0,duration:.9,stagger:.07,ease:'expo.out',scrollTrigger:{trigger:s,start:'top 75%'}});});
  gsap.from('#arch button',{scale:0,opacity:0,duration:.6,ease:'back.out(2)',stagger:{each:.02,from:'center'},scrollTrigger:{trigger:'#arch',start:'top 80%'}});
  if(location.hash&&$(location.hash))setTimeout(()=>Kit.scrollTo($(location.hash),{offset:-150}),300);
}
if(PAGE==='doctors')ScrollTrigger.batch('.dc',{start:'top 92%',once:true,onEnter:b=>gsap.from(b,{y:90,rotate:-3,opacity:0,duration:1.2,stagger:.09,ease:'expo.out'})});
if(PAGE==='prices'){gsap.from('.pr-bar>*',{y:30,opacity:0,duration:1,stagger:.1,ease:'expo.out',delay:.3});
  ScrollTrigger.batch('.pg',{start:'top 95%',once:true,onEnter:b=>gsap.from(b,{y:50,opacity:0,duration:1,stagger:.07,ease:'expo.out'})})}
if(PAGE==='contacts'){gsap.from('.ask',{y:80,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:'.ask',start:'top 85%'}})}

/* ---------- подвал ---------- */
const fs=new SplitText('.ft-big',{type:'chars',mask:'chars'});
gsap.from(fs.chars,{yPercent:110,duration:1.2,stagger:.03,ease:'expo.out',scrollTrigger:{trigger:'.ft-big',start:'top 95%'}});
gsap.fromTo('#ftln',{scaleX:0},{scaleX:1,duration:1.6,ease:'expo.inOut',scrollTrigger:{trigger:'.ft-big',start:'top 95%'}});
ScrollTrigger.sort();ScrollTrigger.refresh();
});

/* карта: улицы прорисовываются, булавка падает */
function mapIn(){
  $$('#map .rd path').forEach(p=>{const l=p.getTotalLength();gsap.fromTo(p,{strokeDasharray:l,strokeDashoffset:l},{strokeDashoffset:0,duration:1.6,ease:'expo.inOut',delay:.2+Math.random()*.4})});
  gsap.from('#map .bl rect',{scale:0,transformOrigin:'center',transformBox:'fill-box',duration:.8,stagger:.06,ease:'back.out(2)',delay:.6});
  gsap.from('#pinb',{y:-300,duration:1,ease:'bounce.out',delay:1});
  gsap.fromTo('#pin .pring',{attr:{r:12},opacity:.9},{attr:{r:60},opacity:0,duration:2,repeat:-1,ease:'power2.out',delay:1.8});
  gsap.to('#route',{strokeDashoffset:-120,duration:4,repeat:-1,ease:'none'});
  gsap.from('#route',{opacity:0,duration:.8,delay:1.6});
}
})();
