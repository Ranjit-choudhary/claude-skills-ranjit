/* Example course interactives (computer architecture): live hero simulators + reusable practice widgets.
   Hero: <div class="sim" data-live="cache|dm|pipe|fwd|bp|tlb">.  Practice widgets are placed by body attributes:
   data-addr-after="elementId"  data-hm-after="elementId"  data-hm-modes="DM,W2,FA"  data-hm-blocks="4" */
(function(){
const W=window.WIDGETS=window.WIDGETS||{};
const B=document.body;
/* ---- shared cache model: stable slots, LRU ---- */
function simCache(ref,S,K){const sets=Array.from({length:S},()=>Array(K).fill(null)),last={},out=[];let misses=0;
  ref.forEach((b,i)=>{const s=b%S,row=sets[s];let slot=row.indexOf(b),hit=slot>=0,victim=null;
    if(!hit){misses++;slot=row.indexOf(null);if(slot<0){let lru=0;row.forEach((x,k)=>{if(last[x]<last[row[lru]])lru=k;});slot=lru;victim=row[lru];}row[slot]=b;}
    last[b]=i;out.push({b,s,hit,slot,victim,misses,sets:sets.map(r=>r.slice()),order:sets.map(r=>r.filter(x=>x!==null).sort((x,y)=>last[x]-last[y]))});});
  return out;}
const MODES={DM:{n:'Direct',sets:4,ways:1},W2:{n:'2-way',sets:2,ways:2},FA:{n:'Fully',sets:1,ways:4}};
const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
/* generic auto-play loop for heroes: steps through t, pauses, then switches mode */
function loop(el,len,draw,next,ms=900){let t=0,hover=false,pause=0;el.onmouseenter=()=>hover=true;el.onmouseleave=()=>hover=false;
  const api={reset(){t=0;draw(0);},get t(){return t;}};draw(0);if(reduce()){t=len();draw(t);return api;}
  setInterval(()=>{if(hover||document.hidden)return;if(pause>0){pause--;return;}if(t<len()){t++;draw(t);if(t===len())pause=3;}else{next();t=0;draw(0);}},ms);return api;}
const segBtns=(attr,opts,cur)=>`<span class="seg2">${opts.map(([k,n])=>`<button data-${attr}="${k}" aria-pressed="${k===cur}">${n}</button>`).join('')}</span>`;
const press=(el,attr,k)=>el.querySelectorAll(`[data-${attr}]`).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]===k)));

/* ---------- hero: set-associative cache (Module 5) ---------- */
function heroCache(el){const REF=[0,8,0,6,8,12,0,6,8,4];let mode=KIT.store.get('hmode','W2');const keys=Object.keys(MODES);
  el.innerHTML=`<div class="sim-h"><b>Live: a 4-block cache</b>${segBtns('hm',keys.map(k=>[k,MODES[k].n]),mode)}</div><div class="ticker">${REF.map(b=>`<span>${b}</span>`).join('')}</div><div class="crows"></div><div class="sim-f"><span class="msg"></span><span>misses <span class="fc">0</span></span></div>`;
  const tk=[...el.querySelectorAll('.ticker span')],rows=el.querySelector('.crows'),msg=el.querySelector('.msg'),mc=el.querySelector('.fc');
  const draw=t=>{const M=MODES[mode],st=simCache(REF,M.sets,M.ways),cur=t?st[t-1]:null;
    tk.forEach((x,i)=>{x.className=(i<t?'past':'')+(i===t-1?' now':'')+(i<t?(st[i].hit?' hit':' miss'):'');});
    const sets=cur?cur.sets:Array.from({length:M.sets},()=>Array(M.ways).fill(null));
    rows.innerHTML=sets.map((r,s)=>`<div class="crow" style="--k:${M.ways}"><span class="sl">${M.sets===1?'all':'set '+s}</span>${r.map((v,k)=>{const now=cur&&cur.s===s&&cur.slot===k;return `<div class="slot ${v!==null?'full':''} ${now?(cur.hit?'hit':'pop'):''}"><small>${M.ways>1?'way '+k:'block '+s}</small>${v===null?'':v}</div>`;}).join('')}</div>`).join('');
    mc.textContent=cur?cur.misses:0;
    msg.textContent=!cur?`${M.n}: block addresses arriving…`:t===REF.length?`${M.n} finished: ${cur.misses} misses of ${REF.length}`:cur.hit?`Block ${cur.b} → ${M.sets===1?'anywhere':'set '+cur.s}: hit`:cur.victim!==null?`Block ${cur.b} → ${M.sets===1?'full cache':'set '+cur.s}: miss, evicts ${cur.victim}`:`Block ${cur.b} → ${M.sets===1?'empty slot':'set '+cur.s}: miss`;};
  const L=loop(el,()=>REF.length,draw,()=>{mode=keys[(keys.indexOf(mode)+1)%keys.length];press(el,'hm',mode);});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-hm]');if(b){mode=b.dataset.hm;KIT.store.set('hmode',mode);press(el,'hm',mode);L.reset();}});}

/* ---------- hero: direct-mapped cache (Module 4, textbook §5.3 sequence) ---------- */
function heroDM(el){const REF=[22,26,22,26,16,3,16,18];let n=KIT.store.get('dmn',8);const opts=[[8,'8 blocks'],[4,'4 blocks']];
  el.innerHTML=`<div class="sim-h"><b>Live: a direct-mapped cache</b>${segBtns('dn',opts,n)}</div><div class="ticker">${REF.map(b=>`<span>${b}</span>`).join('')}</div><div class="crows dm"></div><div class="sim-f"><span class="msg"></span><span>misses <span class="fc">0</span></span></div>`;
  const tk=[...el.querySelectorAll('.ticker span')],rows=el.querySelector('.crows'),msg=el.querySelector('.msg'),mc=el.querySelector('.fc');
  const draw=t=>{const st=simCache(REF,n,1),cur=t?st[t-1]:null,bits=Math.log2(n);
    tk.forEach((x,i)=>{x.className=(i<t?'past':'')+(i===t-1?' now':'')+(i<t?(st[i].hit?' hit':' miss'):'');});
    const sets=cur?cur.sets:Array.from({length:n},()=>[null]);
    rows.innerHTML=sets.map((r,s)=>{const v=r[0],now=cur&&cur.s===s;return `<div class="dmrow ${now?(cur.hit?'hit':'pop'):''} ${v!==null?'full':''}"><span class="ix">${s.toString(2).padStart(bits,'0')}</span><span class="v">${v===null?'empty':'Mem['+v+']'}</span><span class="tg">${v===null?'':'tag '+Math.floor(v/n).toString(2)}</span></div>`;}).join('');
    mc.textContent=cur?cur.misses:0;
    msg.textContent=!cur?`Word addresses arriving (index = address mod ${n})`:t===REF.length?`Finished: ${cur.misses} misses of ${REF.length}`:`${cur.b} mod ${n} = ${cur.s} → ${cur.hit?'hit':cur.victim!==null?'miss, replaces Mem['+cur.victim+']':'miss'}`;};
  const L=loop(el,()=>REF.length,draw,()=>{n=n===8?4:8;press(el,'dn',String(n));});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-dn]');if(b){n=+b.dataset.dn;KIT.store.set('dmn',n);press(el,'dn',String(n));L.reset();}});}

/* ---------- pipeline scheduling (used by pipe + fwd heroes) ---------- */
const ST=['IF','ID','EX','MEM','WB'];
function schedule(ins,mode){/* mode: seq | pipe | nofwd | fwd ; returns per instruction a map cycle->label */
  const rows=[];let prev=null;
  ins.forEach((x,i)=>{let r;
    if(mode==='seq'){const f=i*5+1;r={IF:f,ID:f+1,EX:f+2,MEM:f+3,WB:f+4,fetch:f};}
    else{const fetch=prev?prev.ID:1;let ID=Math.max(fetch+1,prev?prev.EX:0),EX=ID+1;
      if(mode==='nofwd'||mode==='fwd')ins.slice(0,i).forEach((p,j)=>{if(p.d&&x.s.includes(p.d)){const q=rows[j];EX=Math.max(EX,mode==='nofwd'?q.WB+1:(p.load?q.MEM+1:q.EX+1));}});
      r={fetch,ID,EX,MEM:EX+1,WB:EX+2};}
    const cells={};for(let c=r.fetch;c<r.ID;c++)cells[c]=c===r.fetch?'IF':'IF*';for(let c=r.ID;c<r.EX;c++)cells[c]=c===r.ID?'ID':'ID*';cells[r.EX]='EX';cells[r.MEM]='MEM';cells[r.WB]='WB';
    r.cells=cells;rows.push(r);prev=r;});
  return rows;}
function pipeGrid(ins,rows,t,maxC){let h=`<div class="pg" style="--n:${maxC}"><span></span>${Array.from({length:maxC},(_,c)=>`<span class="cc">${c+1}</span>`).join('')}`;
  ins.forEach((x,i)=>{h+=`<span class="in">${x.t}</span>`;for(let c=1;c<=maxC;c++){const v=rows[i].cells[c];const show=v&&c<=t;h+=`<span class="pc ${show?(v.endsWith('*')?'st':'on'):''} ${show&&c===t?'now':''}">${show?v.replace('*',''):''}</span>`;}});
  return h+'</div>';}

/* ---------- hero: pipelining (Module 1) ---------- */
function heroPipe(el){const ins=[{t:'lw',s:[]},{t:'sub',s:[]},{t:'add',s:[]},{t:'sw',s:[]}];let mode=KIT.store.get('pmode','pipe');const opts=[['seq','Not pipelined'],['pipe','Pipelined']];
  el.innerHTML=`<div class="sim-h"><b>Live: 4 instructions, 5 stages</b>${segBtns('pm',opts,mode)}</div><div class="pgw"></div><div class="sim-f"><span class="msg"></span><span>cycle <span class="fc">0</span></span></div>`;
  const g=el.querySelector('.pgw'),msg=el.querySelector('.msg'),fc=el.querySelector('.fc');
  const total=()=>Math.max(...schedule(ins,mode).map(r=>r.WB));
  const draw=t=>{const rows=schedule(ins,mode),T=Math.max(...rows.map(r=>r.WB));g.innerHTML=pipeGrid(ins,rows,t,T);fc.textContent=t;
    msg.textContent=t===0?(mode==='seq'?'Each instruction waits for the previous one to finish':'A new instruction starts every cycle'):t>=T?`Done in ${T} cycles${mode==='pipe'?' instead of 20':''}`:`Cycle ${t}`;};
  const L=loop(el,total,draw,()=>{mode=mode==='seq'?'pipe':'seq';press(el,'pm',mode);},520);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-pm]');if(b){mode=b.dataset.pm;KIT.store.set('pmode',mode);press(el,'pm',mode);L.reset();}});}

/* ---------- hero: forwarding (Module 2) ---------- */
function heroFwd(el){const ins=[{t:'lw $2,20($1)',d:2,s:[1],load:1},{t:'and $4,$2,$5',d:4,s:[2,5]},{t:'or $8,$2,$6',d:8,s:[2,6]},{t:'add $9,$4,$2',d:9,s:[4,2]}];let mode=KIT.store.get('fmode','fwd');const opts=[['nofwd','No forwarding'],['fwd','Forwarding']];
  el.innerHTML=`<div class="sim-h"><b>Live: a load-use chain</b>${segBtns('fm',opts,mode)}</div><div class="pgw wide"></div><div class="sim-f"><span class="msg"></span><span>stalls <span class="fc">0</span></span></div>`;
  const g=el.querySelector('.pgw'),msg=el.querySelector('.msg'),fc=el.querySelector('.fc');
  const total=()=>Math.max(...schedule(ins,mode).map(r=>r.WB));
  const draw=t=>{const rows=schedule(ins,mode),T=Math.max(...rows.map(r=>r.WB));g.innerHTML=pipeGrid(ins,rows,t,T);const stalls=T-(ins.length+4);fc.textContent=t>=T?stalls:'…';
    msg.textContent=t===0?(mode==='nofwd'?'Each reader waits until the value is written back':'Results are passed straight to the next EX'):t>=T?`${T} cycles · ${stalls} stall${stalls===1?'':'s'}${mode==='fwd'?' (only the load-use one remains)':''}`:`Cycle ${t}`;};
  const L=loop(el,total,draw,()=>{mode=mode==='fwd'?'nofwd':'fwd';press(el,'fm',mode);},600);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-fm]');if(b){mode=b.dataset.fm;KIT.store.set('fmode',mode);press(el,'fm',mode);L.reset();}});}

/* ---------- hero: branch predictor (Module 3) ---------- */
function heroBP(el){const OUT='TTTNTTTNTTTN'.split('');let mode=KIT.store.get('bmode','2');const opts=[['1','1-bit'],['2','2-bit']];
  const NAMES={1:['Predict N','Predict T'],2:['Strong N','Weak N','Weak T','Strong T']};
  const run=()=>{let s=mode==='1'?0:0;return OUT.map(o=>{const pred=mode==='1'?(s===1?'T':'N'):(s>=2?'T':'N');const ok=pred===o;const before=s;
    if(mode==='1')s=o==='T'?1:0;else s=o==='T'?Math.min(3,s+1):Math.max(0,s-1);return{o,pred,ok,before,after:s};});};
  el.innerHTML=`<div class="sim-h"><b>Live: predicting a loop branch</b>${segBtns('bm',opts,mode)}</div><div class="ticker"></div><div class="bstates"></div><div class="sim-f"><span class="msg"></span><span>correct <span class="fc">0</span></span></div>`;
  const tk=el.querySelector('.ticker'),bs=el.querySelector('.bstates'),msg=el.querySelector('.msg'),fc=el.querySelector('.fc');
  const draw=t=>{const r=run(),cur=t?r[t-1]:null,state=cur?cur.after:0;
    tk.innerHTML=OUT.map((o,i)=>`<span class="${i<t?'past '+(r[i].ok?'hit':'miss'):''} ${i===t-1?'now':''}">${o}</span>`).join('');
    bs.innerHTML=NAMES[mode].map((n,k)=>`<div class="bst ${k===state?'on':''} ${(mode==='1'?k===1:k>=2)?'t':''}">${n}</div>`).join('');
    const ok=r.slice(0,t).filter(x=>x.ok).length;fc.textContent=`${ok}/${t}`;
    msg.textContent=!cur?'Outcomes of a 4-iteration loop: T T T N, repeated':t===OUT.length?`${Math.round(ok/OUT.length*100)}% correct`:`Predicted ${cur.pred}, actual ${cur.o}: ${cur.ok?'right':'wrong'}`;};
  const L=loop(el,()=>OUT.length,draw,()=>{mode=mode==='1'?'2':'1';press(el,'bm',mode);},800);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-bm]');if(b){mode=b.dataset.bm;KIT.store.set('bmode',mode);press(el,'bm',mode);L.reset();}});}

/* ---------- hero: TLB (Module 6) ---------- */
function heroTLB(el){const REF=[3,7,3,1,7,9,3,1,4,3],PT={1:12,3:5,4:9,7:2,9:14};let n=KIT.store.get('tlbn',4);const opts=[[2,'2 entries'],[4,'4 entries']];
  el.innerHTML=`<div class="sim-h"><b>Live: a fully associative TLB</b>${segBtns('tn',opts,n)}</div><div class="ticker">${REF.map(p=>`<span>${p}</span>`).join('')}</div><div class="crows"></div><div class="sim-f"><span class="msg"></span><span>TLB misses <span class="fc">0</span></span></div>`;
  const tk=[...el.querySelectorAll('.ticker span')],rows=el.querySelector('.crows'),msg=el.querySelector('.msg'),mc=el.querySelector('.fc');
  const draw=t=>{const st=simCache(REF,1,n),cur=t?st[t-1]:null;
    tk.forEach((x,i)=>{x.className=(i<t?'past':'')+(i===t-1?' now':'')+(i<t?(st[i].hit?' hit':' miss'):'');});
    const r=cur?cur.sets[0]:Array(n).fill(null);
    rows.innerHTML=`<div class="crow" style="--k:${n}"><span class="sl">TLB</span>${r.map((v,k)=>{const now=cur&&cur.slot===k;return `<div class="slot ${v!==null?'full':''} ${now?(cur.hit?'hit':'pop'):''}"><small>entry ${k}</small>${v===null?'':`<span class="vp">${v}→${PT[v]}</span>`}</div>`;}).join('')}</div>`;
    mc.textContent=cur?cur.misses:0;
    msg.textContent=!cur?'Virtual page numbers arriving (VPN → PPN)':t===REF.length?`Finished: ${cur.misses} TLB misses of ${REF.length}`:cur.hit?`VPN ${cur.b}: TLB hit → frame ${PT[cur.b]}`:`VPN ${cur.b}: TLB miss → walk page table → frame ${PT[cur.b]}${cur.victim!==null?', evicts '+cur.victim:''}`;};
  const L=loop(el,()=>REF.length,draw,()=>{n=n===4?2:4;press(el,'tn',String(n));});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-tn]');if(b){n=+b.dataset.tn;KIT.store.set('tlbn',n);press(el,'tn',String(n));L.reset();}});}

W.hero={init(){const el=document.querySelector('[data-live]');if(!el)return;({cache:heroCache,dm:heroDM,pipe:heroPipe,fwd:heroFwd,bp:heroBP,tlb:heroTLB}[el.dataset.live]||heroCache)(el);}};

/* ---------- address breakdown ---------- */
W.addr={init(){const anchor=B.dataset.addrAfter&&document.getElementById(B.dataset.addrAfter);if(!anchor)return;const d=B.dataset;const f=document.createElement('div');f.className='fig lab';f.id='addrlab';
  const v0=d.addrValue||'180',w0=d.addrWords||'2',s0=d.addrSets||'4',n0=d.addrBits||'8',u0=d.addrUnit||'w';
  f.innerHTML=`<div class="lab-h"><b>Split an address into tag, index and offset</b><span class="pill">Interactive</span></div><div class="lab-b"><p class="hint">${d.addrHint||'This is the first step of every trace question.'}</p>
  <div class="ctrls"><label>Address (decimal)<input type="number" data-a="v" value="${v0}" min="0"></label><label>Address is a<select data-a="u"><option value="w"${u0==='w'?' selected':''}>word address</option><option value="b"${u0==='b'?' selected':''}>byte address</option></select></label><label>Address bits<input type="number" data-a="n" value="${n0}" min="4" max="32"></label><label>Words per block<select data-a="w">${[1,2,4,8,16].map(x=>`<option${String(x)===w0?' selected':''}>${x}</option>`).join('')}</select></label><label>Number of sets<select data-a="s">${[1,2,4,8,16,32,64,128,256,512,1024,2048,4096].map(x=>`<option${String(x)===s0?' selected':''}>${x}</option>`).join('')}</select></label></div>
  <div class="abits"></div><div class="out"></div></div>`;
  anchor.after(f);const g=k=>f.querySelector(`[data-a="${k}"]`).value;
  const run=()=>{const v=Math.floor(+g('v')),u=g('u'),n=Math.floor(+g('n')),w=+g('w'),S=+g('s');const bo=u==='b'?2:0,wo=Math.log2(w),ix=Math.log2(S),tg=n-bo-wo-ix;const out=f.querySelector('.out'),bits=f.querySelector('.abits');
    if(!(v>=0)||tg<0||v>=2**n){bits.innerHTML='';out.innerHTML=`<span class="err">${tg<0?'Not enough address bits for this cache.':'The address does not fit in '+n+' bits.'}</span>`;return;}
    const b=v.toString(2).padStart(n,'0');let p=0;const seg=(len,cls,lab)=>{const s=b.slice(p,p+len);p+=len;return len?`<span class="ab ${cls}"><span class="row"><i>${s.split('').join('</i><i>')}</i></span><small>${lab} · ${len} bit${len>1?'s':''}</small></span>`:'';};
    bits.innerHTML=seg(tg,'t','Tag')+seg(ix,'x','Index')+seg(wo,'o','Block offset')+seg(bo,'y','Byte offset');
    const per=u==='b'?w*4:w,block=Math.floor(v/per),set=block%S,tag=Math.floor(block/S),off=v%per;
    out.innerHTML=`Block address = ${v} ÷ ${per} = <b>${block}</b> · Set = ${block} mod ${S} = <b>${set}</b> · Tag = ${block} ÷ ${S} = <b>${tag}</b> · Offset = <b>${off}</b>${u==='b'?' (byte within block)':' (word within block)'}`;};
  f.addEventListener('input',run);run();}};

/* ---------- hit or miss? quiz ---------- */
function randSeq(){const pool=[0,1,2,3,4,5,6,8,10,12];const r=[];for(let i=0;i<10;i++){if(i>1&&Math.random()<.45)r.push(r[Math.floor(Math.random()*i)]);else r.push(pool[Math.floor(Math.random()*pool.length)]);}return r;}
W.hm={init(){const anchor=B.dataset.hmAfter&&document.getElementById(B.dataset.hmAfter);if(!anchor)return;const blocks=+(B.dataset.hmBlocks||4);
  const MD={DM:{n:'Direct',sets:blocks,ways:1},W2:{n:'2-way',sets:blocks/2,ways:2},FA:{n:'Fully',sets:1,ways:blocks}};const keys=(B.dataset.hmModes||'DM,W2,FA').split(',');
  const f=document.createElement('div');f.className='fig lab';f.id='hmlab';let mode=keys.includes(KIT.store.get('qmode','W2'))?KIT.store.get('qmode','W2'):keys[0],seq=[0,8,0,6,8,2,0,6,4,8],i=0,score={ok:0,n:0},stage='ask';
  f.innerHTML=`<div class="lab-h"><b>Your turn: hit or miss?</b><span class="pill">Practice</span></div><div class="ctrl">${keys.length>1?segBtns('qm',keys.map(k=>[k,MD[k].n]),mode):`<span style="font-weight:600">${blocks}-block ${MD[mode].n.toLowerCase()} cache</span>`}<button class="btn" data-qnew>New sequence</button><span class="stepl" data-qsc></span></div><div class="lab-b"><div class="ticker" data-qtk></div><div class="crows" data-qrows></div><p class="qq" data-qq></p><div class="qbtns" data-qb></div></div><div class="say" data-qsay></div>`;
  anchor.after(f);const $=s=>f.querySelector(s);const steps=()=>simCache(seq,MD[mode].sets,MD[mode].ways);
  const draw=()=>{const M=MD[mode],st=steps(),prev=i?st[i-1]:null,cur=st[i];
    $('[data-qtk]').innerHTML=seq.map((b,k)=>`<span class="${k<i?'past '+(st[k].hit?'hit':'miss'):''} ${k===i?'now':''}">${b}</span>`).join('');
    const told=stage==='told',sets=told?cur.sets:(prev?prev.sets:Array.from({length:M.sets},()=>Array(M.ways).fill(null))),ord=told?cur.order:(prev?prev.order:sets.map(()=>[]));
    $('[data-qrows]').innerHTML=sets.map((r,s)=>`<div class="crow" style="--k:${M.ways}"><span class="sl">${M.sets===1?'all':(M.ways===1?'block ':'set ')+s}</span>${r.map((v,k)=>{const lru=M.ways>1&&v!==null&&ord[s].length===M.ways&&ord[s][0]===v;const hl=told&&cur.s===s&&cur.slot===k;return `<div class="slot ${v!==null?'full':''} ${hl?(cur.hit?'hit':'pop'):''}"><small>${M.ways>1?'way '+k:''}${lru?' · LRU':''}</small>${v===null?'':v}</div>`;}).join('')}</div>`).join('');
    $('[data-qsc]').textContent=score.n?`Score ${score.ok} / ${score.n}`:'';
    if(i>=seq.length){$('[data-qq]').innerHTML=`Done: <b>${score.ok} of ${score.n}</b> right.`;$('[data-qb]').innerHTML=`<button class="btn pri" data-qnew>Try a new sequence</button>`;$('[data-qsay]').textContent='';return;}
    $('[data-qq]').innerHTML=`Block <b>${cur.b}</b> arrives. ${M.sets===1?'It can go anywhere.':`It maps to ${M.ways===1?'block':'set'} ${cur.b} mod ${M.sets} = <b>${cur.s}</b>.`} Hit or miss?`;
    $('[data-qb]').innerHTML=stage==='ask'?`<button class="btn" data-qa="hit">Hit</button><button class="btn" data-qa="miss">Miss</button>`:`<button class="btn pri" data-qnext>Next block →</button>`;};
  const answer=a=>{const cur=steps()[i],M=MD[mode],good=(a==='hit')===cur.hit;score.n++;if(good)score.ok++;stage='told';const where=M.sets===1?'the cache':(M.ways===1?'block ':'set ')+cur.s;
    const why=cur.hit?`Block ${cur.b} is already in ${where}.`:cur.victim!==null?`${where[0].toUpperCase()+where.slice(1)} is ${M.ways===1?'holding':'full of'} other blocks, so ${M.ways===1?'block '+cur.victim+' is replaced':'the least recently used block, <b>'+cur.victim+'</b>, is evicted'}.`:`${where[0].toUpperCase()+where.slice(1)} doesn't hold ${cur.b} yet, and there is room.`;
    $('[data-qsay]').innerHTML=`${good?'<b style="color:var(--good)">Right.</b>':'<b style="color:var(--bad)">Not quite.</b>'} It's a <b>${cur.hit?'hit':'miss'}</b>. ${why}`;draw();};
  f.addEventListener('click',e=>{const t=e.target;let b;
    if(b=t.closest('[data-qm]')){mode=b.dataset.qm;KIT.store.set('qmode',mode);i=0;stage='ask';score={ok:0,n:0};$('[data-qsay]').textContent='';press(f,'qm',mode);draw();return;}
    if(t.closest('[data-qnew]')){seq=randSeq();i=0;stage='ask';score={ok:0,n:0};$('[data-qsay]').textContent='';draw();return;}
    if(b=t.closest('[data-qa]')){if(stage==='ask')answer(b.dataset.qa);return;}
    if(t.closest('[data-qnext]')){i++;stage='ask';$('[data-qsay]').textContent='';draw();}});
  draw();}};
})();
