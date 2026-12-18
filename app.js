{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rub=n=>n.toLocaleString('ru-RU').replace(/ /g,' ')+' ₽';
const PAGE=document.body.dataset.page;

/* меню */
const bur=$('.burger'),nav=$('#nav');
bur.addEventListener('click',()=>{const o=nav.classList.toggle('open');bur.setAttribute('aria-expanded',String(o))});

/* белая линия: прорисовывается, когда секция видна */
const wio=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){x.target.classList.add('on');wio.unobserve(x.target)}}),{threshold:.6});
$$('.wl').forEach(x=>wio.observe(x));

/* ===== данные ===== */
const DOCS=[['Мария Петрова','Терапевт, эндодонтист',12,'doc1','Сохраняю зубы, которые другим советуют удалить. Под микроскопом видно больше.','Терапия'],
 ['Андрей Соколов','Хирург-имплантолог',15,'doc2','Импланты ставлю по 3D-снимку и шаблону. Разрезы — редкость.','Имплантация'],
 ['Елена Морозова','Ортодонт',9,'doc3','Покажу будущую улыбку на 3D-модели до того, как вы решитесь.','Ортодонтия'],
 ['Дмитрий Ильин','Ортопед',18,'doc4','Коронка должна быть незаметной. Даже для вас.','Протезирование'],
 ['Ольга Ким','Детский стоматолог',7,'doc5','Первый визит — знакомство. Лечим, когда ребёнок разрешит.','Детская'],
 ['Степан Новиков','Гигиенист',6,'doc6','Чистка раз в полгода дешевле любой пломбы.','Гигиена']];
const S=[['ther','Лечение зубов','Кариес и каналы лечим под микроскопом — сохраняем зуб даже в сложных случаях.','от 7 000 ₽',[['Лечение кариеса, пломба','7 000–11 000 ₽'],['Лечение канала, 1 канал','14 000 ₽'],['Перелечивание канала','от 19 000 ₽'],['Художественная реставрация','15 000 ₽']],0],
 ['imp','Имплантация','Планируем по 3D-томограмме, ставим через навигационный шаблон — в большинстве случаев без разрезов.','от 85 000 ₽',[['Имплант Osstem, Корея','85 000 ₽'],['Имплант Straumann, Швейцария','135 000 ₽'],['Синус-лифтинг','от 60 000 ₽'],['Коронка на имплант','45 000 ₽']],1],
 ['orto','Ортодонтия','Элайнеры и брекеты для взрослых и подростков. Будущую улыбку показываем на 3D-модели.','от 150 000 ₽',[['Консультация и 3D-сканирование','2 000 ₽'],['Элайнеры, лёгкий случай','180 000 ₽'],['Элайнеры, сложный случай','320 000 ₽'],['Брекеты металлические','150 000 ₽']],2],
 ['hyg','Гигиена и отбеливание','Чистка раз в полгода — лучшая профилактика. Отбеливание — только после гигиены и если оно правда нужно.','от 4 000 ₽',[['Профессиональная гигиена','6 500 ₽'],['Air Flow','4 000 ₽'],['Отбеливание Opalescence','28 000 ₽'],['Фторирование','2 500 ₽']],5],
 ['prot','Протезирование','Цифровой оттиск вместо слепочной массы. Коронки из циркония и E.max — за 5 рабочих дней.','от 22 000 ₽',[['Коронка из циркония','32 000 ₽'],['Винир E.max','38 000 ₽'],['Вкладка','24 000 ₽'],['Съёмный протез','от 55 000 ₽']],3],
 ['kids','Детская стоматология','Первый визит — знакомство без лечения. Мультики на потолке и подарки за смелость.','от 3 000 ₽',[['Адаптационный визит','бесплатно'],['Лечение молочного зуба','от 4 500 ₽'],['Герметизация фиссур','3 000 ₽'],['Детский приём','3 000 ₽']],4]];
const P={'Диагностика':[['Консультация и план лечения','0'],['Прицельный снимок','1 500'],['Ортопантомограмма','3 000'],['3D-томограмма (КТ)','7 500']],
 'Терапия':[['Лечение кариеса','7 000–11 000'],['Лечение канала (1 канал)','14 000'],['Перелечивание канала','от 19 000'],['Временная пломба','2 000']],
 'Гигиена':[['Профессиональная гигиена','6 500'],['Air Flow','4 000'],['Отбеливание Opalescence','28 000'],['Детская чистка','3 500']],
 'Хирургия и имплантация':[['Удаление зуба простое','5 000'],['Удаление зуба мудрости','от 12 000'],['Имплант Osstem','85 000'],['Имплант Straumann','135 000'],['Синус-лифтинг','от 60 000'],['Костная пластика','от 40 000']],
 'Протезирование':[['Коронка металлокерамика','22 000'],['Коронка цирконий','32 000'],['Винир E.max','38 000'],['Коронка на имплант','45 000']],
 'Ортодонтия':[['Элайнеры, лёгкий случай','180 000'],['Элайнеры, сложный случай','320 000'],['Брекеты металлические','150 000'],['Ретейнер','15 000']]};
const SRV=['Консультация и план лечения — бесплатно','Профессиональная гигиена — 6 500 ₽','Лечение кариеса — от 7 000 ₽','Консультация имплантолога — бесплатно','Консультация ортодонта — 2 000 ₽','Детский приём — 3 000 ₽'];
const H=[['Понедельник','9:00–21:00'],['Вторник','9:00–21:00'],['Среда','9:00–21:00'],['Четверг','9:00–21:00'],['Пятница','9:00–21:00'],['Суббота','10:00–16:00'],['Воскресенье','выходной']];

/* ===== снимок (ОПТГ) ===== */
const occl=x=>232-38*((x-500)/440)**2;
const TY={1:[40,74,108,1],2:[35,70,100,1],3:[40,78,134,1],4:[43,70,100,2],5:[43,68,96,1],6:[62,66,84,3],7:[58,64,80,3],8:[54,58,68,2]};
function teeth(){const out=[];const seq=[8,7,6,5,4,3,2,1,1,2,3,4,5,6,7,8];
  const tot=seq.reduce((s,t)=>s+TY[t][0],0)+15*3.5;
  for(const up of [1,0]){let x=500-tot/2;seq.forEach((t,i)=>{const w=TY[t][0];const q=up?(i<8?1:2):(i<8?4:3);out.push({n:q*10+t,t,up:!!up,cx:x+w/2,w});x+=w+3.5})}
  return out}
function geo(d){
  const [w,ch,rl0,nr0]=TY[d.t];const low=!d.up;const nr=low?(d.t>=6?2:1):nr0;const rl=low?rl0*1.08:rl0;
  const y0=occl(d.cx)+(low?5:-5);const tilt=((d.cx-500)/440)*(low?-7:7);const wn=w*.74;
  return {w,ch,rl,nr,wn,y0,tilt,low,tf:`translate(${d.cx.toFixed(1)} ${y0.toFixed(1)}) rotate(${tilt.toFixed(2)})${low?' scale(1 -1)':''}`};
}
function crownPath(w,ch,wn){return `M${-wn/2} ${-ch} C${-w*.52} ${-ch*.66} ${-w*.53} ${-ch*.2} ${-w*.42} -3 Q${-w*.21} 4 0 -1 Q${w*.21} 4 ${w*.42} -3 C${w*.53} ${-ch*.2} ${w*.52} ${-ch*.66} ${wn/2} ${-ch}Z`}
function roots(g){const {wn,ch,rl,nr}=g;const out=[];for(let i=0;i<nr;i++){const ox=nr===1?0:(i-(nr-1)/2)*(wn/nr)*.92;const rw=nr===1?wn*.78:wn/nr*.95;const tx=ox*1.4;
  out.push({ox,tx,ty:-ch-rl,d:`M${ox-rw/2} ${-ch+8} C${ox-rw/2} ${-ch-rl*.55} ${tx-3} ${-ch-rl} ${tx} ${-ch-rl} C${tx+3} ${-ch-rl} ${ox+rw/2} ${-ch-rl*.55} ${ox+rw/2} ${-ch+8}Z`})}return out}
function toothSVG(d,f,calc){
  const g=geo(d),{w,ch,wn}=g,R=roots(g);let s='';
  s+=`<g class="body">`;
  s+=R.map(r=>`<path d="${r.d}" fill="url(#gD)" opacity=".92"/>`).join('');
  s+=`<path d="${crownPath(w,ch,wn)}" fill="url(#gE)"/>`;
  // пульпа и каналы
  s+=`<path d="M${-w*.16} ${-ch*.34} Q0 ${-ch*.2} ${w*.16} ${-ch*.34} L${w*.11} ${-ch*.8} L${-w*.11} ${-ch*.8}Z" fill="#2a3a4f" opacity=".85"/>`;
  const cc=f.includes('rct')?'#fff':'#2a3a4f',cw=f.includes('rct')?2.4:1.6;
  s+=R.map(r=>`<path d="M${r.ox*.5} ${-ch*.78} Q${r.ox} ${-ch-g.rl*.5} ${r.tx} ${r.ty+6}" stroke="${cc}" stroke-width="${cw}" fill="none" opacity=".9"/>`).join('');
  if(f.includes('crown'))s+=`<path d="${crownPath(w*1.04,ch*.96,wn*1.06)}" fill="#fbfdff" filter="url(#gl)"/>`;
  if(f.includes('fill'))s+=`<path d="M${-w*.26} -6 Q${-w*.05} ${-ch*.5} ${w*.24} -7 Z" fill="#fff" filter="url(#gl)"/>`;
  if(f.includes('car'))s+=`<ellipse cx="${w*.3}" cy="${-ch*.42}" rx="${w*.11}" ry="${ch*.13}" fill="#122033" opacity=".95" filter="url(#bl)"/>`;
  if(f.includes('deep'))s+=`<ellipse cx="${-w*.12}" cy="${-ch*.5}" rx="${w*.18}" ry="${ch*.2}" fill="#101c2c" opacity=".95" filter="url(#bl)"/>`;
  if(f.includes('les'))s+=R.map(r=>`<circle cx="${r.tx}" cy="${r.ty}" r="11" fill="#0b1420" opacity=".9" filter="url(#bl3)"/>`).join('');
  s+=`</g>`;
  if(calc){ // имплант на месте зуба
    const sw=w*.36,top=-ch+2,bot=-ch-g.rl*.86;let th='';for(let y=top-8;y>bot+6;y-=7)th+=`<line x1="${-sw/2}" x2="${sw/2}" y1="${y}" y2="${y-3}" stroke="#9fb2c6" stroke-width="1.4"/>`;
    s+=`<g class="imp" opacity="0"><path d="M${-sw/2} ${top} L${sw/2} ${top} L${sw*.36} ${bot} Q0 ${bot-8} ${-sw*.36} ${bot}Z" fill="#fff" filter="url(#gl)"/>${th}<rect x="${-sw*.32}" y="${top-2}" width="${sw*.64}" height="10" fill="#e9f1fa"/><path d="${crownPath(w,ch*.92,wn)}" fill="#f8fbff" filter="url(#gl)"/></g>`;
  }
  s+=`<rect class="hl" x="${-w/2-5}" y="${-ch-g.rl-8}" width="${w+10}" height="${ch+g.rl+16}" rx="12"/>`;
  return {s,g};
}
function xray(svg,{findings={},marks={},calc=false}={}){
  const T=teeth();
  let s=`<defs>
  <linearGradient id="gE" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f4f8fd"/><stop offset=".6" stop-color="#cbd8e7"/><stop offset="1" stop-color="#a9bbd0"/></linearGradient>
  <linearGradient id="gD" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#a5b7cb"/><stop offset="1" stop-color="#6a809a"/></linearGradient>
  <filter id="gl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="bl"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="bl3" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3.5"/></filter>
  <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="soft2"><feGaussianBlur stdDeviation="1.1"/></filter>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .09 0"/></filter>
  <radialGradient id="vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
  </defs>`;
  // кость: верхняя и нижняя челюсть, ветви, пазухи
  s+=`<g filter="url(#soft)" opacity=".95">
  <path d="M40 ${occl(40)-20} Q500 120 960 ${occl(960)-20} L960 40 Q500 -10 40 40Z" fill="#26394f"/>
  <path d="M60 ${occl(60)+24} Q500 300 940 ${occl(940)+24} L970 330 Q500 520 30 330Z" fill="#2c4058"/>
  <path d="M20 60 L120 70 L140 360 L40 380Z" fill="#22344a"/><path d="M980 60 L880 70 L860 360 L960 380Z" fill="#22344a"/>
  <ellipse cx="300" cy="70" rx="140" ry="52" fill="#0a121c"/><ellipse cx="700" cy="70" rx="140" ry="52" fill="#0a121c"/>
  <path d="M90 418 Q500 470 910 418" stroke="#4a6380" stroke-width="18" fill="none"/>
  </g>`;
  s+=`<path d="M120 ${occl(120)+150} Q500 ${occl(500)+250} 880 ${occl(880)+150}" stroke="#16263a" stroke-width="9" fill="none" filter="url(#soft2)" opacity=".7"/>`;
  s+=`<g filter="url(#soft2)">`;
  const meta=[];
  for(const d of T){const f=findings[d.n]||[];const r=toothSVG(d,f,calc);meta.push([d,r.g]);
    s+=`<g class="t" data-n="${d.n}" tabindex="0" role="button" aria-label="Зуб ${d.n}" transform="${r.g.tf}">${r.s}</g>`}
  s+=`</g>`;
  // белая линия улыбки
  let p='';for(let x=70;x<=930;x+=10)p+=(p?'L':'M')+x+' '+occl(x).toFixed(1);
  s+=`<path class="smile" id="smile" d="${p}"/>`;
  // отметки врача
  for(const [d,g] of meta){const m=marks[d.n];if(!m)continue;const y=g.low?g.y0+g.ch+g.rl+20:g.y0-g.ch-g.rl-20;
    s+=`<g class="mk${m==='ok'?' ok':''}" transform="translate(${d.cx.toFixed(1)} ${y.toFixed(1)})"><circle r="12"/><text y="4.5">${m==='ok'?'—':m}</text></g>`}
  s+=`<rect width="1000" height="460" fill="url(#vg)" pointer-events="none"/><rect width="1000" height="460" filter="url(#grain)" pointer-events="none" opacity=".9"/>`;
  s+=`<text class="xl" x="22" y="30">R</text><text class="xl" x="968" y="30">L</text><text class="xl" x="22" y="446">ОПТГ  18.12.2026  пациент: пример</text><text class="xl" x="978" y="446" text-anchor="end">Белая линия</text>`;
  svg.innerHTML=s;
  const fl=svg.closest('.film');if(fl&&fl.scrollWidth>fl.clientWidth)fl.scrollLeft=(fl.scrollWidth-fl.clientWidth)/2;
  const sm=$('#smile',svg);if(sm&&!RM){const L=sm.getTotalLength();sm.style.strokeDasharray=L;sm.style.strokeDashoffset=L;sm.getBoundingClientRect();sm.style.transition='stroke-dashoffset 2.2s .5s cubic-bezier(.6,0,.2,1)';sm.style.strokeDashoffset='0'}
}

/* ===== окно записи ===== */
const dlg=$('#dlg');
if(dlg){
  $('#bS').innerHTML=SRV.map(x=>`<option>${x}</option>`).join('');
  $('#bD').innerHTML='<option value="">Любой врач</option>'+DOCS.map((d,i)=>`<option value="${i}">${d[0]}, ${d[1].toLowerCase()}</option>`).join('');
  const DN=['вс','пн','вт','ср','чт','пт','сб'],MN=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  const days=[];for(let i=1;days.length<6&&i<14;i++){const d=new Date();d.setDate(d.getDate()+i);if(d.getDay())days.push(d)}
  const TM=['09:00','10:00','11:30','13:00','14:30','16:00','17:30','19:00'];let di=0,ti=null;
  const busy=(a,b)=>((a*7+b*13+3)%5)===0;
  const drawD=()=>{$('#bDays').innerHTML=days.map((d,i)=>`<button type="button" role="radio" aria-checked="${i===di}" data-i="${i}">${d.getDate()} ${MN[d.getMonth()].slice(0,3)}<small>${DN[d.getDay()]}</small></button>`).join('');
    const sat=days[di].getDay()===6;$('#bTimes').innerHTML=TM.map((t,j)=>{const off=busy(di,j)||(sat&&(j<1||j>4));return `<button type="button" role="radio" aria-checked="${ti===j}" data-j="${j}"${off?' disabled':''}>${t}</button>`}).join('')};
  drawD();
  $('#bDays').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;di=+b.dataset.i;ti=null;drawD()});
  $('#bTimes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;ti=+b.dataset.j;drawD()});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(!b)return;e.preventDefault();
    $('#bk').hidden=false;$('#bkOk').hidden=true;$('#bErr').hidden=true;
    if(b.dataset.doc)$('#bD').value=b.dataset.doc;if(b.dataset.srv)$('#bS').selectedIndex=+b.dataset.srv;
    dlg.showModal();nav.classList.remove('open')});
  $('#bkX').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  $('#bk').addEventListener('submit',e=>{e.preventDefault();const n=$('#bN').value.trim(),p=$('#bP').value.trim(),er=$('#bErr');
    const m=ti===null?'Выберите время.':!n||!p?'Напишите имя и телефон — администратор позвонит подтвердить.':'';er.textContent=m;er.hidden=!m;if(m)return;
    const d=days[di];$('#bk').hidden=true;const ok=$('#bkOk');ok.hidden=false;
    ok.innerHTML=`<p class="big">Ждём вас ${d.getDate()} ${MN[d.getMonth()]} в ${TM[ti]}</p><p>${esc(n)}, администратор позвонит в течение часа, чтобы подтвердить. Если станет страшно — просто скажите об этом врачу. Это нормально.</p><button class="btn" type="button" id="bkC">Хорошо</button>`;
    $('#bkC').addEventListener('click',()=>dlg.close())});
}

/* ===== главная ===== */
if(PAGE==='home'){
  const F={16:['fill','car'],25:['car'],46:['deep','les'],36:['fill'],27:['crown','rct'],17:['fill']};
  const CASE=[[16,1,'Кариес под старой пломбой','Заменить пломбу',9000],[25,2,'Кариес между зубами','Пломба',7000],[46,3,'Глубокий кариес, воспаление у корня','Лечить канал и восстановить зуб',23000]];
  const NO=[[36,'Старая пломба держится','Не трогаем'],[27,'Коронка в порядке','Не трогаем'],['38, 48','Зубы мудрости растут ровно','Удалять не нужно'],['—','Отбеливание','По снимку повода нет']];
  const marks={16:1,25:2,46:3,36:'ok',27:'ok',38:'ok',48:'ok'};
  const svg=$('#xr');xray(svg,{findings:F,marks});
  const sum=CASE.reduce((s,c)=>s+c[4],0);
  $('#plan').innerHTML=`<h2>План лечения</h2><p class="who">Пример. Ваш будет таким же — с ценой у каждого пункта.</p>
   <p class="h">Нужно</p><ul>${CASE.map(([n,k,w,d,p])=>`<li data-n="${n}"><b>${n}</b><span class="w">${d}</span><em>${rub(p)}</em><span class="d">${w}</span></li>`).join('')}</ul>
   <p class="h">Не нужно — и мы так и пишем</p><ul>${NO.map(([n,w,d])=>`<li class="no" data-n="${String(n).split(',')[0]}"><b>${n}</b><span class="w"><s>${d==='Не трогаем'||d==='Удалять не нужно'?w:w}</s></span><em>0 ₽</em><span class="d">${d}</span></li>`).join('')}</ul>
   <div class="tot"><span>Итого по плану<br>или ${rub(Math.ceil(sum/6))} в месяц, рассрочка 0 %</span><b>${rub(sum)}</b></div>`;
  const cap=$('#film figcaption'),cap0=cap.textContent;
  const info=n=>{const c=CASE.find(x=>x[0]==n);if(c)return `Зуб ${n}: ${c[2].toLowerCase()}. ${c[3]} — ${rub(c[4])}.`;const o=NO.find(x=>String(x[0]).split(', ').includes(String(n)));if(o)return `Зуб ${n}: ${o[1].toLowerCase()}. ${o[2]}.`;return `Зуб ${n}: здоров. Ничего не делаем.`};
  const hi=n=>{$$('.t',svg).forEach(t=>t.classList.toggle('on',t.dataset.n==n));$$('#plan li').forEach(l=>l.classList.toggle('on',l.dataset.n==n));cap.textContent=n?info(n):cap0};
  svg.addEventListener('pointerover',e=>{const t=e.target.closest('.t');if(t)hi(t.dataset.n)});
  svg.addEventListener('pointerleave',()=>hi(null));
  svg.addEventListener('focusin',e=>{const t=e.target.closest('.t');if(t)hi(t.dataset.n)});
  svg.addEventListener('click',e=>{const t=e.target.closest('.t');if(t)hi(t.dataset.n)});
  $('#plan').addEventListener('pointerover',e=>{const l=e.target.closest('li');if(l)hi(l.dataset.n)});
  $('#plan').addEventListener('click',e=>{const l=e.target.closest('li');if(l)hi(l.dataset.n)});
  // по секундам
  const TL=[['0:00','Гель на десну','Холодок и вкус мяты. Укола ещё нет.'],['0:40','Анестезия по капле','Компьютер подаёт анестетик медленнее, чем ткань успевает почувствовать давление.'],['3:00','Щека «ватная»','Так и должно быть. Пройдёт через два часа.'],['3:30','Начинаем','Поднимите левую руку — врач остановится сразу, без вопросов.',1],['+10 мин','Пауза','Каждые десять минут: прополоскать рот и выдохнуть.'],['Конец','Снимок «после»','Врач показывает результат и говорит, когда можно есть.']];
  const tl=$('#tl');tl.innerHTML=TL.map(([t,b,p,h])=>`<li${h?' class="hn"':''}><time>${t}</time><div><b>${b}</b><p>${p}</p></div></li>`).join('');
  new IntersectionObserver((en,o)=>{if(!en[0].isIntersecting)return;o.disconnect();tl.style.setProperty('--p',1);$$('li',tl).forEach((l,i)=>setTimeout(()=>l.classList.add('on'),RM?0:i*360))},{threshold:.4}).observe(tl);
  $('#ds').innerHTML=DOCS.map(([n,r,y,ph])=>`<figure><img src="img/${ph}.webp" alt="${n}" loading="lazy"><figcaption>${n}<span>${r}, ${y} лет</span></figcaption></figure>`).join('');
}

/* ===== услуги ===== */
if(PAGE==='services'){
  $('#stabs').innerHTML=S.map(s=>`<a href="#${s[0]}">${s[1]}</a>`).join('');
  $('#srv').innerHTML=S.map(([id,t,d,f,l,doc],i)=>`<article class="sv" id="${id}"><div><h2>${t}</h2><p class="from">${f}</p><p>${d}</p><button class="btn" type="button" data-book data-doc="${doc}" data-srv="${i===1?3:i===2?4:i===3?1:i===5?5:2}">Записаться</button></div><ul>${l.map(([a,b])=>`<li><span>${a}</span><span>${b}</span></li>`).join('')}</ul></article>`).join('');
  const svg=$('#xr2');xray(svg,{calc:true});const sel=new Set();
  const PER=85000+45000;
  const draw=()=>{const n=sel.size;const s=$('#csum');
    if(!n){s.innerHTML='<p class="n">Нажмите на зуб на снимке — на его месте появится имплант.</p>';return}
    const base=n*PER,disc=n>=4?Math.round(base*.1):0,tot=base-disc;
    s.innerHTML=`<p class="n">Выбрано: ${n} — ${[...sel].sort().join(', ')}</p><p class="s">${rub(tot)}</p>${disc?`<p class="d">скидка 10 %: −${rub(disc)}</p>`:''}<p class="n">или ${rub(Math.ceil(tot/6))} в месяц</p><button class="btn hn" type="button" data-book data-doc="1" data-srv="3">К имплантологу</button><button class="x" type="button" id="crs">Сбросить</button>`;
    $('#crs').addEventListener('click',()=>{sel.clear();$$('.t',svg).forEach(t=>set(t,false));draw()})};
  const set=(t,on)=>{$('.body',t).style.opacity=on?'.12':'1';$('.imp',t).style.opacity=on?'1':'0';t.setAttribute('aria-pressed',String(on))};
  const tog=t=>{const n=t.dataset.n;const on=!sel.has(n);on?sel.add(n):sel.delete(n);set(t,on);draw()};
  svg.addEventListener('click',e=>{const t=e.target.closest('.t');if(t)tog(t)});
  svg.addEventListener('keydown',e=>{const t=e.target.closest('.t');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tog(t)}});
  $$('.t',svg).forEach(t=>t.setAttribute('aria-pressed','false'));
  draw();
}

/* ===== цены ===== */
if(PAGE==='prices'){
  let R=1,cat=null;const q=$('#q');
  $('#cats').innerHTML=['Все',...Object.keys(P)].map((c,i)=>`<button type="button" aria-pressed="${i===0}" data-c="${i?c:''}">${c}</button>`).join('');
  const per=s=>{if(s==='0')return 'бесплатно';if(R===1)return s+' ₽';return s.replace(/\d[\d ]*/g,m=>Math.ceil(+m.replace(/ /g,'')/6).toLocaleString('ru-RU').replace(/ /g,' '))+' ₽ в мес'};
  const hl=(t,w)=>{if(!w)return esc(t);const i=t.toLowerCase().indexOf(w);return i<0?esc(t):esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+w.length))+'</mark>'+esc(t.slice(i+w.length))};
  function draw(){const w=q.value.trim().toLowerCase();let any=false;
    $('#plist').innerHTML=Object.entries(P).filter(([c])=>!cat||c===cat).map(([c,l])=>{const r=l.filter(([n])=>!w||n.toLowerCase().includes(w));if(!r.length)return '';any=true;
      return `<div class="pg"><h2>${c}</h2>${r.map(([n,p])=>`<p class="pr"><span>${hl(n,w)}</span><span>${per(p)}</span></p>`).join('')}</div>`}).join('');
    $('#empty').hidden=any}
  q.addEventListener('input',draw);
  $('#cats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c||null;$$('#cats button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw()});
  $$('.sw button').forEach(b=>b.addEventListener('click',()=>{R=+b.dataset.r;$$('.sw button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));draw()}));
  draw();
}

/* ===== врачи ===== */
if(PAGE==='doctors'){
  $('#dl').innerHTML=DOCS.map(([n,r,y,ph,q],i)=>`<article class="dc"><img src="img/${ph}.webp" alt="${n}" loading="lazy"><h2>${n}</h2><p class="r">${r}, стаж ${y} лет</p><p class="q">«${q}»</p><button class="btn ghost dk sm" type="button" data-book data-doc="${i}">Записаться к врачу</button></article>`).join('');
}

/* ===== контакты ===== */
if(PAGE==='contacts'){
  let d=new Date();try{d=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Moscow'}))}catch(e){}
  const wd=(d.getDay()+6)%7,hm=d.getHours()+d.getMinutes()/60;
  const [o,c]=wd<5?[9,21]:wd===5?[10,16]:[0,0];const open=hm>=o&&hm<c;
  const now=$('#now');now.textContent=open?`Открыто до ${c}:00`:wd===6?'Сегодня выходной. Завтра с 9:00':`Закрыто. Откроемся ${wd===5?'в понедельник в 9:00':'завтра в '+(wd===4?'10:00':'9:00')}`;now.classList.toggle('cl',!open);
  $('#hrs').insertAdjacentHTML('beforeend',H.map(([a,b],i)=>`<tr${i===wd?' class="tdy"':''}><td>${a}</td><td>${b}</td></tr>`).join(''));
  $('#qf').addEventListener('submit',e=>{e.preventDefault();const n=$('#qn').value.trim(),c=$('#qc').value.trim();$('#qErr').hidden=!!(n&&c);if(!n||!c)return;
    $('#qf').hidden=true;const ok=$('#qOk');ok.hidden=false;ok.innerHTML=`<p class="big">Спасибо, ${esc(n)}</p><p>Вопрос у администратора. Ответим в течение часа в рабочее время.</p>`;ok.focus()});
}
}
