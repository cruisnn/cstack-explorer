'use strict';
const $ = id => document.getElementById(id);
const groups = ['Evidence','Communication','Decisions','Testing','Delivery'];
const brands = {
  cobalt:['Cobalt','Porcelain and electric blue','#f7f9fe','#101933','#4e5c74','#d8dfef','#ffffff','#2152ed','#ffffff','M30 2 55 15 44 21 30 14 14 23 14 38 30 47 45 39 55 45 30 59 3 44 3 17Z M20 26 31 20 49 29 39 35 31 31 20 37Z'],
  ember:['Ember','Industrial type and hot orange','#fff6ef','#28190f','#695142','#e7cdbb','#fffdfa','#bc3609','#ffffff','M4 11H55L49 22H16L10 31 17 40H54L48 51H4L0 32Z M23 26H44L39 35H18Z'],
  orbit:['Orbit','Aqua glass under midnight light','#091424','#edf6ff','#a8bfd4','#294562','#112137','#6cf0db','#071e2a','M53 15A27 27 0 1 0 53 45L44 38A16 16 0 1 1 44 22Z M41 30a7 7 0 1 0 14 0 7 7 0 1 0-14 0'],
  grove:['Grove','Forest green and book type','#f1f5ec','#152f24','#496356','#c8d9c7','#fcfdf8','#156742','#ffffff','M50 6C5 1 -6 28 13 49Q29 63 52 45C29 50 10 33 50 6Z M55 15Q23 20 28 39Q48 43 55 15Z'],
  pixel:['Pixel','Violet ink on a square grid','#f6f1ff','#221244','#5d5076','#dbcef5','#ffffff','#6529d9','#ffffff','M10 5H52V15H20V22H12V38H20V45H52V55H10V46H2V14H10Z M26 25H57V35H26Z']
};
const variables = ['paper','ink','muted','line','surface','accent','on'];
function palette(id) {
  return variables.map((key,i) => '--'+key+':'+brands[id][i+2]).join(';');
}
function logo(id) {
  return '<svg viewBox="0 0 60 60" aria-hidden="true"><path fill="currentColor" d="'+brands[id][9]+'"/></svg>';
}
const paths = {
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  play:'M6 3l14 9-14 9z', layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  move:'M2 12h20m-4-4 4 4-4 4M6 8l-4 4 4 4M12 3v18',
  reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6',
  close:'M5 5l14 14M19 5 5 19', tag:'M3 3h10l9 9-10 10-9-9zM8 8h.1',
  repair:'M14 4a6 6 0 0 0-7 7l-5 6 5 5 6-6a6 6 0 0 0 7-7l-4 4-5-5z',
  voice:'M3 10v4M7 6v12M12 2v20M17 7v10M21 10v4',
  speech:'M3 4h18v13H9l-6 4zM8 9h8m-8 4h5',
  balance:'M12 2v19M5 21h14M3 6h18M5 6l-4 9q4 4 8 0zM19 6l-4 9q4 4 8 0z',
  test:'M8 2h8M10 2v7L3 20q0 2 2 2h14q2 0 2-2L14 9V2M8 14h8',
  box:'M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10M7 5l10 5',
  check:'M4 12l5 5 11-11', copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  book:'M12 6Q6 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14'
};
function icon(key) {
  return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const params = new URLSearchParams(location.search);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let brand = 'cobalt', active = -1, level = 1;
function updateUrl(key,value) {
  if (value) params.set(key,value); else params.delete(key);
  const q = params.toString();
  history.replaceState(null,'',location.pathname+(q?'?'+q:'')+location.hash);
}
function applyBrand(id) {
  brand = id;
  document.documentElement.dataset.brand = id;
  document.documentElement.style.cssText = palette(id);
  $('symbol').innerHTML = logo(id);
  draw();
}

// Orthographic projection of five rounded solids. Text follows the visible face.
const model = $('model');
let angle=.62, pitch=.436, spread=0, hover=-1, drag=null, frame=0;
const fmt = n=>Number(n.toFixed(2));
const pt = (x,y)=>fmt(x)+' '+fmt(y);
function mix(hex,to,f) {
  return '#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-f)+parseInt(to.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
}
function gradient(id,colors,vertical=false) {
  return '<linearGradient id="'+id+'" x2="'+(vertical?0:1)+'" y2="'+(vertical?1:0)+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
}
function draw(){
  const a=Math.cos(angle), b=Math.sin(angle), t=pitch-spread*.085;
  const L=141, R=22, H=33, X=300, Y=127-spread*24, step=53+spread*13;
  const accent=brands[brand][7], dark=brand==='orbit';
  const light=dark?'#325576':'#ffffff', base=dark?'#1c3956':'#ecf1fc';
  const shade=dark?'#09142a':'#a9b8d6';
  const c=mix(accent,'#ffffff',.23), d=mix(accent,'#000429',.38);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  const xy=(u,v)=>[a*u-b*v,(b*u+a*v)*t];
  function plate(l,r) {
    return corners.map(([u,v],i)=>{
      const [p,q]=corners[(i+1)%4];
      const start=xy(u*l-(u-p)*r/2,v*l-(v-q)*r/2);
      const end=xy(p*l+(u-p)*r/2,q*l+(v-q)*r/2);
      const next=corners[(i+2)%4];
      const exit=xy(p*l-(p-next[0])*r/2,q*l-(q-next[1])*r/2);
      return (i?'L':'M')+pt(...start)+'L'+pt(...end)+'Q'+pt(...xy(p*l,q*l))+' '+pt(...exit);
    }).join('')+'Z';
  }
  const shape=plate(L,R);
  const width= (Math.abs(a)+Math.abs(b))*(L-R)+R;
  let html='<defs><filter id="blur" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="12"/></filter>'+
    gradient('cap',[c,accent,mix(accent,'#030536',.15)],true)+gradient('blue',[accent,d,accent,c,accent,d])+
    gradient('tile',[light,base,light],true)+gradient('rim',[shade,base,base,light,base,shade])+
    gradient('depth',[shade,base,light,shade,shade])+'</defs>';
  html+='<ellipse cx="301" cy="421" rx="167" ry="34" fill="'+d+'" opacity=".2" filter="url(#blur)"/>';
  for (const x of [35,565]) for (const y of [53,428]) html+='<path d="M'+x+' '+(y-6)+'v12m-6-6h12" stroke="var(--muted)" opacity=".48"/>';
  for (const x of [-1,1]) html+='<path d="M'+pt(X+width*x*.81,Y)+'v'+(step*4+4)+'" stroke="var(--accent)" stroke-dasharray="3 5" opacity=".48"/>';
  for(let i=4;i>=0;i--){
    const selected=i===(hover>=0?hover:active), blue=selected||(i===0&&hover<0&&active<0);
    const y=Y+i*step-(selected?7:0);
    html+='<g transform="translate('+pt(X,y)+')" role="button" tabindex="0" data-layer="'+i+'" aria-label="Show '+groups[i]+' skills">';
    const rim=blue?'blue':'rim';
    // Fill the extrusion, then add the machined lip and an inset seam.
    html+='<path d="'+shape+'" transform="translate(0 '+(H+4)+')" fill="'+(blue?d:shade)+'"/>';
    for(let k=H;k>=0;k-=3) html+='<path d="'+shape+'" transform="translate(0 '+k+')" fill="url(#'+rim+')" stroke="url(#'+rim+')" stroke-width="3.2"/>';
    html+='<path d="'+shape+'" class="edge" fill="url(#'+(blue?'cap':'tile')+')" stroke="'+(blue?c:light)+'" stroke-width="2"/>';
    html+='<path d="'+plate(L-8,R-4)+'" fill="none" stroke="'+(blue?'#ffffff':shade)+'" stroke-opacity=".4"/>';
    if(i===0){
      const s=2.5;
      html+='<g transform="matrix('+[a*s,b*t*s,-b*s,a*t*s,0,0].map(fmt).join(' ')+') translate(-30 -30)"><path d="'+brands[brand][9]+'" fill="'+(blue?brands[brand][8]:accent)+'"/></g>';
      for(const [u,v] of corners) html+='<ellipse cx="'+fmt(xy(u*111,v*111)[0])+'" cy="'+fmt(xy(u*111,v*111)[1])+'" rx="3.2" ry="1.5" fill="'+(blue?'white':accent)+'" opacity=".6"/>';
    }
    const faces=corners.map(([u,v],j)=>{
      const [p,q]=corners[(j+1)%4], [x,z]=xy((u+p)*L/2,(v+q)*L/2);
      const [dx,dz]=xy((p-u)/2,(q-v)/2);
      return {x,z,dx:Math.abs(dx),dz:dz*Math.sign(dx)};
    }).filter(f=>f.z>0).sort((a,b)=>b.dx-a.dx);
    faces.forEach(({x,z,dx,dz},j)=>{
      if(dx<.12)return;
      html+='<g transform="matrix('+[dx,dz,0,1,x,z+H/2+2].map(fmt).join(' ')+')" fill="'+(blue?brands[brand][8]:(dark?'#ecfaff':'#354669'))+'">';
      if(!j) html+='<circle cx="-100" r="4" fill="'+(blue?brands[brand][8]:accent)+'"/><text x="-85" y="6" font-size="20" font-family="Arial" font-weight="bold" letter-spacing=".4">'+groups[i]+'</text>';
      else for(let k=0;k<15;k++)html+='<rect x="'+(k*5+13)+'" y="-6" width="2" height="12" rx="1" opacity=".44"/>';
      html+='</g>';
    });
    html+='</g>';
  }
  model.innerHTML=html;
}
function layer(e){return Number(e.target.closest('[data-layer]')?.dataset.layer??-1)}
function setHover(i){if(i!==hover){hover=i;draw()}}
model.onpointerdown=e=>{
  if(e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,a:angle,t:pitch,i:layer(e),id:e.pointerId,moved:false};
  model.setPointerCapture(e.pointerId);
};
model.onpointermove=e=>{
  if(!drag){if(e.pointerType==='mouse')setHover(layer(e));return}
  if(drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<6)return;
  drag.moved=true; hover=-1;
  angle=drag.a+dx*.012; pitch=Math.max(.30,Math.min(.49,drag.t+dy*.002));
  draw();
};
model.onpointerleave=()=>{if(!drag)setHover(-1)};
model.onpointercancel=()=>{drag=null;setHover(-1)};
model.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {i,moved}=drag; drag=null; hover=-1;
  if(!moved&&i>=0)selectGroup(i,true);else draw();
};
model.onkeydown=e=>{
  const i=layer(e);
  if(['Enter',' '].includes(e.key)){e.preventDefault();selectGroup(i,true)}
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();angle+=e.key==='ArrowLeft'?-.18:.18;draw();
    model.querySelector('[data-layer="'+i+'"]').focus();
  }
};
function expand(on){
  cancelAnimationFrame(frame);
  $('expand').setAttribute('aria-pressed',String(on));
  $('spreadLabel').textContent=on?'Collapse':'Expand';
  const start=performance.now(), initial=spread;
  function tick(time){
    const p=motion.matches?1:Math.min(1,(time-start)/340);
    spread=initial+(Number(on)-initial)*(1-(1-p)**3);draw();
    if(p<1)frame=requestAnimationFrame(tick);
  }
  tick(start);
}
$('expand').onclick=()=>expand($('expand').getAttribute('aria-pressed')!=='true');
$('reset').onclick=()=>{angle=.62;pitch=.436;hover=-1;expand(false)};
const modal=$('modal');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let current=null;
const notes=new Map();
function openPanel(context,title,body) {
  $('context').textContent=context;
  $('heading').textContent=title;
  $('detail').innerHTML=body;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
$('close').onclick=()=>modal.close();
modal.onclose=()=>{current=null;updateUrl('skill','')};
modal.onclick=e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
};
const levelNames=['In one line','Plain English','Full instructions'];
function readLevel(index) {
  level=index;
  const text=[current.short,current.plain,current.source][index];
  $('explanation').innerHTML=index===2?'<pre>'+esc(text)+'</pre>':'<p>'+esc(text)+'</p>';
  document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.level)===index));
  $('simplify').hidden=index===0;
  $('simplify').textContent=index===1?'Unslop again':'Unslop';
}
function showCheckIns(changed){
  const first=[1,2,3,4,5,6], second=first.map(n=>changed?n+6:n);
  const unique=new Set([...first,...second]);
  const seats=Array.from({length:12},(_,i)=>{
    const x=i%4, y=Math.floor(i/4), occupied=unique.has(i+1);
    return '<g transform="translate('+(146+42*x-32*y)+' '+(24+15*x+22*y)+')">'+
      '<path d="M-32 0v7l36 13 28-18v-7" fill="'+(occupied?'var(--accent)':'var(--line)')+'"/>'+
      '<path d="M-32 0l28-18 36 13-28 18Z" fill="'+(occupied?'var(--accent)':'var(--surface)')+'" stroke="var(--line)"/>'+
      '<text y="2" text-anchor="middle" font-size="13" font-weight="bold" fill="'+(occupied?'var(--on)':'var(--ink)')+'">'+(i+1)+'</text></g>';
  }).join('');
  $('seats').innerHTML='<svg viewBox="0 0 340 140" aria-hidden="true">'+seats+'</svg>'+
    '<div>Screen A · '+first.join(' ')+'<br>Screen B · '+second.join(' ')+'<br><b>'+unique.size+' distinct IDs out of 12</b></div>';
}
const labs = {
  'claim-tags':showCheckIns,
  'systems-intelligence':queueLab,
  'epiphany-stack':ideaLab
};
function queueLab(changed){
  $('seats').innerHTML='<div class="lab"><label for="lost">People who left without help</label>'+
    '<input type="range" id="lost" min="0" max="8" value="'+(changed?2:5)+'">'+
    '<div id="people" aria-hidden="true"></div><output for="lost" id="balance"></output></div>';
  function update(){
    const lost=Number($('lost').value), served=31-lost;
    $('people').innerHTML=Array.from({length:38},(_,i)=>'<i class="'+(i<served?'served':i<31?'lost':'waiting')+'"></i>').join('');
    $('balance').textContent=served+' helped · '+lost+' left · 7 waiting. '+
      (lost>2?'Over the limit of 2.':'Within the limit of 2.')+' The line stays the same length.';
  }
  $('lost').oninput=update;
  update();
}
function ideaLab(changed){
  const steps=['Open another desk','The desk is slow','The times measure desk work'];
  const facts=changed?
    ['Hold the decision. Another desk might still share the same slow printer.',
     'The desk time includes a printer wait. Measure each part separately.',
     'This assumption failed. The clock kept running while the printer worked.']:
    ['This decision depends on the cause of the wait. Check the claim below.',
     'This claim depends on what the timer measured. Check the bottom layer.',
     'Start here. When did the clock start and stop?'];
  $('seats').innerHTML='<div class="lab"><b>Choose a claim to inspect</b><div id="ideas">'+
    steps.map((s,i)=>'<button type="button" aria-pressed="false" data-step="'+i+'">'+s+'</button>').join('')+
    '</div><div id="reason"></div></div>';
  const buttons=[...$('ideas').children];
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(el=>el.setAttribute('aria-pressed',el===b));
    $('reason').textContent=facts[i];
  });
  buttons[changed?2:0].click();
}
function openLab(slug){
  openSkill(skills.find(s=>s.slug===slug),true);
}
function openSkill(skill,practice=false){
  current=skill;
  updateUrl('skill',skill.slug);
  openPanel(groups[skill.group],skill.name,
    '<div class="levels">'+levelNames.map((name,i)=>'<button data-level="'+i+'">'+name+'</button>').join('')+'</div>'+
    '<div id="explanation"></div><button id="simplify" class="link"></button>'+
    '<div class="actions"><button id="copy" class="solid">'+icon('copy')+'Copy full skill</button><button id="case" class="outline">'+icon('play')+'Try this case</button></div>'+
    '<div id="feedback" role="status"></div><h3>Ask your AI</h3><p>“'+esc(skill.question)+'”</p>'+
    '<details id="exercise"><summary>Practice case</summary><p>'+esc(skill.case)+'</p>'+
    '<div class="actions"><button class="outline" id="flip" aria-expanded="false">Change one fact</button></div><p id="change" hidden>'+esc(skill.change)+'</p>'+
    '<div id="seats" aria-live="polite"></div><label for="notes">What would you decide?</label><textarea id="notes" placeholder="Keep your answer here while you compare."></textarea>'+
    '<details><summary>Check both answers</summary><p>'+esc(skill.answer)+'</p></details></details>'+
    '<h3>Try another example</h3><div class="actions" id="more"></div>');
  for(const item of skills.filter(s=>labs[s.slug] && s!==skill)){
    const choice=document.createElement('button');
    choice.className='outline';
    choice.textContent=item.name;
    choice.onclick=()=>openLab(item.slug);
    $('more').append(choice);
  }
  readLevel(level);
  document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>readLevel(Number(b.dataset.level)));
  $('simplify').onclick=()=>readLevel(Math.max(0,level-1));
  $('copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(skill.source);
      $('feedback').textContent='Copied. Paste into your AI chat and add your task.';
    }catch{
      $('feedback').innerHTML='<p>Select and copy these instructions.</p><textarea readonly aria-label="Full skill"></textarea>';
      const box=$('feedback').querySelector('textarea');box.value=skill.source;box.select();
    }
  };
  $('notes').value=notes.get(skill.slug)||'';
  $('notes').oninput=e=>notes.set(skill.slug,e.target.value);
  labs[skill.slug]?.(false);
  $('flip').onclick=()=>{
    const show=$('change').hidden;
    $('change').hidden=!show;
    labs[skill.slug]?.(show);
    $('flip').textContent=show?'Show original case':'Change one fact';
    $('flip').setAttribute('aria-expanded',show);
  };
  $('case').onclick=()=>{
    $('exercise').open=true;
    $('exercise').querySelector('summary').focus({preventScroll:true});
    $('exercise').scrollIntoView({block:'start'});
  };
  if(practice)$('case').click();
}
function renderList(){
  const q=$('search').value.trim().toLowerCase();
  const list=skills.filter(s=>(active===-1||s.group===active)&&
    [s.name,s.short,s.plain,s.question,s.slug,groups[s.group]].join(' ').toLowerCase().includes(q));
  $('count').textContent=list.length;
  $('none').hidden=!!list.length;
  $('cards').replaceChildren(...list.map(skill=>{
    const key=['tag','repair','voice','speech','balance','layers'][skills.indexOf(skill)]||['search','speech','balance','test','box'][skill.group];
    const button=document.createElement('button');
    button.className='skill';
    button.innerHTML='<span class="row"><span class="glyph">'+icon(key)+'</span><span class="meta">'+groups[skill.group]+'</span></span><strong>'+esc(skill.name)+'</strong><span>'+esc(skill.short)+'</span>';
    button.onclick=()=>openSkill(skill);
    return button;
  }));
}
function selectGroup(i,fromModel=false){
  active=i;
  if(fromModel)$('search').value='';
  [...$('filters').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j-1));
  renderList();draw();
  if(fromModel){$('library').focus({preventScroll:true});$('library').scrollIntoView()}
}
['All skills',...groups].forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>selectGroup(i-1);
  $('filters').append(b);
});
$('count').setAttribute('aria-live','polite');
$('search').oninput=renderList;
$('clear').onclick=()=>{$('search').value='';selectGroup(-1);$('search').focus()};
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!modal.open&&e.target!==$('search')&&!e.ctrlKey&&!e.metaKey){
    e.preventDefault();$('search').focus();
  }
});
$('try').onclick=()=>openSkill(skills[0],true);
$('guide').onclick=$('help').onclick=()=>{
  openPanel('Getting started','How to use a skill',
    '<p>A skill is a set of instructions you can take between AI assistants. Try one on a small decision first.</p>'+
    '<ol><li>Pick a layer or search the library. Open a skill and choose how much detail you want.</li>'+
    '<li>Try its practice case. Change one fact, make a second decision and compare both with the answer key.</li>'+
    '<li>Choose <b>Copy full skill</b>. Paste the instructions into a fresh chat and add your own question.</li></ol>'+
    '<p>Unslop shortens the explanation in two steps. Copy always gives you the full instructions. Optional software mentioned in them runs separately. A prompt cannot grant access to tools or files.</p>'+
    '<p>Practice notes stay in this tab until you reload. Only the brand preference is saved on this device.</p>'+
    '<button id="start" class="solid">Try Claim Tags</button>');
  $('start').onclick=()=>openSkill(skills[0],true);
};
$('credits').onclick=()=>openPanel('CStacK','Licence & credits',
  '<p>The skill collection and its practice cases are available under the <a class="link" href="LICENSE">MIT licence</a>. Copyright © 2026 cruisnn.</p>'+
  '<p>Tell Them Apart, Resize Midway and Find My Mistake draw on work by Jakub Krehel. Pause and Prove draws on Meng To’s animation guidance. Ship It draws on t3dotgg’s TStack.</p>'+
  '<p>This is a static reader. It does not run an AI or submit your answers.</p>');
function studio(){
  openPanel('Brand studio','Choose a look',
    '<p>Try each design on the whole site. Your choice stays on this device. Copy the page address to share it.</p>'+
    Object.entries(brands).map(([id,b])=>'<button class="brand" data-brand="'+id+'" style="'+palette(id)+'" aria-pressed="'+(id===brand)+'">'+logo(id)+'<span><b>CStacK</b><small>'+b[0]+' · '+b[1]+'</small></span><i></i></button>').join(''));
  document.querySelectorAll('.brand').forEach(button=>button.onclick=()=>{
    const id=button.dataset.brand;applyBrand(id);updateUrl('brand',id);
    try{localStorage.setItem('cstack-brand',id)}catch{}
    modal.close();
  });
}
$('studio').onclick=studio;
let preferred=params.get('brand');
try{preferred ||= localStorage.getItem('cstack-brand')}catch{}
applyBrand(Object.hasOwn(brands,preferred)?preferred:'cobalt');
selectGroup(-1);
const requested=skills.find(s=>s.slug===params.get('skill'));
if(requested)openSkill(requested);
