const SEC=[
{k:'html',n:'HTML',ids:['html0','html2','html_tables','html3','html','html_forms','html_media','html_a11y','html_modern']},
{k:'css',n:'CSS',ids:['css0','cssbase','css_bg','css_sel2','csslayout','css_flexgrid','cssmodern','css_theme','css_anim','css_resp','css_cascade','css_prep']},
{k:'js',n:'JavaScript',ids:['js0','values','js_obj','functions','arrays','strings','js_regex','es6','js_err','this','js_class','async','dom','js_events','net','urldate','js_dates','browser','js_realtime','js_iter','js_fp','js_mod','js_tmpl','js_clean','algo','projects','react','perf','patterns','security','test','ts','node','node_api']},
{k:'php',n:'PHP',ids:['php0','php1','php_arrays','php_strfile','php_oop','php2','php_tpl','php3','php_auth','php_db','php_test','php_mvc']},
{k:'sql',n:'SQL',ids:['sql0','sql_where','sql_ddl','sql_agg','sql','sql_adv','sql_views','sql_tx','sql_design','sql_nosql']},
{k:'tools',n:'Fullstack и инструменты',ids:['gloss','git','git2','linux','http','docker','devops','owasp','vitals','arch','career']}];
const PLAN={
html:['Таблицы: объединение ячеек и доступность','Микроразметка Schema.org','Вёрстка писем (email)','Canvas и SVG на практике','Web Components глубже','PWA: манифест и Service Worker','Печать и PDF из HTML'],
css:['CSS-переменные и темы (светлая/тёмная)','Типографика: шрифты, вертикальный ритм','Градиенты и фильтры подробно','Sass на практике','Tailwind: быстрый старт','Современные функции: :has, nesting, subgrid','Архитектура CSS в больших командах'],
js:['Классы и ООП подробно','Работа с датами и Intl','Web Workers и производительность','Service Worker и офлайн','Тестирование: Vitest, Playwright','Паттерны проектирования','React / Vue: основы компонентного подхода'],
php:['ООП глубже: трейты, интерфейсы, enum','Сессии и авторизация подробно','Загрузка файлов безопасно','Роутер и мини-фреймворк','Laravel: старт','REST API на PHP','Кэширование и очереди'],
sql:['JOIN: все виды с примерами','Транзакции и уровни изоляции','Представления и триггеры','JSON в SQL','PostgreSQL vs MySQL vs SQLite','Оптимизация запросов на реальных планах','NoSQL и когда он нужен'],
tools:['Git: ветвление и конфликты на практике','Linux и командная строка','HTTP/2, HTTP/3 и кэширование','Docker подробно','CI/CD на GitHub Actions','Мониторинг и логи','Безопасность веб-приложений']};
const secOf=c=>SEC.find(s=>s.ids.includes(c.id))||SEC[SEC.length-1];
const secOrd=c=>{const s=secOf(c);return SEC.indexOf(s)*100+(s.ids.indexOf(c.id)+1||99)};
const plain=c=>c.html.replace(/<[^>]+>/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
theoryView=function(){const d=new Set(S.me.solved),all=THEORY.slice().sort((a,b)=>secOrd(a)-secOrd(b));
  if(S.th){const c=THEORY.find(c=>c.id==S.th);if(c){S.sec=secOf(c).k;S.q=''}}
  const sec=S.sec||'all',cnt=k=>all.filter(c=>k=='all'||secOf(c).k==k).length;
  $('#main').innerHTML=`<h2>Теория</h2><p class="sub">От первого шага до продвинутого уровня. Выбери направление или найди тему поиском.</p>
  <div class="chips">${[['all','Все'],...SEC.map(s=>[s.k,s.n])].map(([k,n])=>`<button class="${sec==k?'on':''}" data-s="${k}">${n} · ${cnt(k)}</button>`).join('')}</div>
  <input class="search" id="q" placeholder="Поиск по теории…" value="${esc(S.q||'')}"><div id="thl"></div>`;
  const list=()=>{const q=(S.q||'').toLowerCase().trim();let l=all.filter(c=>sec=='all'||secOf(c).k==sec);if(q)l=l.filter(c=>(c.title+' '+plain(c)).toLowerCase().includes(q));
    $('#thl').innerHTML=(sec=='all'&&!q?roadHtml():'')+(l.length?l.map(c=>{const mins=Math.max(1,Math.round(plain(c).length/900));
      return`<details class="card th" id="ch-${c.id}" ${S.th==c.id?'open':''}><summary><b>${c.title}</b> <small>${S.tracks[c.track]} · ≈${mins} мин${c.tasks.length?` · решено ${c.tasks.filter(x=>d.has(x)).length}/${c.tasks.length}`:''}</small></summary><div class="tx">${hl(c.html)}</div>
      ${c.tasks.length?`<div class="acts">${c.tasks.map(id=>{const t=S.tasks.find(t=>t.id==id);return t?`<button class="btn g" onclick="openTask('${id}')">${d.has(id)?'✓ ':''}${t.title}</button>`:''}).join('')}</div>`:''}</details>`}).join(''):'<p class="sub">Ничего не найдено.</p>');
    (sec!='all'&&!q&&PLAN[sec]?$('#thl').insertAdjacentHTML('beforeend',`<div class="card"><h3>Скоро в этом разделе</h3>${PLAN[sec].map(x=>`<span class="rc">${x}</span>`).join('')}</div>`):0);initDemos($('#thl'));if(S.th){const e=$('#ch-'+S.th);e&&e.scrollIntoView({block:'start'});S.th=null}};
  document.querySelector('.chips').onclick=e=>{if(e.target.dataset.s){S.sec=e.target.dataset.s;S.q='';theoryView()}};
  $('#q').oninput=e=>{S.q=e.target.value;list()};list()};
