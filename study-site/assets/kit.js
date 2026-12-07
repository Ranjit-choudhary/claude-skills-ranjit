/* ===== Study-site kit v2 · engine =====
   Works on plain page markup (see the skill for the contract). Optional globals set before this script:
   window.CHECKS = [{at:'sectionId', q, o:[...], a:index, why, src}]   window.CARDS = [[term, answer], ...]
   window.WIDGETS = {name:{init(){}}} for page-specific interactives (run after the engine). */
(function(){
const B=document.body,PAGE=B.dataset.page||'page',KIND=B.dataset.kind||'chapter',EST=+(B.dataset.est||0);
const store={get(k,d){try{const v=localStorage.getItem('ss2:'+PAGE+':'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('ss2:'+PAGE+':'+k,JSON.stringify(v));}catch(e){}}};
const gstore={get(k,d){try{const v=localStorage.getItem('ss2:'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('ss2:'+k,JSON.stringify(v));}catch(e){}}};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const fold=t=>{let o='';for(const c of t)o+=(c.normalize('NFD')[0]||c).toLowerCase();return o;};
const I=p=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC={search:I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),x:I('<path d="M6 6l12 12M18 6L6 18"/>'),left:I('<path d="M15 6l-6 6 6 6"/>'),prev:I('<path d="M15 6l-6 6 6 6"/>'),next:I('<path d="M9 6l6 6-6 6"/>'),
 copy:I('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),ok:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),list:I('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'),
 play:I('<path d="M7 5l12 7-12 7z"/>'),pause:I('<path d="M8 5v14M16 5v14"/>'),reset:I('<path d="M4 4v6h6"/><path d="M4.5 15a8 8 0 1 0 1.9-8.3L4 10"/>'),arrow:I('<path d="M5 12h14M13 6l6 6-6 6"/>'),
 info:I('<path d="M12 11v5M12 8h.01"/>'),star:I('<path d="M12 4l2.4 5 5.6.8-4 3.9 1 5.5L12 16.6 7 19.2l1-5.5-4-3.9 5.6-.8z"/>'),alert:I('<path d="M12 8v5M12 16.5h.01"/>'),q:I('<path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"/>')};
window.KIT={store,gstore,$,$$,esc,IC,toast};

/* ---------- theme ---------- */
function applyTheme(t){document.documentElement.dataset.theme=t;$$('[data-themebtn]').forEach(b=>b.setAttribute('aria-pressed',String(t==='dark')));}
applyTheme(gstore.get('theme','light'));

/* ---------- top bar ---------- */
const top=$('header.top[data-top]');
if(top){const d=top.dataset,chap=KIND==='chapter';
  top.innerHTML=`<div class="top-in">${d.back?`<a class="back" href="${d.back}" aria-label="Back to ${esc(d.label||'index')}">${IC.left}<span class="tag">${esc(d.code||'')}</span><span class="bt">${esc(d.label||'Index')}</span></a>`:`<span class="back"><span class="tag">${esc(d.code||'')}</span><span class="bt">${esc(d.label||'')}</span></span>`}${d.crumb?`<span class="crumb">/ <b>${esc(d.crumb)}</b></span>`:''}<span class="sp"></span>${chap?`<span class="pct"><b data-pct>0%</b><span class="bt"> read</span>${EST?`<span class="ml"> · <span data-left>${EST} min</span> left</span>`:''}</span><button class="icb only-sm" data-sheet aria-label="Contents">${IC.list}</button>`:''}<button class="icb" data-find-open aria-label="Find on this page">${IC.search}</button><button class="eclipse" data-themebtn aria-label="Switch light or dark" title="Light / dark"><span class="orb"></span><span class="cover"></span></button></div>
  <div class="find" data-find hidden><input type="search" data-find-in placeholder="Find on this page" autocomplete="off" aria-label="Find on this page"><span data-find-n></span><button class="icb" data-find-x aria-label="Close find">${IC.x}</button></div>${chap?'<div class="segs" data-segs></div>':''}`;
  applyTheme(document.documentElement.dataset.theme);}

/* ---------- pipeline diagrams ---------- */
function renderPipe(el){const start=+(el.dataset.start||1);
  const rows=el.textContent.split('\n').map(s=>s.trim()).filter(Boolean).map(l=>{const i=l.indexOf('|');return{lab:l.slice(0,i).trim(),toks:l.slice(i+1).trim().split(/\s+/)};});
  const n=Math.max(...rows.map(r=>r.toks.length));let h='<div class="tw"><table class="pipe"><tr><th></th>';for(let c=0;c<n;c++)h+='<th>CC'+(start+c)+'</th>';h+='</tr>';
  rows.forEach(r=>{const faded=r.lab.startsWith('~'),lab=faded?r.lab.slice(1):r.lab;h+='<tr'+(faded?' class="faded"':'')+'><td class="ins">'+lab+'</td>';
    for(let c=0;c<n;c++){let t=r.toks[c]||'.';if(t==='.'){h+='<td></td>';continue;}if(t==='o'){h+='<td class="c bub">bubble</td>';continue;}let cls='c';
      if(t.endsWith('*')){cls+=' st';t=t.slice(0,-1)+' *';}else if(t.endsWith('~')){cls+=' fl';t=t.slice(0,-1);}else if(t.endsWith('^')){cls+=' hl';t=t.slice(0,-1);}h+='<td class="'+cls+'">'+t+'</td>';}h+='</tr>';});
  h+='</table></div>';const w=document.createElement('div');w.className='pipe-wrap';w.innerHTML=h+(el.dataset.note?'<p class="pipe-note">'+el.dataset.note+'</p>':'');el.replaceWith(w);return w;}
window.renderPipe=renderPipe;$$('[data-pipe]').forEach(renderPipe);

/* ---------- notes: add icon + label ---------- */
const NOTE={note:['Note',IC.info],imp:['Exam-important',IC.star],mis:['Common mistake',IC.alert],misprint:['Misprint',IC.alert],assume:['Assumption',IC.q],ahead:['Not in the lecture slides',IC.info]};
$$('.note').forEach(n=>{if(n.querySelector(':scope>.bd'))return;const k=Object.keys(NOTE).filter(c=>c!=='note').find(c=>n.classList.contains(c))||'note';const lab=n.dataset.label||NOTE[k][0];n.innerHTML=`<span class="ico">${NOTE[k][1]}</span><div class="bd"><span class="lab">${esc(lab)}</span>${n.innerHTML}</div>`;});

/* ---------- parts, h3 ids, done ticks ---------- */
const parts=$$('main [data-title]').filter(s=>s.matches('section'));
parts.forEach(p=>{p.setAttribute('data-sec','');let k=0;$$('h3',p).forEach(h=>{if(!h.id)h.id=p.id+'-h'+(++k);h.setAttribute('data-h3','');});});
$$('section[data-tick]').forEach((p,i)=>{if(p.querySelector(':scope>.tick'))return;const l=document.createElement('label');l.className='tick';l.innerHTML=`<input type="checkbox" data-done="${p.id}"><span>Mark as done</span><small>${esc(p.dataset.title)}</small>`;p.appendChild(l);});
const TICKED=$$('section[data-tick]').map(p=>p.id);

/* ---------- checks (Check yourself) ---------- */
const CHECKS=(window.CHECKS||[]).map((c,i)=>Object.assign({id:'c'+(i+1)},c));const CK={};CHECKS.forEach(c=>CK[c.id]=c);
const qHTML=c=>`<div class="q" id="chk-${c.id}" data-q="${c.id}">${c.src?`<span class="src">${c.src}</span>`:''}<p class="qt">${c.q}</p><div class="opts">${c.o.map(o=>`<button class="opt" type="button">${o}</button>`).join('')}</div><div class="why">${c.why||''}</div></div>`;
const groups={},rest=[];CHECKS.forEach(c=>{const s=c.at&&document.getElementById(c.at);if(s)(groups[c.at]=groups[c.at]||[]).push(c);else rest.push(c);});
for(const id in groups){const s=document.getElementById(id),box=document.createElement('div');box.className='check';box.innerHTML=`<div class="check-h">Check yourself<span>${groups[id].length===1?'1 question':groups[id].length+' questions'} · answers are remembered</span></div>${groups[id].map(qHTML).join('')}`;const t=s.querySelector(':scope>.tick');s.insertBefore(box,t||null);}
const restBox=$('[data-checks-rest]');if(restBox&&rest.length)restBox.innerHTML=`<div class="check"><div class="check-h">More practice<span>${rest.length} questions</span></div>${rest.map(qHTML).join('')}</div>`;
function wireChecks(){const st=store.get('mcq',{});$$('.q[data-q]').forEach(q=>{const id=q.dataset.q,opts=$$('.opt',q),a=CK[id].a;const rev=k=>{q.classList.add('ans');opts.forEach((o,i)=>{o.classList.toggle('right',i===a);o.classList.toggle('wrong',i===k&&k!==a);});};
  if(st[id]!==undefined)rev(st[id]);opts.forEach((o,i)=>o.onclick=()=>{if(q.classList.contains('ans'))return;rev(i);const s=store.get('mcq',{});s[id]=i;store.set('mcq',s);you();});});}

/* ---------- exam questions: header, step-by-step solution, copy ---------- */
$$('.exq').forEach((x,i)=>{x.dataset.x=i;const tags=(x.dataset.tags||'Exam-style').split('|').map(t=>{t=t.trim();const m=t.match(/^(ex|pp):(.*)$/);return m?`<span class="mk ${m[1]}">${esc(m[2].trim())}</span>`:`<span class="mk">${esc(t)}</span>`;}).join('');
  const h=document.createElement('div');h.className='exq-h';h.innerHTML=`${x.dataset.kind?`<span>${esc(x.dataset.kind)}</span>`:''}${tags}<button class="cp" data-copyq aria-label="Copy question and solution">${IC.copy}</button>`;x.prepend(h);
  $$('.sol>section',x).forEach(s=>{if(!s.querySelector(':scope>h5')){const w=document.createElement('div');while(s.firstChild)w.appendChild(s.firstChild);s.innerHTML=`<h5>${esc(s.dataset.h||'')}</h5>`;s.appendChild(w);}if(/answer/i.test(s.dataset.h||''))s.classList.add('ans');});
  const sol=$('.sol',x);if(sol){const t=document.createElement('div');t.className='tog';t.innerHTML=`<button class="btn pri" data-sol>Show solution step by step</button><button class="btn" data-solall>Show all</button><span class="stepn" data-stepn></span>`;sol.before(t);}});
function solStep(x,by){const secs=$$('.sol>section',x),n=secs.filter(z=>z.classList.contains('vis')).length,b=$('[data-sol]',x),all=$('[data-solall]',x);
  if(b.dataset.hide&&by===1){secs.forEach(z=>z.classList.remove('vis'));x.classList.remove('open');b.textContent='Show solution step by step';b.classList.add('pri');delete b.dataset.hide;all.hidden=false;$('[data-stepn]',x).textContent='';return;}
  const to=by>=9?secs.length:Math.min(secs.length,n+by);secs.forEach((z,i)=>z.classList.toggle('vis',i<to));x.classList.add('open');$('[data-stepn]',x).textContent=`Step ${to} of ${secs.length}`;
  if(to>=secs.length){b.textContent='Hide solution';b.classList.remove('pri');b.dataset.hide='1';all.hidden=true;}else{b.textContent='Next: '+(secs[to].dataset.h||'next step');all.hidden=false;}
  const o=new Set(store.get('exq',[]));o.add(+x.dataset.x);store.set('exq',[...o]);you();}

/* ---------- steppers ---------- */
function wireSteppers(r){const L=r.matches&&r.matches('.stepper')?[r]:$$('.stepper',r);L.forEach(s=>{const steps=$$(':scope>.step',s);if(!steps.length||s.querySelector(':scope>.step-nav'))return;let i=0;const nav=document.createElement('div');nav.className='step-nav';
  nav.innerHTML=steps.map((x,k)=>`<button type="button" data-k="${k}">${esc(x.dataset.label||'Step '+(k+1))}</button>`).join('');s.prepend(nav);
  const show=()=>{steps.forEach((x,k)=>x.hidden=k!==i);$$('[data-k]',nav).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.k===i)));};nav.onclick=e=>{const b=e.target.closest('[data-k]');if(b){i=+b.dataset.k;show();}};show();});}
window.KIT.wireSteppers=wireSteppers;

/* ---------- copy image on every figure with an SVG ---------- */
function okFlash(b){b.classList.add('ok');b.innerHTML=IC.ok;setTimeout(()=>{b.classList.remove('ok');b.innerHTML=IC.copy;},1800);}
function svgToPng(el){const cl=el.cloneNode(true),src=[el,...el.querySelectorAll('*')],dst=[cl,...cl.querySelectorAll('*')];src.forEach((n,i)=>{const cs=getComputedStyle(n);['fill','stroke','stroke-width','stroke-dasharray','font-family','font-size','font-weight','opacity'].forEach(p=>dst[i].style.setProperty(p,cs.getPropertyValue(p)));});
  const r=el.getBoundingClientRect(),sc=2;cl.setAttribute('xmlns','http://www.w3.org/2000/svg');cl.setAttribute('width',r.width);cl.setAttribute('height',r.height);const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(cl));
  return new Promise((ok,no)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=r.width*sc;c.height=r.height*sc;const x=c.getContext('2d');x.fillStyle=getComputedStyle(document.body).backgroundColor;x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);c.toBlob(b=>b?ok(b):no(),'image/png');};img.onerror=no;img.src=url;});}
function wireFigs(r=document){(r.matches&&r.matches('.fig')?[r]:$$('.fig',r)).forEach(f=>{if(f.querySelector(':scope>.cpy')||!f.querySelector('svg.d'))return;const b=document.createElement('button');b.className='cpy';b.type='button';b.setAttribute('aria-label','Copy image');b.title='Copy image';b.innerHTML=IC.copy;f.appendChild(b);
  b.onclick=async()=>{const el=f.querySelector('svg.d');try{await navigator.clipboard.write([new ClipboardItem({'image/png':svgToPng(el)})]);okFlash(b);toast('Image copied');}catch(e){try{const blob=await svgToPng(el);showBox('Clipboard is blocked here. Press and hold (or right-click) the image to copy it.',`<img src="${URL.createObjectURL(blob)}" alt="Figure" style="max-width:100%;border-radius:10px;border:1px solid var(--line)">`);}catch(_){toast('Could not copy this image');}}};});}
window.KIT.wireFigs=wireFigs;window.addCopy=f=>wireFigs(f);
function showBox(t,html){const o=document.createElement('div');o.className='sheet';o.innerHTML=`<div class="pan"><div class="grab"></div>${t?`<p style="margin:0 0 12px;color:var(--muted);font-size:.95rem">${t}</p>`:''}${html}<p><button class="btn" data-close>Close</button></p></div>`;document.body.appendChild(o);o.onclick=e=>{if(e.target===o||e.target.closest('[data-close]'))o.remove();};return o;}
function copyText(txt,b){return navigator.clipboard.writeText(txt).then(()=>{if(b)okFlash(b);toast('Copied');},()=>showBox('Clipboard is blocked here. Select the text and copy it.',`<textarea readonly style="width:100%;height:12rem;font:.85rem/1.5 var(--mono)">${esc(txt)}</textarea>`));}

/* ---------- progress summary (revision) ---------- */
function you(){const el=$('[data-you]');if(!el)return;const d=new Set(store.get('done',[])),st=store.get('mcq',{}),o=new Set(store.get('exq',[]));const nd=TICKED.filter(i=>d.has(i)).length,nt=TICKED.length||1;
  const ids=CHECKS.map(c=>c.id),ans=ids.filter(i=>st[i]!==undefined),ok=ans.filter(i=>st[i]===CK[i].a),wrong=ans.filter(i=>st[i]!==CK[i].a),todo=ids.length-ans.length,nx=$$('.exq').length||1;
  el.innerHTML=`<div class="st g"><b>${nd}/${TICKED.length}</b><span>parts marked done</span><div class="bar"><i style="width:${nd/nt*100}%"></i></div></div><div class="st"><b>${ok.length}/${ids.length}</b><span>checks right${ans.length?` · ${Math.round(ok.length/ans.length*100)}% accuracy`:''}</span><div class="bar"><i style="width:${ids.length?ok.length/ids.length*100:0}%"></i></div></div><div class="st"><b>${o.size}/${$$('.exq').length}</b><span>exam solutions opened</span><div class="bar"><i style="width:${o.size/nx*100}%"></i></div></div>
  <div class="more">${wrong.length?`<span>Missed:</span>${wrong.map(i=>`<a href="#chk-${i}" data-jump="chk-${i}"><i></i>${esc(CK[i].q.replace(/<[^>]+>/g,'').split(' ').slice(0,5).join(' '))}…</a>`).join('')}`:`<span>${ans.length?'No missed checks.':'No checks answered yet.'}</span>`}${todo&&ans.length?`<span>${todo} not tried yet.</span>`:''}<button class="btn rs" data-reset>Reset progress</button></div>`;}

/* ---------- flashcard deck ---------- */
function deck(){const w=$('[data-dk]'),F=window.CARDS||[];if(!w||!F.length)return;let st=store.get('dk',{}),order=F.map((_,i)=>i),i=0,flip=false,mode='play';const save=()=>store.set('dk',st);
  const draw=()=>{const known=F.filter((_,j)=>st[j]==='k').length,rev=F.filter((_,j)=>st[j]==='r').length;
   const top=`<div class="dk-top"><span class="n">${mode==='play'?`Card ${Math.min(i+1,order.length)} of ${order.length}`:mode==='all'?'All cards':'Round finished'}</span><span class="st"><b class="k">${known}</b> known · <b class="r">${rev}</b> to review</span><span class="sp2"></span><button class="btn" data-dshuf>Shuffle</button><button class="btn" data-dall>${mode==='all'?'Back to cards':'See all'}</button></div>`;
   const pips=`<div class="dk-pips">${order.map((j,n)=>`<i class="${st[j]||''} ${mode==='play'&&n===i?'cur':''}"></i>`).join('')}</div>`;
   if(mode==='all'){w.innerHTML=top+`<dl class="dk-all">${F.map((f,j)=>`<div class="${st[j]||''}"><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>`;return;}
   if(mode==='end'){const r=order.filter(j=>st[j]==='r');w.innerHTML=top+pips+`<div class="dk-end"><b>${order.filter(j=>st[j]==='k').length} / ${order.length}</b><p>${r.length?`You marked ${r.length} card${r.length>1?'s':''} to review.`:'You knew every card in this round.'}</p>${r.length?`<button class="btn pri" data-dmiss>Review the ${r.length} again</button>`:''}<button class="btn" data-dstart>Start over</button></div>`;return;}
   const f=F[order[i]];w.innerHTML=top+pips+`<div class="dk-stage"><div class="dk-card ${flip?'flip':''}" data-dcard tabindex="0" role="button" aria-label="${flip?'Answer':'Term'}. Press to flip."><span class="lb">${flip?'Answer':'Term'}</span><div class="face ${flip?'bx':'fx'}">${flip?f[1]:f[0]}</div><span class="hint">${flip?'Did you get it?':'Tap or press Space to flip'}</span></div></div><div class="dk-act"><button class="btn" data-dprev aria-label="Previous card" ${i===0?'disabled':''}>${IC.prev}</button><button class="btn bad" data-dmark="r">Review again</button><button class="btn good" data-dmark="k">Got it</button><button class="btn" data-dnext aria-label="Next card">${IC.next}</button></div>`;};
  const go=n=>{flip=false;if(n>=order.length)mode='end';else{i=Math.max(0,n);mode='play';}draw();};
  w.addEventListener('click',e=>{const t=e.target;if(t.closest('[data-dcard]')){flip=!flip;draw();$('[data-dcard]',w)?.focus();return;}
   if(t.closest('[data-dmark]')){st[order[i]]=t.closest('[data-dmark]').dataset.dmark;save();go(i+1);return;}
   if(t.closest('[data-dnext]')){go(i+1);return;}if(t.closest('[data-dprev]')){go(i-1);return;}
   if(t.closest('[data-dshuf]')){order=F.map((_,j)=>j).sort(()=>Math.random()-.5);go(0);toast('Shuffled');return;}
   if(t.closest('[data-dall]')){mode=mode==='all'?'play':'all';flip=false;draw();return;}
   if(t.closest('[data-dmiss]')){order=F.map((_,j)=>j).filter(j=>st[j]==='r');go(0);return;}
   if(t.closest('[data-dstart]')){order=F.map((_,j)=>j);st={};save();go(0);}});
  w.addEventListener('keydown',e=>{if(mode!=='play')return;if((e.key===' '||e.key==='Enter')&&e.target.closest('[data-dcard]')){e.preventDefault();flip=!flip;draw();$('[data-dcard]',w).focus();}else if(e.key==='ArrowRight'){go(i+1);$('[data-dcard]',w)?.focus();}else if(e.key==='ArrowLeft'){go(i-1);$('[data-dcard]',w)?.focus();}});
  draw();}

/* ---------- contents (sidebar + mobile sheet) and progress ---------- */
function tocHTML(){return `<h4>On this page</h4><ul class="tl">${parts.map(p=>{const subs=$$('h3[data-h3]',p).filter(h=>!h.closest('.exq,.check')).map(h=>`<li><a href="#${h.id}" data-jump="${h.id}" data-sub="${h.id}">${esc(h.textContent)}</a></li>`).join('');return `<li><a href="#${p.id}" data-jump="${p.id}" data-toc="${p.id}"><span class="dot"></span>${esc(p.dataset.title)}</a>${subs?`<ul data-subs="${p.id}" hidden>${subs}</ul>`:''}</li>`;}).join('')}</ul>`;}
const tb=$('[data-toc-box]');if(tb)tb.innerHTML=tocHTML();
const sg=$('[data-segs]');if(sg)sg.innerHTML=parts.map(p=>`<span class="seg" data-seg="${p.id}" title="${esc(p.dataset.title)}"><i></i></span>`).join('');
function pct(){const m=document.documentElement.scrollHeight-innerHeight;return m>0?Math.min(100,Math.max(0,Math.round(scrollY/m*100))):100;}
let lastSec=null;
function update(){const p=pct(),vh=innerHeight;$$('[data-pct]').forEach(e=>e.textContent=p+'%');$$('[data-left]').forEach(e=>e.textContent=p>=99?'0 min':Math.max(1,Math.round(EST*(1-p/100)))+' min');
  $$('[data-seg]').forEach(s=>{const el=document.getElementById(s.dataset.seg);if(!el)return;const r=el.getBoundingClientRect();s.querySelector('i').style.width=Math.min(1,Math.max(0,(vh*.4-r.top)/r.height))*100+'%';});
  let cur=null;parts.forEach(s=>{if(s.offsetParent&&s.getBoundingClientRect().top<=vh*.35)cur=s;});
  $$('[data-toc]').forEach(a=>a.classList.toggle('active',!!cur&&a.dataset.toc===cur.id));$$('.toc [data-subs]').forEach(u=>u.hidden=!cur||u.dataset.subs!==cur.id);
  if(cur){let h=null;$$('h3[data-h3]',cur).forEach(x=>{if(x.getBoundingClientRect().top<=vh*.35)h=x.id;});$$('[data-sub]').forEach(a=>a.classList.toggle('on',a.dataset.sub===h));if(cur!==lastSec){lastSec=cur;store.set('last',cur.id);}}
  (window.ONSCROLL||[]).forEach(f=>f(p,cur));}
function stats(){const d=new Set(store.get('done',[]));$$('[data-toc]').forEach(a=>a.classList.toggle('done',d.has(a.dataset.toc)));$$('[data-seg]').forEach(s=>s.classList.toggle('done',d.has(s.dataset.seg)));you();}
function wireDone(){const d=new Set(store.get('done',[]));$$('[data-done]').forEach(cb=>{const l=cb.closest('.tick'),sp=l.querySelector('span'),id=cb.dataset.done;cb.checked=d.has(id);const paint=()=>{l.classList.toggle('on',cb.checked);sp.textContent=cb.checked?'Done':'Mark as done';};paint();
  cb.onchange=()=>{const s=new Set(store.get('done',[]));cb.checked?s.add(id):s.delete(id);store.set('done',[...s]);paint();stats();if(cb.checked)toast('Nice. '+(document.getElementById(id)?.dataset.title||'Part')+' marked done');};});}
function wireIx(){const d=new Set(store.get('ixdone',[]));$$('[data-ix]').forEach(b=>{const on=d.has(b.dataset.ix);b.setAttribute('aria-pressed',String(on));b.querySelector('span').textContent=on?'Done':'Mark done';b.closest('.mcard')?.classList.toggle('isdone',on);});}

/* ---------- find ---------- */
function clearMarks(){$$('main mark').forEach(m=>{const p=m.parentNode;p.replaceChild(document.createTextNode(m.textContent),m);p.normalize();});}
function hl(r,q){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentNode.closest('script,style,svg,button,select,textarea,input,.ticker,[data-nofind]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});const ns=[];while(w.nextNode())ns.push(w.currentNode);let h=0;
  ns.forEach(n=>{const t=n.nodeValue,lo=fold(t);let i=lo.indexOf(q);if(i<0)return;const fr=document.createDocumentFragment();let l=0;while(i>=0){fr.append(t.slice(l,i));const m=document.createElement('mark');m.textContent=t.slice(i,i+q.length);fr.append(m);h++;l=i+q.length;i=lo.indexOf(q,l);}fr.append(t.slice(l));n.parentNode.replaceChild(fr,n);});return h;}
let FIND=null;
(function(){const box=$('[data-find]');if(!box)return;const inp=$('[data-find-in]',box),n=$('[data-find-n]',box);const secs=()=>$$('main [data-sec]');
  const run=q=>{clearMarks();q=fold(q.trim());if(q.length<2){secs().forEach(s=>s.classList.remove('nohit'));$$('.exq.found').forEach(e=>{e.classList.remove('found');});n.textContent='';update();return;}
   let tot=0;secs().forEach(s=>{const h=hl(s,q);s.classList.toggle('nohit',!h);tot+=h;});n.textContent=tot?tot+' found':'Nothing found';
   $$('main mark').forEach(m=>{const e=m.closest('.exq');if(e&&!e.classList.contains('open')){e.classList.add('found');solStep(e,9);}const d=m.closest('details');if(d)d.open=true;});const f=$('main mark');if(f)f.scrollIntoView({block:'center'});update();};
  const open=()=>{box.hidden=false;inp.focus();},close=()=>{inp.value='';run('');inp.blur();box.hidden=true;};
  $$('[data-find-open]').forEach(b=>b.onclick=()=>box.hidden?open():close());$('[data-find-x]',box).onclick=close;
  let t;inp.oninput=()=>{clearTimeout(t);t=setTimeout(()=>run(inp.value),220);};inp.onkeydown=e=>{if(e.key==='Escape')close();};FIND={open,close};})();

/* ---------- glossary tooltips ---------- */
const tipEl=document.createElement('div');tipEl.className='tip';tipEl.setAttribute('role','tooltip');document.body.appendChild(tipEl);
function showTip(g){tipEl.innerHTML=`<b>${esc(g.textContent)}</b>${esc(g.dataset.tip)}`;tipEl.classList.add('on');const r=g.getBoundingClientRect(),tw=tipEl.offsetWidth,th=tipEl.offsetHeight;let x=r.left+r.width/2-tw/2;x=Math.max(12,Math.min(innerWidth-tw-12,x));let y=r.top-th-10;if(y<70)y=r.bottom+10;tipEl.style.left=x+'px';tipEl.style.top=y+'px';}
const hideTip=()=>tipEl.classList.remove('on');
$$('.gl').forEach(g=>{g.tabIndex=0;});
document.addEventListener('mouseover',e=>{const g=e.target.closest('.gl');if(g)showTip(g);});document.addEventListener('mouseout',e=>{if(e.target.closest('.gl'))hideTip();});
document.addEventListener('focusin',e=>{const g=e.target.closest('.gl');if(g)showTip(g);else hideTip();});addEventListener('scroll',hideTip,{passive:true});

/* ---------- toast, jump ---------- */
let toastT;function toast(t){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.className='toast';e.setAttribute('role','status');document.body.appendChild(e);}e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2200);}
function jump(id){const el=document.getElementById(id);if(!el)return;$('.sheet')?.remove();el.scrollIntoView({behavior:'smooth',block:'start'});}

/* ---------- clicks ---------- */
document.addEventListener('click',e=>{const t=e.target;let b;
  if(t.closest('.gl')){showTip(t.closest('.gl'));return;}else if(!t.closest('.tip'))hideTip();
  if(b=t.closest('[data-ix]')){e.preventDefault();e.stopPropagation();const d=new Set(store.get('ixdone',[])),n=b.dataset.ix;d.has(n)?d.delete(n):d.add(n);store.set('ixdone',[...d]);wireIx();return;}
  if(b=t.closest('[data-themebtn]')){const nt=document.documentElement.dataset.theme==='dark'?'light':'dark';applyTheme(nt);gstore.set('theme',nt);return;}
  if(b=t.closest('[data-continue]')){e.preventDefault();jump(b.dataset.target||'');return;}
  if(b=t.closest('[data-jump]')){e.preventDefault();jump(b.dataset.jump);return;}
  if(b=t.closest('[data-sol]')){solStep(b.closest('.exq'),1);return;}
  if(b=t.closest('[data-solall]')){solStep(b.closest('.exq'),9);return;}
  if(b=t.closest('[data-copyq]')){const x=b.closest('.exq').cloneNode(true);x.querySelectorAll('button,.tog').forEach(z=>z.remove());const h=document.createElement('div');h.style.cssText='position:absolute;left:-9999px;top:0;width:42rem';h.appendChild(x);document.body.appendChild(h);const s=x.querySelector('.sol');if(s){s.style.display='block';x.querySelectorAll('.sol>section').forEach(z=>z.classList.add('vis'));}const txt=h.innerText.replace(/\n{3,}/g,'\n\n').trim();h.remove();copyText(txt,b);return;}
  if(b=t.closest('[data-copycheat]')){const txt=$$('.cheat>div').map(d=>$('dt',d).textContent+': '+$('dd',d).textContent).join('\n');copyText((document.title)+' — cheat sheet\n'+txt,null);return;}
  if(b=t.closest('[data-reset]')){if(b.dataset.armed){['done','mcq','exq'].forEach(k=>store.set(k,k==='mcq'?{}:[]));store.set('dk',{});location.reload();}else{b.dataset.armed='1';b.textContent='Tap again to reset';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Reset progress';}},3000);}return;}
  if(b=t.closest('[data-sheet]')){const o=showBox('',`<nav class="toc">${tocHTML()}</nav>`);$$('[data-subs]',o).forEach(u=>u.hidden=false);stats();return;}
});
document.addEventListener('keydown',e=>{const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'');if(FIND&&((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'||e.key==='/'&&!typing)){e.preventDefault();FIND.open();}if(e.key==='Escape')$('.sheet')?.remove();if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[role=link]')){e.preventDefault();e.target.click();}});

/* ---------- scroll position: saved and restored ---------- */
try{history.scrollRestoration='manual';}catch(e){}
let tk=false,saveT;const save=()=>store.set('scroll',Math.round(scrollY));
addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;update();});}clearTimeout(saveT);saveT=setTimeout(save,200);},{passive:true});
addEventListener('resize',update);addEventListener('pagehide',save);addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save();});

/* ---------- start ---------- */
wireChecks();wireSteppers(document);wireDone();wireIx();deck();
$$('[data-continue]').forEach(b=>{const l=store.get('last',null),s=l&&document.getElementById(l);if(s&&s!==parts[0]){b.dataset.target=l;const t=b.querySelector('[data-ctext]'),m=b.querySelector('small');if(t)t.textContent='Continue';if(m)m.textContent=s.dataset.title;}else b.dataset.target=parts[0]?.id||'';});
Object.values(window.WIDGETS||{}).forEach(w=>{try{w.init&&w.init();}catch(err){console.error(err);}});
wireFigs(document);stats();
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>setTimeout(()=>{if(location.hash.length<=1){const y=store.get('scroll',0);if(y>150)scrollTo(0,y);}update();},60));
update();
})();
