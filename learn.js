const LS={id:null,i:0,cur:null,code:{}},LANGN={html:'HTML',css:'CSS',js:'JavaScript',sql:'SQL',php:'PHP',ts:'TypeScript',cli:'Терминал и Git'};
const ORDER={html:['l_html1','l_html2','l_html6','l_html3','l_html5','l_html4'],css:['l_css1','l_css8','l_css2','l_css3','l_css6','l_css4','l_css5','l_css7'],js:['l_js1','l_js2','l_js5','l_js8','l_js6','l_js3','l_js7','l_js4','l_node1'],sql:['l_sql1','l_sql2','l_sql3','l_sql4','l_sql5'],php:['l_php1','l_php2','l_php3'],ts:['l_ts1','l_ts2','l_ts3'],cli:['l_cli1','l_git1','l_git2']};
const lessonsOf=k=>(ORDER[k]||[]).map(id=>LESSONS.find(l=>l.id==id)).filter(Boolean),lmode=()=>localStorage.ja_lmode||'linear';
const isLocked=(k,idx)=>lmode()=='linear'&&idx>0&&lsProg(lessonsOf(k)[idx-1])<lessonsOf(k)[idx-1].steps.length;
const plS=n=>n%10==1&&n%100!=11?'шаг':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'шага':'шагов';
const lsDone=()=>new Set(S.me.lessons||[]),lsProg=L=>L.steps.filter((s,k)=>lsDone().has(L.id+'/'+k)).length;
const stepFiles=st=>st.files||{code:st.code},modeOf=(L,k)=>k=='html'?'htmlmixed':k=='css'?'css':k=='js'?'javascript':({sql:'text/x-sql',php:'application/x-httpd-php',js:'javascript',ts:'text/typescript'})[L.lang];
const lsFull=()=>`<style>body{font:15px system-ui;margin:10px}</style><style>${LS.code.css||''}</style>${LS.code.html||''}<script>${LS.code.js||''}<\/script>`;
function learnView(){if(LS.id)return lessonPlayer();
  $('#main').innerHTML='<h2>Интерактивные уроки</h2><p class="sub">Короткий шаг: читаешь объяснение, пишешь код справа, жмёшь «Проверить». Результат виден сразу.</p>'+
  `<div class="lmode"><button class="btn ${lmode()=='linear'?'':'g'}" onclick="localStorage.ja_lmode='linear';learnView()">По порядку</button><button class="btn ${lmode()=='free'?'':'g'}" onclick="localStorage.ja_lmode='free';learnView()">Свободный доступ</button><small>${lmode()=='linear'?'Следующий урок открывается после предыдущего.':'Все уроки открыты.'}</small></div>`+
  Object.entries(LANGN).map(([k,n])=>{const ls=lessonsOf(k),tot=ls.reduce((a,l)=>a+l.steps.length,0),dn=ls.reduce((a,l)=>a+lsProg(l),0);return ls.length?`<h3 class="lg">${n} <small style="color:var(--m);font-weight:400">· пройдено ${dn} из ${tot} ${plS(tot)}</small></h3><div class="grid3">${ls.map((l,i)=>{const p=lsProg(l),lk=isLocked(k,i);return`<div class="card lc ${lk?'lock':''}"><b>${lk?'🔒 ':(p==l.steps.length?'✅ ':'')}${i+1}. ${l.title}</b><small>${l.level} · ${l.steps.length} ${plS(l.steps.length)}</small><p>${lk?'Сначала пройди: «'+ls[i-1].title+'»':l.desc}</p><div class="xpbar"><i style="width:${100*p/l.steps.length}%"></i></div><button class="btn" ${lk?'disabled':''} onclick="openLesson('${l.id}')">${p?(p==l.steps.length?'Повторить':'Продолжить'):'Начать'}</button></div>`}).join('')}</div>`:''}).join('')}
window.openLesson=id=>{const L=LESSONS.find(l=>l.id==id),d=lsDone(),k=L.steps.findIndex((s,i)=>!d.has(id+'/'+i));LS.id=id;LS.i=k<0?0:k;learnView()};
function lsNav(L,hasChk){  $('#lback').onclick=()=>{LS.id=null;learnView()};$('#lprev').onclick=()=>{LS.i--;lessonPlayer()};
  $('#lnext').onclick=async()=>{termSkip(L);if(!hasChk)await lessonDone(L,2);if(LS.i>=L.steps.length-1){toast('Урок пройден! 🎉');confetti();LS.id=null;learnView()}else{LS.i++;lessonPlayer()}};
}
function lessonPlayer(){const L=LESSONS.find(l=>l.id==LS.id),st=L.steps[LS.i],d=lsDone(),hasChk=!!(st.tests||st.expect!==undefined||st.goals||st.mode=='ts');
  LS.code={...stepFiles(st)};LS.cur=(L.lang=='css'&&LS.code.css!==undefined)?'css':(L.lang=='js'&&LS.code.js!==undefined)?'js':Object.keys(LS.code)[0];
  $('#main').innerHTML=`<div class="lp"><div class="lt card"><div class="lh"><button class="btn g" id="lback">← уроки</button><small>${L.title} · шаг ${LS.i+1} из ${L.steps.length}</small></div>
  <div class="xpbar"><i style="width:${100*(LS.i+1)/L.steps.length}%"></i></div><h3>${st.t}</h3><div class="tx">${st.h}</div>
  <div class="acts"><button class="btn g" id="lprev" ${LS.i?'':'disabled'}>◀ Назад</button><button class="btn" id="lnext">${LS.i==L.steps.length-1?'Завершить ✓':'Далее ▶'}</button></div>
  <div class="ldots">${L.steps.map((s,k)=>`<i class="${k==LS.i?'cur':d.has(L.id+'/'+k)?'ok':''}"></i>`).join('')}</div></div>
  <div class="lw"><div class="ftabs" id="ltabs"></div><textarea id="led"></textarea>
  <div class="acts"><button class="btn" id="run">▶ ${st.mode=='web'?'Обновить':'Запустить'}</button>${hasChk?'<button class="btn g" id="lchk">✓ Проверить</button>':''}${st.sol?'<button class="btn g" id="lsol">💡 Решение</button>':''}<button class="btn g" id="lrst">↺ Сбросить</button></div>
  <div id="lout" class="lout"></div><div id="lres"></div></div></div>`;
  if(st.mode=='term'){lsNav(L,hasChk);return termMount(L,st)}
  const ed=$('#led'),tabs=()=>{const ks=Object.keys(LS.code);$('#ltabs').innerHTML=ks.length>1?ks.map(k=>`<button class="${k==LS.cur?'on':''}" data-k="${k}">${{html:'HTML',css:'CSS',js:'JavaScript'}[k]}</button>`).join(''):''},
  setEd=()=>{const v=LS.code[LS.cur],m=modeOf(L,LS.cur);if(ed.cm){ed.cm.setOption('mode',m);ed.cm.setValue(v)}else ed.value=v},
  preview=()=>{const f=document.createElement('iframe');f.sandbox='allow-scripts';f.className='prev big';f.srcdoc=lsFull();$('#lout').replaceChildren(f)};
  ed.value=LS.code[LS.cur];mkEd(ed,modeOf(L,LS.cur));tabs();
  ed.addEventListener('input',()=>{LS.code[LS.cur]=ed.value;if(st.mode=='web'){clearTimeout(S.lp);S.lp=setTimeout(preview,500)}});
  $('#ltabs').onclick=e=>{const k=e.target.dataset.k;if(k){LS.cur=k;tabs();setEd()}};
  if(st.mode=='web')preview();else $('#lout').innerHTML='<p class="sub">Нажми «Запустить» (или Ctrl+Enter).</p>';
  lsNav(L,hasChk);
  $('#lrst').onclick=()=>{LS.code={...stepFiles(st)};setEd();tabs();if(st.mode=='web')preview();$('#lres').innerHTML=''};
  if($('#lsol'))$('#lsol').onclick=()=>{Object.assign(LS.code,typeof st.sol=='object'?st.sol:{code:st.sol});setEd();if(st.mode=='web')preview()};
  $('#run').onclick=async()=>{clearTimeout(S.lp);const o=$('#lout');if(st.mode=='web')return preview();o.innerHTML='<p class="sub">Выполняю…</p>';
    try{if(st.mode=='js'){const r=await exec(LS.code.code,[]);o.innerHTML=`<pre class="gen">${esc(r.error?'Ошибка: '+r.error:(r.logs||[]).join('\n')||'(нет вывода)')}</pre>`}
    else if(st.mode=='ts'){const r=await tsStep(st,LS.code.code,true);o.innerHTML=diagHtml(r.diags)+(r.out?`<pre class="gen">${esc(r.out)}</pre>`:'')}
    else if(st.mode=='sql'){const t=await lsSql(LS.code.code,false,st.check);o.innerHTML=t?tableHtml(t):'<p class="sub">Выполнено, строк не вернулось.</p>'}
    else{const r=await phpOut(LS.code.code);o.innerHTML=`<pre class="gen">${esc(r.out||r.err||'(нет вывода)')}</pre>`}}catch(e){o.innerHTML=`<pre class="gen">Ошибка: ${esc(e.message||String(e))}</pre>`}};
  if($('#lchk'))$('#lchk').onclick=async()=>{clearTimeout(S.lp);const R=$('#lres');R.innerHTML='<p class="sub">Проверяю…</p>';let res,err;
    try{if(st.mode=='web'){const pre="const q=s=>document.querySelector(s),qa=s=>document.querySelectorAll(s),g=(s,p)=>getComputedStyle(q(s))[p];",r=await execDom(lsFull(),st.tests.map(([x,e])=>[`(()=>{${pre}return (${x})})()`,e]),'',$('#lout'),'html');err=r.error;res=r.res}
    else if(st.mode=='js'){const r=await exec(LS.code.code,st.tests);err=r.error;res=r.res;if(!err&&r.logs&&r.logs.length)$('#lout').innerHTML=`<pre class="gen">${esc(r.logs.join('\n'))}</pre>`}
    else if(st.mode=='ts'){const r=await tsStep(st,LS.code.code,false);$('#lout').innerHTML=diagHtml(r.diags);res=r.res}
    else if(st.mode=='sql'){const t=await lsSql(LS.code.code,true,st.check);$('#lout').innerHTML=tableHtml(t);const got=JSON.stringify(t.values),exp=JSON.stringify(st.expect);res=[{x:'результат запроса ('+t.values.length+' строк)',ok:st.expectRe?new RegExp(st.expectRe).test(got):got===exp,got,exp:st.expectRe?'шаблон '+st.expectRe:exp}]}
    else{const r=await phpOut(LS.code.code);$('#lout').innerHTML=`<pre class="gen">${esc(r.out||r.err||'(нет вывода)')}</pre>`;res=[{x:'вывод программы',ok:r.out.trim()===st.expect,got:JSON.stringify(r.out.trim()),exp:JSON.stringify(st.expect)}]}}catch(e){err=e.message||String(e)}
    if(err)return R.innerHTML=`<div class="res">Ошибка: ${esc(String(err))}</div>`;const all=res.every(x=>x.ok);
    R.innerHTML=(all?'<div class="win">✓ Верно! Можно идти дальше</div>':'')+res.map((x,i)=>`<div class="res ${x.ok?'ok':''}" style="animation-delay:${i*90}ms">${x.ok?'✓':'✗'} ${esc(x.x.length>70?x.x.slice(0,67)+'…':x.x)}${x.ok?'':` → получено ${esc(String(x.got??'undefined'))}, ждали ${esc(String(x.exp??''))}`}</div>`).join('');
    if(all){await lessonDone(L,5);confetti();$('#lnext').classList.add('pulse')}}}
async function lsSql(code,keepEmpty,check){const SQL=await loadSql(),db=new SQL.Database();try{db.exec(SQLSEED);const r=db.exec(code);if(check){const c=db.exec(check);return c.length?c[c.length-1]:{columns:[],values:[]}}if(!r.length){if(keepEmpty)return{columns:[],values:[]};return null}return r[r.length-1]}finally{db.close()}}
async function phpOut(code){const out=[],err=[];try{phpMod=phpMod||await import(PHP_CDN)}catch(e){throw new Error('Не удалось загрузить PHP-движок (CDN). Нужен интернет.')}
  const php=new phpMod.PhpWeb();php.addEventListener('output',e=>out.push([].concat(e.detail).join('')));php.addEventListener('error',e=>err.push([].concat(e.detail).join('')));
  await Promise.race([php.run(code.trim().startsWith('<?')?code:'<?php\n'+code),new Promise((_,r)=>setTimeout(()=>r(new Error('таймаут 30 с')),30000))]);return{out:out.join(''),err:err.join('')}}
async function lessonDone(L,xp){const key=L.id+'/'+LS.i;if(lsDone().has(key))return;const l0=lvl(S.me.xp),j=await api('/xp',{body:{id:key,xp}});S.me=await api('/me');head();if(j.gain){toast('+'+j.gain+' XP');if(lvl(S.me.xp)>l0)levelUp()}}

// ---------- TypeScript: настоящий компилятор с CDN ----------
const TSB='https://cdn.jsdelivr.net/npm/typescript@5.4.5/lib/';let tsP;const tsLibs={},tsSF={};
const loadTs=()=>tsP||(tsP=(async()=>{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=TSB+'typescript.js';s.onload=ok;s.onerror=()=>no(new Error('CDN недоступен'));document.head.append(s)});
  const get=async n=>{if(n in tsLibs)return;tsLibs[n]='';const r=await fetch(TSB+n);if(!r.ok){tsLibs[n]=null;return}const t=await r.text();tsLibs[n]=t;await Promise.all([...t.matchAll(/\/\/\/ <reference lib="([^"]+)"/g)].map(m=>get('lib.'+m[1].toLowerCase()+'.d.ts')))};
  await get('lib.es2020.d.ts');return window.ts})().catch(e=>{tsP=null;throw e}));
function tsDiag(code){const files={'main.ts':code+'\nexport {};','globals.d.ts':'declare const console: { log(...a: any[]): void };'},key=n=>n.split('/').pop(),txt=n=>files[key(n)]??tsLibs[key(n)],T=window.ts;
  const host={getSourceFile:(n,l)=>{const k=key(n);if(k in files)return T.createSourceFile(n,files[k],l);if(tsLibs[k]==null)return undefined;return tsSF[k]??(tsSF[k]=T.createSourceFile(n,tsLibs[k],l))},getDefaultLibFileName:()=>'lib.es2020.d.ts',writeFile(){},getCurrentDirectory:()=>'/',getDirectories:()=>[],fileExists:n=>txt(n)!=null,readFile:txt,getCanonicalFileName:n=>n,useCaseSensitiveFileNames:()=>true,getNewLine:()=>'\n'};
  const p=T.createProgram(['main.ts','globals.d.ts'],{strict:true,noEmit:true,target:T.ScriptTarget.ES2020,module:T.ModuleKind.ESNext,lib:['lib.es2020.d.ts'],types:[]},host);
  return T.getPreEmitDiagnostics(p).map(d=>({code:d.code,msg:T.flattenDiagnosticMessageText(d.messageText,'\n').split('\n')[0],line:d.file&&d.start!=null?d.file.getLineAndCharacterOfPosition(d.start).line+1:0}))}
const diagHtml=d=>d.length?'<div class="diags">'+d.map(x=>`<div class="res">строка ${x.line}: <b>TS${x.code}</b> ${esc(x.msg)}</div>`).join('')+'</div>':'<div class="res ok">✓ Ошибок типов нет</div>';
async function tsStep(st,code,run){const T=await loadTs(),diags=tsDiag(code),js=T.transpileModule(code,{compilerOptions:{target:T.ScriptTarget.ES2020,module:T.ModuleKind.None}}).outputText;let res=[],out='';
  if(run){const r=await exec(js,[]);out=r.error?'Ошибка выполнения: '+r.error:(r.logs||[]).join('\n');return{diags,res,out}}
  if(st.expectErr){const cs=diags.map(d=>d.code);res=st.expectErr.map(c=>({x:'ожидается ошибка TS'+c,ok:cs.includes(c),got:cs.length?'найдено: '+cs.map(x=>'TS'+x).join(', '):'ошибок нет',exp:'TS'+c}))}
  else{res=[{x:'ошибок типов нет',ok:diags.length==0,got:diags.slice(0,3).map(d=>'строка '+d.line+': TS'+d.code+' '+d.msg).join(' | '),exp:'0 ошибок'}];
    if(!diags.length&&st.tests){const r=await exec(js,st.tests);if(r.error)res.push({x:'запуск программы',ok:false,got:r.error,exp:''});else res.push(...r.res)}}
  return{diags,res,out}}
