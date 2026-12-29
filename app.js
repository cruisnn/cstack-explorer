'use strict';
const $ = id => document.getElementById(id);
// Group order matches the published catalogue and the five layers of the stack.
const categories = [
  {label:'Evidence', art:2, example:'claim-tags',
    question:'What can you actually prove?',
    hint:'Check the source of a claim and catch evidence that gets counted twice.'},
  {label:'Communication', art:0, example:'skill-ladder',
    question:'Can you say that in my words?',
    hint:'Teach your AI the phrases you use and ask it to explain new terms with familiar examples.'},
  {label:'Decisions', art:3, example:'the-arena',
    question:'Which idea holds up?',
    hint:'Compare ideas on the same task and check the assumptions behind your choice.'},
  {label:'Testing', art:1, example:'clue-flip',
    question:'Can you make the bug happen again?',
    hint:'Find what triggers a problem, then check that the fix works on the original task.'},
  {label:'Delivery', art:4, example:'handoff',
    question:'Is it ready to hand over?',
    hint:'Check the finished copy and tell the next person what still needs work.'}
];
const groups = categories.map(category=>category.label);
const groupSizes = groups.map((_,i)=>skills.filter(s=>s.group===i).length);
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
    button.dataset.group=skill.group;
    button.innerHTML='<span class="row"><span class="glyph">'+icon(key)+'</span><span class="meta">'+groups[skill.group]+'</span></span><strong>'+esc(skill.name)+'</strong><span>'+esc(skill.short)+'</span>';
    button.onclick=()=>openSkill(skill);
    return button;
  }));
}
function selectGroup(i,fromModel=false){
  active=i;
  if(fromModel)$('search').value='';
  [...$('filters').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j-1));
  updateCrew(false);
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
$('guide').onclick=$('help').onclick=()=>{
  openPanel('Getting started','How to use a skill',
    '<p>A skill is a set of instructions you can take between AI assistants. Try one on a small decision first.</p>'+
    '<ol><li>Pick a character to filter the library by category. Pick it again to see all skills. You can also choose a layer in the 3D stack or type in the search box.</li>'+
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
const requested=skills.find(s=>s.slug===params.get('skill'));
// Each glyph has its own outline so the moving K can make room one beat at a time.
const letters=[
  [9,13,-5,'M103 27C93 8 78 3 57 3 22 3 2 30 2 67S24 130 60 130C85 130 106 115 106 98Q106 83 90 80C78 78 75 95 61 95Q41 95 41 66C41 44 50 37 61 37C76 37 77 52 91 48Q110 44 103 27Z'],
  [116,11,3,'M98 28C90 9 69 3 51 3C22 3 5 18 5 41C5 82 65 74 65 90Q65 99 52 99C37 99 31 86 17 87Q1 89 3 104C6 120 29 130 51 130C82 130 103 114 103 89C103 48 43 57 43 41Q43 33 54 33C65 33 75 47 89 43Q101 40 98 28Z'],
  [221,32,-5,'M16 26V15Q16 1 33 1Q51 1 51 15V26H64Q77 26 77 41Q77 55 63 55H51V71Q51 82 64 80Q77 77 78 90C80 101 68 109 49 109Q16 109 16 74V55H12Q2 55 2 41Q2 26 16 26Z'],
  [303,47,3,'M67 10C56 -2 3 -1 3 49C3 97 49 105 68 86C76 101 101 93 101 79V20C101 3 80 -2 67 10ZM53 32C34 32 34 66 53 66C72 66 72 32 53 32Z'],
  [409,48,-4,'M87 21Q75 2 50 2C22 2 3 22 3 50C3 79 24 96 51 96C73 96 91 82 89 69Q87 56 74 56C65 56 63 66 52 66Q38 66 38 49Q38 32 52 32C62 32 65 43 75 42Q94 40 87 21Z'],
  [506,12,5,'M4 21Q4 3 24 3Q43 3 43 21V48L73 11Q85 -3 99 8Q115 20 104 34L76 64L105 98Q118 114 101 126Q86 136 72 120L43 82V111Q43 130 24 130Q4 130 4 111Z']
];
function lettering(){
  const cuts=letters.map(([x,y,r,d],i)=>'<g transform="translate('+x+' '+y+') rotate('+r+' 48 60)"><g id="glyph'+i+'"><path d="'+d+'" fill="#131237" stroke="#131237" stroke-width="12" transform="translate(0 9)"/>'+
    '<path d="'+d+'" fill="'+(i>1&&i<5?'#ed792e':'#9f9cec')+'" stroke="#131237" stroke-width="7" transform="translate(0 6)"/>'+
    '<path d="'+d+'" fill="url(#'+(i>1&&i<5?'honey':'milk')+')" stroke="#131237" stroke-width="5"/>'+
    '<path d="'+d+'" transform="translate(0 2)" stroke="#fff" stroke-opacity=".52" stroke-width="3" fill="none" stroke-dasharray="12 5 3 800"/></g></g>').join('');
  $('replay').innerHTML='<svg viewBox="-8 -4 646 177" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd"><defs>'+gradient('milk',['#fffef4','#fffce5','#dddafa'],true)+gradient('honey',['#fff193','#ffcf53','#ffac4c'],true)+'</defs><g id="word">'+cuts+'</g></svg>';
}
function sparkle(x,y,s,color){
  return '<path transform="translate('+x+' '+y+') scale('+s+')" fill="'+color+'" d="M0-12Q2-1 10 0Q1 2 0 12Q-2 1-10 0Q-1-2 0-12Z"/>';
}
function skyArt(){
  let stars='';
  for(let i=1;i<=128;i++){
    const x=(i*157)%1280,y=(i*i*71+i*17)%537;
    if(x>383&&x<897&&y>60&&y<514)continue;
    stars+=i%9===0?sparkle(x,y,(i%7+5)/10,['#69ede9','#ffdd83','#c1abff'][i%5%3]):
      '<circle cx="'+x+'" cy="'+y+'" r="'+(i%4*.45+.7)+'" fill="#dfd8ff" opacity="'+(.25+i%7*.1)+'"/>';
  }
  $('night').innerHTML=stars+'<g fill="none" stroke="#a69dfd" stroke-width="2" stroke-linecap="round" opacity=".5"><path d="M34 343Q-37 262 108 261T301 154M968 380C1300 324 1136 184 1270 161M364 72Q403 36 452 48M996 74Q1088 21 1122 73" stroke-dasharray="3 10"/><path d="M326 58l40-18m-27 28 19-7M889 39l58 17m-29 0 15 5"/></g>';
}
function pal(i){
  const [bright,deep]=[['#ff9396','#fb516c'],['#7bf7f4','#20bfcf'],['#d9b5ff','#9864ee'],['#ffe686','#ffa83c'],['#98f5be','#36b686']][i];
  const id='shell'+i, fill='url(#'+id+')';
  const shell=[
    'M27 105C27 56 70 35 120 39C179 43 207 78 196 126C190 157 159 178 121 178L83 198Q74 201 79 171Q24 158 27 105Z',
    'M30 105Q30 56 90 56H133Q194 56 194 109V139Q193 177 143 180H82Q30 178 30 138Z',
    'M37 83L44 34Q46 18 60 27L92 53Q111 49 135 54L169 26Q181 17 185 34L191 83Q209 104 201 137Q192 178 117 182Q37 181 26 137Q18 106 37 83Z',
    'M62 79C24 6 69 -2 92 64Q109 59 130 64C140 4 178 -7 172 34L162 78Q201 92 194 139Q187 182 110 182Q38 182 30 139Q22 100 62 79Z',
    'M36 80Q36 56 60 56H164Q188 56 188 80V153Q188 177 164 177H60Q36 177 36 153Z'
  ][i];
  const extras=[
    '<path d="M52 72Q70 52 103 53" stroke="#ffebe0" stroke-width="8" fill="none"/><circle cx="43" cy="86" r="4" fill="white" stroke="none"/>',
    '<path d="M114 51V43M78 68H99" stroke="#d4ffff" stroke-width="7"/><path d="M104 186l5 16 8-16" fill="#fff098"/>',
    '<path d="M52 64l4-23 19 18M150 59l23-18 3 25" fill="#ffb7bd" stroke="none"/><path d="M82 69q23-9 50-2" fill="none" stroke="#f6dfff" stroke-width="6"/>',
    '<path d="M75 67Q59 38 64 32M145 62L156 30" stroke="#ff9a64" stroke-width="10"/><path d="M65 90q15-13 38-13" stroke="#fff4ad" fill="none" stroke-width="7"/>',
    '<path d="M41 69L96 101Q112 111 128 101L183 69Q180 56 164 56H61Q46 56 41 69Z" fill="#d8ffdf" stroke-width="5"/><path d="M45 168l26-19m108 19-26-19" fill="none" stroke-width="4"/><circle cx="112" cy="100" r="12" fill="#ff987c" stroke-width="4"/>'
  ][i];
  const behind=[
    '<path d="M42 136Q3 133 17 161Q25 173 47 152M178 146Q212 165 211 136Q209 118 187 124" fill="'+fill+'"/>',
    '<path d="M111 60L128 28" stroke-width="8"/><circle cx="129" cy="25" r="12" fill="#ffdf63"/><rect x="14" y="92" width="28" height="49" rx="12" fill="'+fill+'"/><rect x="181" y="92" width="28" height="49" rx="12" fill="'+fill+'"/><path d="M69 173Q82 213 94 176M125 176Q141 210 152 170" fill="'+fill+'"/>',
    '<path d="M169 155C224 190 228 88 202 112" stroke-width="19" fill="none"/><path d="M169 155C224 190 228 88 202 112" stroke-width="10" stroke="'+deep+'" fill="none"/>',
    '<ellipse cx="77" cy="178" rx="15" ry="13" fill="'+fill+'"/><ellipse cx="146" cy="178" rx="15" ry="13" fill="'+fill+'"/>',
    '<g fill="#fff9e7"><path d="M50 106Q-8 38 4 92L14 106Q-1 113 21 129Q13 143 46 145Z"/><path d="M174 106Q232 38 220 92L210 106Q225 113 203 129Q211 143 178 145Z"/></g>'
  ][i];
  const bot=i===1||i===2;
  const ink=bot?(i===1?'#74ffff':'#fff3fc'):'#24183e';
  const eyes=[-1,1].map((dir)=>{
    const x=112+dir*(bot?34:32), y=i===3||i===4?124:114;
    return '<g class="eyes"><ellipse cx="'+x+'" cy="'+y+'" rx="'+(bot?9:8)+'" ry="14" fill="'+ink+'"/><circle cx="'+(x-2)+'" cy="'+(y-6)+'" r="3" fill="white"/></g>'+
      '<path class="happy" d="M'+(x-11)+' '+(y+2)+'q11-19 22 0" stroke="'+ink+'" stroke-width="7" fill="none"/>'+
      '<ellipse cx="'+(x+dir*14)+'" cy="'+(y+19)+'" rx="11" ry="5.5" opacity=".85" fill="'+(i===0?'#dc3959':'#ff869c')+'"/>';
  }).join('');
  const mouth=['M100 131q12 16 24 0','M104 132q8 10 16 0','M100 131q6 10 12 0q6 10 12 0','M100 141q12 19 24 0Z','M101 139q11 15 22 0'][i];
  const hand=i===0||i===4?'':'<g class="paws" fill="'+fill+'"><path d="M40 132Q25 111 15 129Q6 148 32 162Q54 166 51 149Z"/><path d="M182 132Q193 105 205 116Q222 129 202 154Q182 168 176 148Z"/></g>';
  const gear=[
    '<g fill="none" stroke="#2a1b43" stroke-width="6"><circle cx="80" cy="115" r="25"/><circle cx="144" cy="115" r="25"/><path d="M105 112q7-6 14 0M55 111l-14-6M169 111l14-6"/></g>',
    '<path fill="#ffe568" d="M127 32L109 30 142 -9 136 12 154 12 118 49Z"/><path d="M60 107l19-12m-15 20 12-8" stroke="white" stroke-width="3"/>',
    '<path fill="#ffcf47" d="M84 69L71 29 98 42 114 14 130 42 155 29 143 69Z"/><path d="M105 52l9-13 9 13-9 12Z" fill="#fe7799" stroke-width="3"/>',
    '<path d="M38 98Q114 67 186 100L179 81Q111 47 44 79Z" fill="#ff7166"/><path d="M108 81L94 79 123 48 117 66 130 66 102 98Z" fill="#fff18f" stroke-width="4"/>',
    '<path d="M53 60Q63 20 112 20T171 60Z" fill="#658aff"/><path d="M51 57H176Q164 86 107 75L51 66Z" fill="#4352ac"/>'+sparkle(113,43,1.1,'#ffdf60')
  ][i];
  return '<svg class="buddy" viewBox="0 0 224 222" aria-hidden="true"><defs>'+gradient(id,['#fff7e7',bright,bright,deep],true)+'</defs>'+
    '<g class="boost">'+sparkle(20,49,1.7,'#ffef83')+sparkle(193,26,1.1,'#fff')+'<path fill="#ffd861" stroke="#fff5ab" stroke-width="4" d="M16 161L-5 106L22 120L6 45L56 79L50 9L103 52L130 -12L149 57L210 18L192 85L232 60L218 150L173 184H48Z"/></g>'+
    '<g stroke="#161337" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">'+behind+'<path d="'+shell+'" fill="'+fill+'"/>'+extras+
    (bot?'<rect x="48" y="82" width="128" height="73" rx="32" fill="#191932" stroke="#141333" stroke-width="4"/><path d="M63 99q5-9 24-9h34" fill="none" stroke="#41446c" stroke-width="4"/>':'')+
    '<g stroke="none">'+eyes+'<path d="'+mouth+'" stroke="'+ink+'" stroke-width="5" fill="'+(i===3?'#ef6d75':'none')+'"/></g>'+hand+
    '<g class="badge">'+gear+'</g></g></svg>';
}
lettering();
skyArt();
const cast=categories.map(({label,art},i)=>{
  const button=document.createElement('button');
  button.className='pal pal'+i;
  button.setAttribute('aria-label',label+', '+groupSizes[i]+' skills');
  button.setAttribute('aria-controls','library');
  button.innerHTML=pal(art)+'<span class="job">'+label+'</span>';
  button.onclick=()=>{
    stopShow();
    $('search').value='';
    selectGroup(active===i?-1:i);
    if(active===i)bounce(i);
  };
  $('crew').append(button);
  return button;
});
const welcome=[$('ask').textContent,$('reply').textContent];
function updateCrew(boost){
  const category=categories[active];
  $('sky').classList.toggle('charged',boost);
  $('power').setAttribute('aria-pressed',boost);
  $('charge').textContent=boost?'Power down':'Power up';
  cast.forEach((button,j)=>button.setAttribute('aria-pressed',active===j));
  const [question,answer]=boost?
    ['Can a shortcut beat the original?','The crew found a faster way to work. Did they keep every result that mattered?']:
    category?[category.question,category.hint]:welcome;
  $('ask').textContent=question;
  $('reply').textContent=answer;
  $('browseLabel').textContent=category?'See '+groupSizes[active]+' skills':'Explore '+skills.length+' skills';
  $('caseName').textContent=boost?'Test the shortcut':'Try a case';
}
$('power').onclick=()=>{
  const boost=!$('sky').classList.contains('charged');
  updateCrew(boost);
  if(boost)perform(true);else stopShow();
};
$('browse').onclick=()=>{ $('search').value='';renderList() };
$('try').onclick=()=>openLab($('sky').classList.contains('charged')?'super-saiyan':categories[active]?.example??'claim-tags');
selectGroup(-1);
if(requested)openSkill(requested);
function showStack(on){
  $('stack').hidden=!on;
  $('view').setAttribute('aria-expanded',on);
  $('viewName').textContent=on?'Hide stack':'3D stack';
  const target=on?$('stack'):$('view');
  if(on)target.tabIndex=-1;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:on?'center':'start'});
}
$('view').onclick=()=>showStack($('stack').hidden);
$('backToCrew').onclick=()=>showStack(false);
const playing=new Set();
function animate(el,frames,duration,delay=0){
  if(motion.matches)return;
  const animation=el.animate(frames,{duration,delay,fill:'backwards',easing:'linear'});
  playing.add(animation);
  animation.onfinish=animation.oncancel=()=>playing.delete(animation);
}
function bounce(i,delay=0){
  animate(cast[i].querySelector('svg'),[
    {transform:'translateY(0) rotate(0)'},{transform:'translateY(4%) scale(1.07,.89)',offset:.15},
    {transform:'translateY(-16%) rotate('+ (i<2?-12:12)+'deg) scale(.96,1.06)',offset:.46},
    {transform:'translateY(2%) rotate(3deg) scale(1.04,.97)',offset:.81},
    {transform:'none'}],560,delay);
}
function stopShow(){for(const anim of playing)anim.cancel();playing.clear()}
// Use the rendered positions so the star also visits the second row on phones.
const spark=document.createElement('span');
spark.id='spark';
spark.innerHTML='<svg viewBox="-12 -14 24 28" aria-hidden="true">'+sparkle(0,0,1,'#fff8a8')+'</svg>';
$('sky').append(spark);
function passStar(){
  const bounds=$('sky').getBoundingClientRect();
  const anchors=cast.map(el=>{
    const box=el.querySelector('svg').getBoundingClientRect();
    return [box.left-bounds.left+box.width/2,box.top-bounds.top+box.height*.28];
  });
  const frames=[];
  for(let j=0;j<anchors.length-1;j++){
    const [x,y]=anchors[j], [u,v]=anchors[j+1];
    for(let k=0;k<=16;k++){
      const p=k/16;
      const arc=Math.min(54,Math.abs(u-x)*.24);
      const tx=x+(u-x)*p, ty=y+(v-y)*p-4*p*(1-p)*arc;
      frames.push({transform:'translate('+tx+'px,'+ty+'px) rotate('+(j+p)*180+'deg)',opacity:1});
    }
  }
  animate(spark,frames,1260,110);
}
function perform(boost=false){
  stopShow();
  if(motion.matches)return;
  const beats=[0,.18,.32,.38,.47,.53,.62,.69,1];
  const positions=[-285,-285,-195,-203,-91,-97,7,0,0];
  for(const [el,mult] of [[$('word'),-.5],[$('glyph5'),1]]){
    animate(el,positions.map((n,j)=>({offset:beats[j],transform:'translateX('+n*mult+'px)'})),1800);
  }
  for(let j=0;j<3;j++){
    animate($('glyph'+(j+2)),[
      {transform:'translateY(18px) scale(.1)',opacity:0},
      {transform:'translateY(-5px) scale(1.08)',opacity:1,offset:.73},
      {transform:'none',opacity:1}],300,350+270*j);
  }
  cast.forEach((button,i)=>{
    const time=boost?1260*i/(cast.length-1):280+225*i;
    bounce(i,time);
    if(boost)button.querySelectorAll('.boost,.badge').forEach(part=>{
      animate(part,[{opacity:0,scale:0.3},{opacity:1,scale:1.16,offset:.72},{opacity:1,scale:1}],320,time+100);
    });
  });
  animate($('glyph5'),[{rotate:'0deg'},{rotate:'12deg'},{rotate:'-4deg'},{rotate:'0deg'}],430,1070);
  if(boost){
    passStar();
    animate($('night'),[{transform:'scale(.8)',opacity:.35},{transform:'scale(1.12)',opacity:1},{transform:'none'}],1200);
  }
}
$('again').onclick=$('replay').onclick=()=>perform();
motion.addEventListener('change',()=>{if(motion.matches)stopShow()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopShow()});
new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting)stopShow();
}).observe($('sky'));
if(!requested&&location.hash!=='#library')perform();
