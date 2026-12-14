// Тренажёр терминала и Git: виртуальная файловая система + модель репозитория
class Sim{
 constructor(){this.files={};this.dirs=new Set(['/','/home','/home/user']);this.cwd='/home/user';this.git=null;this.hist=[]}
 abs(p){if(!p)return this.cwd;if(p=='~')p='/home/user';else if(p.startsWith('~/'))p='/home/user/'+p.slice(2);const r=[];for(const x of (p.startsWith('/')?p:this.cwd+'/'+p).split('/')){if(!x||x=='.')continue;x=='..'?r.pop():r.push(x)}return '/'+r.join('/')}
 isDir(p){return this.dirs.has(p)}isFile(p){return p in this.files}exists(p){p=this.abs(p);return this.isDir(p)||this.isFile(p)}file(p){return this.files[this.abs(p)]}
 list(d){const pre=d=='/'?'/':d+'/',s=new Set();for(const k of [...Object.keys(this.files),...this.dirs])if(k!=d&&k.startsWith(pre))s.add(k.slice(pre.length).split('/')[0]);return[...s].sort()}
 short(){return this.cwd=='/home/user'?'~':this.cwd.startsWith('/home/user/')?'~'+this.cwd.slice(10):this.cwd}
 // --- git-модель ---
 work(){const r=this.git.root+'/',o={};for(const[k,v]of Object.entries(this.files))if(k.startsWith(r))o[k.slice(r.length)]=v;return o}
 tree(id){return id?this.git.commits[id].tree:{}}
 anc(id){const s=new Set(),st=[id];while(st.length){const x=st.pop();if(!x||s.has(x))continue;s.add(x);st.push(...this.git.commits[x].parents)}return s}
 eq(a,b){const k=Object.keys(a).sort(),l=Object.keys(b).sort();return k.length==l.length&&k.every((x,i)=>x==l[i]&&a[x]===b[x])}
 dirty(){const g=this.git,w=this.work(),ht=this.tree(g.branches[g.head]);if(!this.eq(g.index,ht))return true;return Object.keys(g.index).some(k=>w[k]!==g.index[k])}
 checkout(nw,old){const r=this.git.root+'/';for(const k of Object.keys(old))if(!(k in nw))delete this.files[r+k];for(const[k,v]of Object.entries(nw)){this.files[r+k]=v;const parts=(r+k).split('/');for(let i=2;i<parts.length;i++)this.dirs.add(parts.slice(0,i).join('/'))}this.git.index={...nw}}
 branch(){return this.git&&this.git.head}branches(){return this.git?Object.keys(this.git.branches):[]}merging(){return !!(this.git&&this.git.merge)}
 commits(name){const g=this.git;if(!g)return[];const tip=g.branches[name||g.head];return[...this.anc(tip)].map(i=>({id:i,...g.commits[i]})).sort((a,b)=>b.n-a.n)}
 clean(){const g=this.git;if(!g)return false;const w=this.work(),idx=g.index,ht=this.tree(g.branches[g.head]);return this.eq(idx,ht)&&Object.keys(w).every(k=>w[k]===idx[k])&&Object.keys(idx).every(k=>k in w)}
 has(prefix){return this.hist.some(c=>c==prefix||c.startsWith(prefix+' '))}
 // --- команды ---
 run(line){line=line.trim();if(!line)return'';this.hist.push(line);const t=[...line.matchAll(/"([^"]*)"|'([^']*)'|(\S+)/g)].map(m=>m[1]??m[2]??m[3]);return this.cmd(t)}
 cmd(t){const c=t[0],a=t.slice(1);const need=()=>a.filter(x=>!x.startsWith('-'));
  switch(c){
  case'pwd':return this.cwd;
  case'ls':{const d=this.abs(need()[0]);if(!this.isDir(d))return this.isFile(d)?need()[0]:`ls: нет такого файла или каталога: ${need()[0]}`;const all=a.some(x=>/^-\w*a/.test(x));let l=this.list(d).filter(n=>all||!n.startsWith('.')).map(n=>this.isDir(d=='/'?'/'+n:d+'/'+n)?n+'/':n);if(all&&this.git&&this.git.root==d)l.unshift('.git/');return l.join('  ')}
  case'cd':{const d=this.abs(a[0]||'~');if(!this.isDir(d))return`cd: нет такого каталога: ${a[0]}`;this.cwd=d;return''}
  case'mkdir':{for(const p of need()){const d=this.abs(p);if(this.isDir(d)&&!a.includes('-p'))return`mkdir: каталог существует: ${p}`;const parts=d.split('/');for(let i=2;i<=parts.length;i++){const q=parts.slice(0,i).join('/');if(i<parts.length&&!this.isDir(q)&&!a.includes('-p'))return`mkdir: нет такого каталога: ${p}`;this.dirs.add(q)}}return''}
  case'touch':for(const p of need()){const f=this.abs(p);if(!this.isDir(f.slice(0,f.lastIndexOf('/'))||'/'))return`touch: нет такого каталога: ${p}`;if(!(f in this.files))this.files[f]=''}return'';
  case'cat':{let o=[];for(const p of need()){const f=this.abs(p);if(!this.isFile(f))return`cat: ${p}: нет такого файла`;o.push(this.files[f].replace(/\n$/,''))}return o.join('\n')}
  case'echo':{let i=t.findIndex(x=>x=='>'||x=='>>');const txt=(i<0?a:t.slice(1,i)).join(' ');if(i<0)return txt;const f=this.abs(t[i+1]);if(!t[i+1])return'echo: укажите файл';if(!this.isDir(f.slice(0,f.lastIndexOf('/'))||'/'))return'echo: нет такого каталога';this.files[f]=(t[i]=='>>'&&f in this.files?this.files[f]:'')+txt+'\n';return''}
  case'rm':{const rec=a.some(x=>/^-\w*[rR]/.test(x));for(const p of need()){const f=this.abs(p);if(this.isFile(f))delete this.files[f];else if(this.isDir(f)){if(!rec)return`rm: ${p}: это каталог (нужен -r)`;for(const k of Object.keys(this.files))if(k.startsWith(f+'/'))delete this.files[k];for(const k of [...this.dirs])if(k==f||k.startsWith(f+'/'))this.dirs.delete(k)}else return`rm: ${p}: нет такого файла`}return''}
  case'mv':case'cp':{const[s,d]=need();const sp=this.abs(s);let dp=this.abs(d);if(!this.isFile(sp))return`${c}: ${s}: нет такого файла`;if(this.isDir(dp))dp+='/'+sp.split('/').pop();this.files[dp]=this.files[sp];if(c=='mv')delete this.files[sp];return''}
  case'clear':return'\u0000clear';
  case'help':return'Команды: pwd, ls [-a], cd, mkdir [-p], touch, cat, echo "текст" > файл, rm [-r], mv, cp, clear\nGit: git init|status|add|commit -m|log --oneline|branch|switch [-c]|merge';
  case'git':return this.git_(a);
  default:return`${c}: команда не найдена (введи help)`}}
 git_(a){const c=a[0];let g=this.git;
  if(c=='init'){if(g)return'Репозиторий уже создан';this.git={root:this.cwd,commits:{},branches:{},head:'main',index:{},merge:null,n:0};return`Initialized empty Git repository in ${this.cwd}/.git/`}
  if(!g)return'fatal: not a git repository (or any of the parent directories): .git';
  const hd=g.branches[g.head],ht=this.tree(hd),hash=n=>((n*2654435761)>>>0).toString(16).padStart(8,'0').slice(0,7);
  switch(c){
  case'status':{const w=this.work(),idx=g.index,st=[],un=[],ut=[];
   for(const k of new Set([...Object.keys(idx),...Object.keys(ht)]))if(!(k in idx))st.push('deleted:    '+k);else if(!(k in ht))st.push('new file:   '+k);else if(idx[k]!==ht[k])st.push('modified:   '+k);
   for(const k of new Set([...Object.keys(w),...Object.keys(idx)]))if(!(k in w))un.push('deleted:    '+k);else if(!(k in idx))ut.push(k);else if(w[k]!==idx[k])un.push('modified:   '+k);
   let o='On branch '+g.head+'\n';if(g.merge)o+='У вас не завершено слияние: разреши конфликты, сделай git add и git commit.\n';if(!hd)o+='\nNo commits yet\n';
   const sec=(t,l)=>l.length?`\n${t}\n`+l.map(x=>'\t'+x).join('\n')+'\n':'';o+=sec('Changes to be committed:',st)+sec('Changes not staged for commit:',un)+sec('Untracked files:',ut);
   if(!st.length&&!un.length&&!ut.length)o+='nothing to commit, working tree clean';return o.trimEnd()}
  case'add':{let ts=a.slice(1).map(x=>x=='-A'||x=='--all'?'.':x);if(!ts.length)return'Nothing specified, nothing added.';const w=this.work();
   for(const t of ts){const p=this.abs(t),r=p==g.root?'':p.slice(g.root.length+1),m=k=>r===''||k===r||k.startsWith(r+'/');
    if(!Object.keys(w).some(m)&&!Object.keys(g.index).some(m)&&r!=='')return`fatal: pathspec '${t}' did not match any files`;
    for(const k of Object.keys(w))if(m(k))g.index[k]=w[k];for(const k of Object.keys(g.index))if(m(k)&&!(k in w))delete g.index[k]}return''}
  case'commit':{let m=null,all=false;for(let i=1;i<a.length;i++){const x=a[i];if(/^-[am]+$/.test(x)){if(x.includes('a'))all=true;if(x.includes('m'))m=a[++i]}}
   if(m==null)return'Укажите сообщение: git commit -m "текст"';
   if(all){const w=this.work();for(const k of Object.keys(g.index)){if(k in w)g.index[k]=w[k];else delete g.index[k]}}
   if(Object.values(g.index).some(v=>v.includes('<<<<<<<')))return'error: в файлах остались маркеры конфликта (<<<<<<<). Исправь файл и сделай git add.';
   if(!g.merge&&this.eq(g.index,ht))return'nothing to commit, working tree clean';
   const id=hash(++g.n);g.commits[id]={msg:m,parents:[hd,...(g.merge?[g.merge]:[])].filter(Boolean),tree:{...g.index},n:g.n};g.branches[g.head]=id;g.merge=null;return`[${g.head} ${id}] ${m}`}
  case'log':{if(!hd)return'fatal: у ветки пока нет коммитов';return this.commits().map(x=>`${x.id}${x.id==hd?` (HEAD -> ${g.head})`:''} ${x.msg}`).join('\n')}
  case'branch':{const n=a.filter(x=>!x.startsWith('-'))[0];if(a[1]=='-d'||a[1]=='-D'){if(!g.branches[a[2]])return'error: ветка не найдена';if(a[2]==g.head)return'error: нельзя удалить текущую ветку';delete g.branches[a[2]];return'Deleted branch '+a[2]}
   if(!n)return Object.keys(g.branches).sort().map(b=>(b==g.head?'* ':'  ')+b).join('\n')||'* '+g.head;if(!hd)return'fatal: нужен хотя бы один коммит';if(g.branches[n])return`fatal: ветка '${n}' уже существует`;g.branches[n]=hd;return''}
  case'switch':case'checkout':{const mk=a[1]=='-c'||a[1]=='-b'||a[1]=='-C',n=mk?a[2]:a[1];if(!n)return'Укажите ветку';
   if(mk){if(g.branches[n])return`fatal: ветка '${n}' уже существует`;if(!hd)return'fatal: нужен хотя бы один коммит';g.branches[n]=hd;g.head=n;return`Switched to a new branch '${n}'`}
   if(!(n in g.branches))return`fatal: неизвестная ветка '${n}'`;if(this.dirty())return'error: есть незакоммиченные изменения. Сделай commit (в этом тренажёре переключение с изменениями запрещено).';
   const old=ht;g.head=n;this.checkout(this.tree(g.branches[n]),old);return`Switched to branch '${n}'`}
  case'merge':{const n=a[1],o=g.branches[n];if(!n||!o)return`merge: ветка '${n||''}' не найдена`;if(g.merge)return'error: слияние уже начато';if(this.dirty())return'error: сначала закоммить изменения';
   const ha=this.anc(hd),oa=this.anc(o);if(ha.has(o))return'Already up to date.';
   if(oa.has(hd)){const old=ht;g.branches[g.head]=o;this.checkout(this.tree(o),old);return'Fast-forward'}
   const common=[...ha].filter(x=>oa.has(x)).sort((x,y)=>g.commits[y].n-g.commits[x].n),bt=this.tree(common[0]),ot=this.tree(o),res={},conf=[];
   for(const k of new Set([...Object.keys(bt),...Object.keys(ht),...Object.keys(ot)])){const b=bt[k],x=ht[k],y=ot[k];let v;if(x===y)v=x;else if(x===b)v=y;else if(y===b)v=x;else{conf.push(k);v=x}if(v!==undefined)res[k]=v}
   this.checkout(res,ht);
   if(!conf.length){const id=hash(++g.n);g.commits[id]={msg:`Merge branch '${n}'`,parents:[hd,o],tree:{...res},n:g.n};g.branches[g.head]=id;return`Merge made by the 'ort' strategy.`}
   const r=g.root+'/';for(const k of conf){const e=s=>(s??'').replace(/\n$/,'');this.files[r+k]=`<<<<<<< HEAD\n${e(ht[k])}\n=======\n${e(ot[k])}\n>>>>>>> ${n}\n`}
   g.merge=o;return conf.map(k=>`CONFLICT (content): Merge conflict in ${k}`).join('\n')+'\nAutomatic merge failed; fix conflicts and then commit the result.'}
  default:return`git ${c}: в тренажёре не поддерживается`}}
}
// ---------- интерфейс терминала внутри урока ----------
function termSetup(L,i,sim){const s=L.steps[i],n=sim.hist.length;(s.setup||[]).forEach(c=>sim.run(c));sim.hist.length=n}
function termEnsure(L,i){if(LS.simFor!=L.id||!LS.sim){termRebuild(L,i);return}
  for(let k=0;k<=i;k++)if(!LS.setup.has(k)){LS.setup.add(k);termSetup(L,k,LS.sim)}}
function termRebuild(L,i){LS.sim=new Sim();LS.simFor=L.id;LS.setup=new Set();LS.tlog=[];for(let k=0;k<i;k++){LS.setup.add(k);termSetup(L,k,LS.sim);(L.steps[k].sol||[]).forEach(c=>LS.sim.run(c))}termEnsure(L,i)}
function termMount(L,st){termEnsure(L,LS.i);const sim=()=>LS.sim;
  $('.lw').innerHTML=`<div class="term"><div class="tout"></div><div class="tin"><span class="tp"></span><input id="tcmd" autocomplete="off" spellcheck="false" placeholder="введи команду и нажми Enter (help — список команд)"></div></div><div class="acts"><button class="btn g" id="lchk">✓ Проверить</button><button class="btn g" id="lsol">💡 Показать решение</button><button class="btn g" id="lrst">↺ Сначала</button></div><div id="lres"></div>`;
  const out=$('.tout'),inp=$('#tcmd'),hist=[];let hi=0;const prompt=()=>'user@arena:'+sim().short()+'$';
  const draw=()=>{out.innerHTML=LS.tlog.map(([p,c,o])=>`<div class="tl"><b>${esc(p)}</b> ${esc(c)}</div>${o?`<pre>${esc(o)}</pre>`:''}`).join('');out.scrollTop=out.scrollHeight;$('.tp').textContent=prompt()+' '};
  const goals=async()=>{const res=st.goals.map(([l,f])=>{let ok=false;try{ok=!!f(sim())}catch{}return[l,ok]}),all=res.every(r=>r[1]);
    $('#lres').innerHTML=(all?'<div class="win">✓ Верно! Можно идти дальше</div>':'')+res.map(([l,ok])=>`<div class="res ${ok?'ok':''}">${ok?'✓':'○'} ${esc(l)}</div>`).join('');
    if(all&&!lsDone().has(L.id+'/'+LS.i)){await lessonDone(L,5);confetti();$('#lnext')&&$('#lnext').classList.add('pulse')}};
  const exec=async c=>{const p=prompt(),o=sim().run(c);if(o=='\u0000clear')LS.tlog=[];else LS.tlog.push([p,c,o]);draw();await goals()};
  inp.onkeydown=e=>{if(e.key=='Enter'){const c=inp.value;inp.value='';if(c.trim()){hist.push(c);hi=hist.length;exec(c)}}else if(e.key=='ArrowUp'&&hi>0)inp.value=hist[--hi]||'';else if(e.key=='ArrowDown')inp.value=hist[++hi]||''};
  $('#lchk').onclick=goals;$('#lsol').onclick=async()=>{for(const c of st.sol||[])await exec(c)};$('#lrst').onclick=()=>{termRebuild(L,LS.i);termMount(L,st)};
  draw();goals();inp.focus()}

function termSkip(L){const st=L.steps[LS.i];if(st.mode!='term'||!LS.sim||LS.simFor!=L.id)return;let ok=false;try{ok=st.goals.every(([l,f])=>f(LS.sim))}catch{}
  if(!ok){LS.tlog.push(['#','','Шаг пропущен — тренажёр выполнил решение, чтобы следующий шаг продолжался с нужного состояния.']);(st.sol||[]).forEach(c=>LS.sim.run(c))}}
