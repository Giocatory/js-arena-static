const $=s=>document.querySelector(s),COL=['#3ddbb0','#ffb347','#ff6f91','#9b8cff'];
const DB=()=>JSON.parse(localStorage.ja||'{"u":{}}'),SAVE=d=>localStorage.ja=JSON.stringify(d);
const BOTS=[['Ada',420],['Linus',310],['Grace',260],['Brendan',180],['Tim',90]];
const api=async(p,o={})=>{const d=DB(),n=localStorage.t,u=d.u[n],day=Date.now()/864e5|0;
  if(p=='/auth'){const nm=(o.body.name||'').trim().slice(0,24);if(nm.length<2)throw new Error('Имя от 2 символов');d.u[nm]=d.u[nm]||{xp:0,rating:0,streak:0,last:0,s:{}};SAVE(d);return{token:nm}}
  if(p=='/tasks')return DATA;
  if(!u){localStorage.removeItem('t');throw new Error('Требуется вход')}
  if(p=='/me'){const since=day-13,act={};Object.values(u.s).forEach(x=>{const k=(x.ts/864e5|0)-since;if(k>=0)act[k]=(act[k]||0)+x.xp});
    return{name:n,xp:u.xp,rating:u.rating,streak:u.streak,solved:Object.keys(u.s),lessons:Object.keys(u.l||{}),activity:Object.entries(act).map(([k,xp])=>({d:+k,xp}))}}
  if(p=='/daily'){if(!u.daily||u.daily.day!=day){const un=DATA.tasks.filter(t=>!u.s[t.id]),pl=un.length?un:DATA.tasks;u.daily={day,id:pl[(day*7)%pl.length].id};SAVE(d)}return{id:u.daily.id}}
  if(p=='/xp'){u.l=u.l||{};const id=o.body.id,xp=+o.body.xp||0;if(u.l[id])return{gain:0};u.l[id]=1;u.xp+=xp;u.rating+=xp;SAVE(d);return{gain:xp}}
  if(p=='/board')return[...Object.entries(d.u).map(([name,v])=>({name,rating:v.rating,n:Object.keys(v.s).length})),...BOTS.map(([name,rating])=>({name:'🤖 '+name,rating,n:rating/20|0}))].sort((a,b)=>b.rating-a.rating);
  if(p=='/solve'){const t=DATA.tasks.find(x=>x.id==o.body.id);if(!t||u.s[t.id])return{gain:0,bonus:0};
    const secs=+o.body.secs||300,bonus=o.body.mode=='blitz'?Math.floor(t.xp*Math.max(0,Math.min(1,(300-secs)/300))):0,db=u.daily&&u.daily.day==day&&u.daily.id==t.id?Math.floor(t.xp/2):0,gain=t.xp+bonus+db;
    u.streak=u.last==day-1?u.streak+1:u.last==day?u.streak:1;u.last=day;u.s[t.id]={xp:gain,ts:Date.now()};u.xp+=gain;u.rating+=gain+bonus*2;SAVE(d);return{gain,bonus:bonus+db}}
};
const S={tasks:[],tracks:[],me:null,cur:null,blitz:null,view:'map'},esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const RANKS=['Новичок','Ученик','Кодер','Junior','Middle','Middle+','Мастер','Гуру'];
const ACH=()=>[['first','🌱','Первый шаг','Реши 1 задачу',m=>m.solved.length>=1],['ten','🔟','Десяточка','Реши 10 задач',m=>m.solved.length>=10],['tw','🚀','Разгон','Реши 25 задач',m=>m.solved.length>=25],
 ['xp','💎','Полтысячи','Набери 500 XP',m=>m.xp>=500],['st','🔥','Три дня подряд','Серия 3 дня',m=>m.streak>=3],
 ...S.tracks.map((n,k)=>['tr'+k,['🧱','⚙️','🏗️','👑'][k],'Мастер: '+n,'Пройди весь уровень «'+n+'»',m=>S.tasks.filter(t=>t.track==k).every(t=>m.solved.includes(t.id))]),
 ['bug','🐞','Баг-хантер','Исправь 5 багов',m=>S.tasks.filter(t=>t.title.startsWith('🐞')&&m.solved.includes(t.id)).length>=5],
 ['dom','🌐','Фронтендер','Реши 5 задач на DOM',m=>S.tasks.filter(t=>t.dom&&m.solved.includes(t.id)).length>=5],
 ['pro','🛠️','Строитель','Дойди до конца в проекте',m=>m.solved.includes('p_todo4')||m.solved.includes('p_cart4')],
 ['web','🎨','Верстальщик','Реши 8 задач по HTML и CSS',m=>S.tasks.filter(t=>t.kind&&!['php','sql'].includes(t.kind)&&m.solved.includes(t.id)).length>=8],
 ['all','🏆','Легенда','Реши все задачи',m=>m.solved.length>=S.tasks.length]];
function checkAch(){const k='ja_ach_'+S.me.name,seen=JSON.parse(localStorage[k]||'[]'),fresh=ACH().filter(a=>a[4](S.me)&&!seen.includes(a[0]));
  if(fresh.length){localStorage[k]=JSON.stringify([...seen,...fresh.map(a=>a[0])]);setTimeout(()=>{toast(`${fresh[0][1]} Достижение: ${fresh[0][2]}`);confetti()},2800)}}
const lvl=xp=>Math.floor(Math.sqrt(xp/50))+1;

async function boot(){
  if(!localStorage.t)return loginView();
  try{const[t,m,dl]=await Promise.all([api('/tasks'),api('/me'),api('/daily')]);S.daily=dl.id;S.tasks=t.tasks;S.tracks=t.tracks;S.me=m;$('#top').hidden=false;head();go(S.view)}catch{loginView()}
}
function loginView(){$('#top').hidden=true;$('#main').innerHTML=`<div class="card login"><h2>JS Арена</h2><p class="sub">От первой функции до уровня Middle+. Введи имя — профиль сохранится в этом браузере.</p>
<input id="n" placeholder="Имя" autocomplete="username"><p id="err" style="color:var(--rose)"></p><button class="btn" id="go">Начать путь</button></div>`;
  $('#go').onclick=async()=>{try{localStorage.t=(await api('/auth',{body:{name:$('#n').value}})).token;boot()}catch(e){$('#err').textContent=e.message}}}
function head(){const m=S.me,l=lvl(m.xp),a=50*(l-1)**2,b=50*l*l;
  $('#uname').textContent=m.name;$('#uxp').textContent=`${RANKS[Math.min(l-1,7)]} · ${m.xp} XP · рейтинг ${m.rating}`;$('#lvl').textContent=l;
  $('#streak').textContent=m.streak?`🔥 ${m.streak} дн.`:'';requestAnimationFrame(()=>$('#arc').style.strokeDashoffset=100-100*(m.xp-a)/(b-a))}
$('#nav').onclick=e=>e.target.dataset.v&&go(e.target.dataset.v);
function go(v){S.view=v;clearInterval(S.tick);document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));
  ({learn:learnView,build:buildView,theory:theoryView,map:mapView,blitz:blitzView,sand:sandView,rank:rankView})[v]()}

const chLink=id=>{const c=THEORY.find(c=>c.tasks.includes(id));return c?`<a href="#" class="lnk" onclick="S.th='${c.id}';go('theory');return false">📖 Теория: ${c.title}</a>`:''};
function dailyBanner(){const t=S.tasks.find(x=>x.id==S.daily);if(!t)return'';const d=S.me.solved.includes(t.id);
  return`<div class="card daily"><b>⭐ Задача дня:</b><span>${t.title} · ${S.tracks[t.track]} · +50% XP</span>${d?'<span>✓ решена</span>':`<button class="btn" onclick="openTask('${t.id}')">Решить</button>`}<span style="margin-left:auto">🔥 серия: ${S.me.streak} дн.</span></div>`}
function theoryView(){const d=new Set(S.me.solved);
  $('#main').innerHTML='<h2>Теория</h2><p class="sub">Коротко и по делу. Прочитал тему — решай задачи под ней.</p>'+roadHtml()+THEORY.map(c=>`<details class="card th" ${S.th==c.id?'open':''}><summary><b>${c.title}</b> <small>${S.tracks[c.track]} · решено ${c.tasks.filter(x=>d.has(x)).length}/${c.tasks.length}</small></summary><div class="tx">${hl(c.html)}</div><div class="acts">${c.tasks.map(id=>{const t=S.tasks.find(t=>t.id==id);return t?`<button class="btn g" onclick="openTask('${id}')">${d.has(id)?'✓ ':''}${t.title}</button>`:''}).join('')}</div></details>`).join('');initDemos($('#main'));S.th=null}
function mapView(){const T=S.tasks.filter(t=>crs(t)==(S.course||'js')),N=T.length,done=new Set(S.me.solved),cur=T.findIndex(t=>!done.has(t.id));
  const W=Math.max(1000,N*110),P=T.map((_,i)=>[60+i*((W-120)/(N-1)),170+Math.sin(i*.85)*95]);
  let d=`M${P[0]}`;for(let i=1;i<N;i++){const[px,py]=P[i-1],[x,y]=P[i],mx=(px+x)/2;d+=`C${mx},${py} ${mx},${y} ${x},${y}`}
  const nodes=T.map((t,i)=>{const c=COL[t.track];return`<g class="node ${done.has(t.id)?'done':''} ${i==cur?'cur':''}" style="--c:${c}" transform="translate(${P[i]})" onclick="openTask('${t.id}')"><title>${t.title} · ${t.xp} XP</title>
   <circle class="pulse" r="18"/><circle r="17" stroke="${c}"/><text y="${done.has(t.id)?5:4}">${done.has(t.id)?'✓':i+1}</text><text y="${i%2?58:38}">${t.title}</text></g>`}).join('');
  const zones=S.tracks.map((n,k)=>{const i=T.findIndex(t=>t.track==k);if(i<0)return'';return`<text class="zone" x="${P[i][0]-16}" y="24" fill="${COL[k]}">${n}</text>`}).join('');
  const tr=S.tracks.map((n,k)=>{const all=T.filter(t=>t.track==k),dn=all.filter(t=>done.has(t.id)).length;if(!all.length)return'';
    return`<div class="row"><span>${n}</span><span>${dn}/${all.length}</span></div><div class="bar"><i data-w="${100*dn/all.length}" style="background:${COL[k]}"></i></div>`}).join('');
  const days=Array(14).fill(0);S.me.activity.forEach(a=>days[a.d]=a.xp);const mx=Math.max(1,...days);
  $('#main').innerHTML=`<div class="chips"><button class="${(S.course||'js')=='js'?'on':''}" onclick="S.course='js';mapView()">JavaScript</button><button class="${S.course=='web'?'on':''}" onclick="S.course='web';mapView()">HTML и CSS</button><button class="${S.course=='php'?'on':''}" onclick="S.course='php';mapView()">PHP</button><button class="${S.course=='sql'?'on':''}" onclick="S.course='sql';mapView()">SQL</button></div><h2>Твой путь</h2><p class="sub">${cur<0?'Все задачи пройдены — загляни в Блиц.':'Следующая точка пульсирует. Нажми на любую, чтобы начать.'}</p>
  ${hero()}${dailyBanner()}<div class="card mapwrap"><svg viewBox="0 0 ${W} 340" style="min-width:${W}px"><defs><linearGradient id="g"><stop offset="0" stop-color="#3ddbb0"/><stop offset=".5" stop-color="#ffb347"/><stop offset="1" stop-color="#ff6f91"/></linearGradient></defs><path class="road" d="${d}"/><path class="trail" pathLength="1" d="${d}"/>${zones}${nodes}<text id="av" transform="translate(${P[0]})">${cur<0?'🏆':'🚀'}</text></svg></div>
  <div class="grid"><div class="card"><h3>Прогресс по уровням</h3>${tr}</div>
  <div class="card"><h3>XP за 14 дней</h3><div class="chart">${days.map(v=>`<div class="${v?'':'z'}" data-h="${100*v/mx}" title="${v} XP"></div>`).join('')}</div></div></div>
  <div class="card"><h3>Достижения</h3><div class="ach">${ACH().map(x=>`<div class="b ${x[4](S.me)?'on':''}" title="${x[3]}"><span>${x[1]}</span><b>${x[2]}</b><br><small>${x[3]}</small></div>`).join('')}</div></div>`;
  requestAnimationFrame(()=>{document.querySelectorAll('.xpbar i').forEach(i=>i.style.width=i.dataset.w+'%');document.querySelectorAll('[data-n]').forEach(countUp);flyAvatar($('.road'),P[cur<0?N-1:cur][0]);if(cur>0)$('.mapwrap').scrollLeft=P[cur][0]-250;document.querySelectorAll('.bar i').forEach(i=>i.style.width=i.dataset.w+'%');document.querySelectorAll('.chart div').forEach(i=>i.style.height=Math.max(3,i.dataset.h)+'%')})}

window.openTask=id=>{S.cur=S.tasks.find(t=>t.id==id);S.t0=Date.now();taskView()};
const countUp=e=>{const n=+e.dataset.n,t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/1000);e.textContent=Math.round(n*(1-(1-k)**3));k<1&&requestAnimationFrame(f)};requestAnimationFrame(f)};
function flyAvatar(path,tx){const av=$('#av');if(!av)return;const len=path.getTotalLength();let lo=0,hi=len;for(let i=0;i<24;i++){const m=(lo+hi)/2;path.getPointAtLength(m).x<tx?lo=m:hi=m}
  const L=lo,t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/1800),p=path.getPointAtLength(L*(1-(1-k)**3));av.setAttribute('transform',`translate(${p.x},${p.y-32})`);k<1&&requestAnimationFrame(f)};requestAnimationFrame(f)}
function levelUp(){const l=lvl(S.me.xp),o=document.createElement('div');o.className='lvlup';o.innerHTML=`<div><small>Новый уровень</small><b>${l}</b><span>${RANKS[Math.min(l-1,7)]}</span></div>`;o.onclick=()=>o.remove();document.body.append(o);confetti();setTimeout(confetti,450);setTimeout(()=>o.remove(),4200)}
const hl=s=>s.replace(/<pre>([\s\S]*?)<\/pre>/g,(m,b)=>'<pre>'+b.replace(/(\/\/[^\n]*)|('[^'\n]*')|(\b(?:const|let|var|function|return|if|else|for|while|new|class|extends|async|await|static|of|in|throw|try|catch|typeof)\b)/g,(x,c,s2,k)=>`<i class="${c?'c':s2?'s':'k'}">${x}</i>`)+'</pre>');
function hero(){const m=S.me,l=lvl(m.xp),a=50*(l-1)**2,b=50*l*l;
  return`<div class="hero"><div><h1>${RANKS[Math.min(l-1,7)]}, ${esc(m.name)}</h1><p>Уровень ${l} · до следующего ещё ${b-m.xp} XP</p><div class="xpbar"><i data-w="${100*(m.xp-a)/(b-a)}"></i></div></div>
  <div class="tiles"><div><b data-n="${m.solved.length}">0</b><span>из ${S.tasks.length} задач</span></div><div><b data-n="${m.xp}">0</b><span>XP</span></div><div><b data-n="${m.streak}">0</b><span>дней подряд 🔥</span></div><div><b data-n="${m.rating}">0</b><span>рейтинг</span></div></div></div>`}
(()=>{const c=document.createElement('canvas');c.id='bg';document.body.prepend(c);const x=c.getContext('2d'),G=['{ }','=>','()','[]','</>','&&','??','...','===','fn','map','async'];let W,H,P;
  const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight;P=Array.from({length:Math.min(42,W/28|0)},()=>({x:Math.random()*W,y:Math.random()*H,s:11+Math.random()*18,v:.12+Math.random()*.35,g:G[Math.random()*G.length|0],c:COL[Math.random()*4|0]}))};
  addEventListener('resize',rs);rs();const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tick=()=>{x.clearRect(0,0,W,H);P.forEach(p=>{p.y-=p.v;if(p.y<-30){p.y=H+30;p.x=Math.random()*W}x.font=p.s+'px JetBrains Mono,monospace';x.fillStyle=p.c;x.globalAlpha=.09;x.fillText(p.g,p.x,p.y)});still||requestAnimationFrame(tick)};tick()})();
const SQLJS='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/';let sqlP;
const loadSql=()=>sqlP||(sqlP=new Promise((ok,no)=>{const s=document.createElement('script');s.src=SQLJS+'sql-wasm.js';s.onload=()=>initSqlJs({locateFile:f=>SQLJS+f}).then(ok,no);s.onerror=()=>no(new Error('CDN недоступен'));document.head.append(s)}));
async function execSql(code,t){let SQL;try{SQL=await loadSql()}catch(e){sqlP=null;return{error:'Не удалось загрузить sql.js: '+e.message}}
  const db=new SQL.Database();try{db.exec(SQLSEED);const r=db.exec(code);let tb;if(t.check){const c=db.exec(t.check);if(!c.length)return{error:'Проверочный запрос ничего не вернул'};tb=c[0]}else{if(!r.length)return{error:'Запрос не вернул таблицу. Нужен SELECT.'};tb=r[r.length-1]}const exp=t.tests[0][1];
    return{res:[{x:(t.check?'данные после твоих команд (':'результат запроса (')+tb.values.length+' строк)',ok:JSON.stringify(tb.values)===JSON.stringify(exp),got:JSON.stringify(tb.values),exp:JSON.stringify(exp)}],table:tb,logs:[]}}catch(e){return{error:String(e.message||e)}}finally{db.close()}}
const tableHtml=t=>`<div class="sqlt"><table><tr>${t.columns.map(c=>`<th>${esc(String(c))}</th>`).join('')}</tr>${t.values.slice(0,50).map(r=>`<tr>${r.map(v=>`<td>${esc(String(v))}</td>`).join('')}</tr>`).join('')}</table></div>`;
const crs=t=>t.kind=='php'?'php':t.kind=='sql'?'sql':t.kind?'web':'js';
function mkEd(ed,mode){if(!window.CodeMirror)return;const cm=CodeMirror.fromTextArea(ed,{mode,theme:'material-darker',lineNumbers:true,indentUnit:2,tabSize:2,matchBrackets:true,autoCloseBrackets:true,extraKeys:{'Ctrl-Enter':()=>$('#run').click(),Tab:c=>c.replaceSelection('  ')}});
  cm.on('change',()=>{ed.value=cm.getValue();ed.dispatchEvent(new Event('input'))});ed.cm=cm;cm.setSize('100%',320)}
const PHP_CDN='https://cdn.jsdelivr.net/npm/php-wasm/PhpWeb.mjs';let phpMod;
async function execPhp(code,tests){const out=[],err=[];
  try{phpMod=phpMod||await import(PHP_CDN)}catch(e){return{error:'Не удалось загрузить PHP-движок (php-wasm) из CDN. Нужен интернет. '+e.message}}
  const php=new phpMod.PhpWeb();php.addEventListener('output',e=>out.push([].concat(e.detail).join('')));php.addEventListener('error',e=>err.push([].concat(e.detail).join('')));
  const body=code.replace(/^\s*<\?php/,'')+'\n'+tests.map(([x])=>`echo "\\n@@T@@"; echo json_encode(${x}, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);`).join('\n');
  try{await Promise.race([php.run('<?php\n'+body),new Promise((_,r)=>setTimeout(()=>r(new Error('таймаут 30с')),30000))])}catch(e){return{error:String(e.message||e)}}
  const parts=out.join('').split('\n@@T@@');if(parts.length<=tests.length)return{error:'PHP сообщил об ошибке:\n'+(err.join('')||parts[0]).slice(0,500)};
  return{res:tests.map(([x,exp],i)=>{let ok=false;try{ok=JSON.stringify(JSON.parse(parts[i+1]))===JSON.stringify(exp)}catch{}return{x,ok,got:parts[i+1],exp:JSON.stringify(exp)}}),logs:[parts[0]].filter(s=>s.trim())}}
const startCode=t=>t.prev&&localStorage['ja_code_'+S.me.name+'_'+t.prev]||t.starter||'// пиши код здесь\n';
function taskView(){const t=S.cur,done=S.me.solved.includes(t.id);
  $('#main').innerHTML=`<div class="task"><div><button class="btn g" onclick="go('${S.blitz?'blitz':'map'}')">← назад</button><h2 style="margin-top:14px">${t.title}</h2><p class="sub">${S.tracks[t.track]} · ${t.xp} XP ${done?'· ✓ решено':''}${t.id==S.daily?' · ⭐ задача дня: +50% XP':''}</p><p>${chLink(t.id)}</p>
  <div class="card"><p>${t.theory}</p><p><b>Задача.</b> ${t.task}</p>${t.hint?`<details><summary>Подсказка</summary>${t.hint}</details>`:''}</div></div>
  <div><textarea id="ed" spellcheck="false">${esc(startCode(t))}</textarea><div class="acts"><button class="btn" id="run">Запустить ▶</button><button class="btn g" id="rst">Сбросить</button><span class="timer" id="tm"></span></div><div id="prev"></div><div id="out"></div></div></div>`;
  const ed=$('#ed');mkEd(ed,{html:'htmlmixed',css:'css',sql:'text/x-sql',php:'application/x-httpd-php'}[t.kind]||'javascript');ed.onkeydown=e=>{if(e.key=='Tab'){e.preventDefault();document.execCommand('insertText',false,'  ')}if(e.key=='Enter'&&e.ctrlKey)run()};
  if(t.dom||(t.kind&&!['php','sql'].includes(t.kind))){const src=()=>t.kind=='html'?ed.value:t.kind=='css'?t.dom+'<style>'+ed.value+'</style>':t.dom,pv=()=>{const f=document.createElement('iframe');f.sandbox='';f.className='prev';f.srcdoc=src();$('#prev').replaceChildren(f)};pv();if(t.kind)ed.addEventListener('input',()=>{clearTimeout(S.pv);S.pv=setTimeout(pv,250)})}
  $('#run').onclick=run;$('#rst').onclick=()=>ed.cm?ed.cm.setValue(startCode(t)):ed.value=startCode(t);
  if(S.blitz){clearInterval(S.tick);S.tick=setInterval(()=>{const s=300-Math.floor((Date.now()-S.blitz)/1e3);$('#tm').textContent=s>0?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:'время вышло';if(s<=0)clearInterval(S.tick)},500)}}

const WSRC=`const J=v=>JSON.stringify(v,(k,x)=>x&&typeof x=='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)):x);onmessage=async e=>{const{code,tests}=e.data,logs=[];console.log=(...a)=>logs.push(a.map(x=>typeof x=='object'?JSON.stringify(x):String(x)).join(' '));
try{(0,eval)(code+'\\n;globalThis.__ev=(x)=>eval(x);')}catch(err){return postMessage({error:String(err),logs})}const res=[];
for(const[x,exp]of tests){try{const v=await Promise.race([__ev(x),new Promise((_,r)=>setTimeout(()=>r('таймаут 2с'),2000))]);res.push({x,ok:J(v)===J(exp),got:JSON.stringify(v),exp:JSON.stringify(exp)})}catch(err){res.push({x,ok:false,got:String(err)})}}postMessage({res,logs})}`;
function execDom(code,tests,html,host,kind){return new Promise(ok=>{const f=document.createElement('iframe');f.sandbox='allow-scripts';f.className='prev';
  f.srcdoc=(kind=='html'?code:kind=='css'?html+'<style>'+code+'</style>':html)+`<script>const PM=r=>parent.postMessage(r,'*');${WSRC.split('postMessage(').join('PM(')}<\/script>`;
  const k=setTimeout(()=>{removeEventListener('message',h);ok({error:'Слишком долго (>5с)'})},5000);
  const h=e=>{if(e.source!==f.contentWindow)return;clearTimeout(k);removeEventListener('message',h);ok(e.data)};addEventListener('message',h);
  f.onload=()=>f.contentWindow.postMessage({code:kind?'':code,tests},'*');host.replaceChildren(f)})}
function exec(code,tests){return new Promise(ok=>{const w=new Worker(URL.createObjectURL(new Blob([WSRC])));
  const k=setTimeout(()=>{w.terminate();ok({error:'Бесконечный цикл или слишком долго (>5с)'})},5000);
  w.onmessage=e=>{clearTimeout(k);w.terminate();ok(e.data)};w.onerror=e=>{clearTimeout(k);ok({error:e.message})};w.postMessage({code,tests})})}
async function run(){clearTimeout(S.pv);const t=S.cur,r=await(t.kind=='php'?execPhp($('#ed').value,t.tests):t.kind=='sql'?execSql($('#ed').value,t):t.dom||t.kind?execDom($('#ed').value,t.tests,t.dom,$('#prev'),t.kind):exec($('#ed').value,t.tests)),o=$('#out');
  if(r.error)return o.innerHTML=`<div class="res">Ошибка: ${esc(r.error)}</div>`;
  const all=r.res.every(x=>x.ok);if(all)localStorage['ja_code_'+S.me.name+'_'+t.id]=$('#ed').value;
  o.innerHTML=(all?'<div class="win">✓ Все тесты пройдены</div>':'')+r.res.map((x,i)=>`<div class="res ${x.ok?'ok':''}" style="animation-delay:${i*90}ms">${x.ok?'✓':'✗'} ${esc(x.x.length>60?x.x.slice(0,57)+'…':x.x)}${x.ok?'':` → получено ${esc(x.got??'undefined')}, ждали ${esc(x.exp??'')}`}</div>`).join('')+(r.table?tableHtml(r.table):'')+(r.logs.length?`<pre>${esc(r.logs.join('\n'))}</pre>`:'');
  if(all&&!S.me.solved.includes(t.id)){const j=await api('/solve',{body:{id:t.id,mode:S.blitz?'blitz':'learn',secs:(Date.now()-S.t0)/1e3}});
    const l0=lvl(S.me.xp);S.me=await api('/me');head();checkAch();if(lvl(S.me.xp)>l0)levelUp();toast(`+${j.gain} XP${j.bonus?` (бонус +${j.bonus})`:''}`);confetti()}}

function sandView(){$('#main').innerHTML=`<h2>Песочница</h2><p class="sub">Пиши любой JavaScript. <code>console.log</code> выводится ниже. Ctrl+Enter — запуск.</p>
<textarea id="ed" spellcheck="false">const nums = [1, 2, 3, 4, 5];\nconsole.log(nums.map(n => n ** 2));</textarea><div class="acts"><button class="btn" id="run">Запустить ▶</button></div><pre id="o"></pre>`;
  const go=async()=>{const r=await exec($('#ed').value,[]);$('#o').textContent=r.error?'Ошибка: '+r.error:(r.logs||[]).join('\n')||'(нет вывода)'};
  mkEd($('#ed'),'javascript');$('#run').onclick=go;$('#ed').onkeydown=e=>{if(e.key=='Tab'){e.preventDefault();document.execCommand('insertText',false,'  ')}if(e.key=='Enter'&&e.ctrlKey)go()}}

function blitzView(){S.blitz=null;$('#main').innerHTML=`<h2>Блиц</h2><p class="sub">Случайная нерешённая задача, 5 минут. Чем быстрее решишь — тем больше бонус: он удваивается в рейтинге.</p><div class="card"><button class="btn" id="b">Старт ⚡</button></div>`;
  $('#b').onclick=()=>{const pool=S.tasks.filter(t=>!S.me.solved.includes(t.id));if(!pool.length)return toast('Все задачи уже решены!');
    S.blitz=Date.now();S.cur=pool[Math.random()*pool.length|0];S.t0=S.blitz;taskView()}}

async function rankView(){const b=await api('/board'),mx=Math.max(1,...b.map(x=>x.rating));
  $('#main').innerHTML=`<h2>Рейтинг</h2><p class="sub">XP + удвоенные бонусы Блица. Соперники с 🤖 — боты: общий рейтинг потребует сервера.</p><div class="card"><table>${b.map((u,i)=>`<tr class="${u.name==S.me.name?'mine':''}"><td>${i+1}</td><td><b>${esc(u.name)}</b><div class="rb" data-w="${100*u.rating/mx}"></div></td><td>${u.n} задач</td><td align="right">${u.rating}</td></tr>`).join('')}</table></div><div class="card acts"><button class="btn g" onclick="exp()">Скачать прогресс</button><label class="btn g">Загрузить прогресс<input type="file" accept=".json" hidden onchange="imp(this)"></label><span class="sub" style="margin:0">Прогресс хранится в браузере — сохраняйте копию.</span></div>`;
  requestAnimationFrame(()=>document.querySelectorAll('.rb').forEach(e=>e.style.width=e.dataset.w+'%'))}

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');setTimeout(()=>t.classList.remove('on'),2600)}
function confetti(){for(let i=0;i<36;i++){const e=document.createElement('i');e.className='cf';e.style.cssText=`left:${40+Math.random()*20}%;background:${COL[i%4]};--x:${(Math.random()-.5)*600}px;--y:${-200-Math.random()*300}px`;document.body.append(e);setTimeout(()=>e.remove(),1500)}}
window.exp=()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([localStorage.ja||'{}']));l.download='js-arena-progress.json';l.click()};
window.imp=async i=>{try{const d=JSON.parse(await i.files[0].text());if(!d.u)throw 0;SAVE(d);toast('Прогресс загружен');await boot()}catch{toast('Неверный файл')}};
boot();
