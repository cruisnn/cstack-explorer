'use strict';
const $ = id => document.getElementById(id);
// Display order. Each group number points at the unchanged catalogue in skills.js.
const lanes = [
  {group:3, label:'Testing', art:1, icon:'test'},
  {group:0, label:'Evidence', art:2, icon:'tag'},
  {group:1, label:'Communication', art:0, icon:'speech'},
  {group:2, label:'Decisions', art:3, icon:'balance'},
  {group:4, label:'Delivery', art:4, icon:'box'}
];
const laneOf = skill => lanes.find(lane=>lane.group===skill.group);
// Two key skills per lane. They carry the gold star and lead their lane.
const featured = new Set(['fix-not-sorry','diagnosing-bugs','claim-tags','cold-read','skill-ladder','change-the-call','super-saiyan','systems-intelligence','ship-it','handoff']);
const blurbs = {
  'fix-not-sorry':'Turns a past mistake into a check that catches it next time.',
  'diagnosing-bugs':'Makes the failure repeat cleanly before anyone guesses at a fix.',
  'clue-flip':'Moves the suspected cause both ways to see if the bug follows.',
  'tell-them-apart':'Checks whether real users can still pick the right action without labels.',
  'resize-midway':'Changes the screen mid-task to catch layouts and state that break.',
  'find-my-mistake':'Tests whether one bad field can be fixed without starting over.',
  'pause-and-prove':'Verifies that paused work actually stops and resumes cleanly.',
  'claim-tags':'Separates what was actually checked from what was only assumed.',
  'cold-read':'Tests what a work looks like to someone with zero backstory.',
  'skill-drift':'Checks whether instructions or helper tools quietly changed underneath you.',
  'stress-test-the-win':'Pushes a good-looking result to see if it holds up on fresh data.',
  'match-by-id':'Reconciles two lists by stable IDs instead of trusting names.',
  'trace-one-item':'Follows a single marked item end-to-end to find where things disappear.',
  'split-rules-from-guesses':'Keeps strict checks in code and leaves open calls to the AI.',
  'skill-ladder':'Introduces real technical terms in plain English while you work.',
  'change-the-call':'Decides whether a new lesson belongs in a skill or stays a note.',
  'voice-awareness':'Adjusts the reply to how you asked without dropping safety checks.',
  'synonyms':'Maps your own everyday phrases to the right action reliably.',
  'super-saiyan':'Picks the strongest path across your skills, tools, and budget.',
  'systems-intelligence':'Checks whether a quick fix just pushed the bottleneck somewhere else.',
  'debate-card':'Puts the strongest objection beside your plan before you commit.',
  'the-arena':'Tests competing approaches on the same inputs with rules set upfront.',
  'epiphany-stack':'Traces a new idea down to the first shaky assumption beneath it.',
  'colab-gpu':'Measures whether offloading a batch to a remote GPU actually saves time.',
  'the-barracks':'Ranks competing methods on equal tasks and leaves weak spots open.',
  'leave-room':'Checks whether two heavy jobs fit together without starving the main one.',
  'ship-it':'Finishes allowed work end-to-end and stops cleanly at locked boundaries.',
  'handoff':'Packs what is verified and what is open so the next session starts clean.',
  'handshake':'Verifies where a returning assistant can safely pick up without repeating work.',
  'ship-the-checked-copy':'Confirms the exact bytes and config about to launch match what passed review.',
  'scrub-before-send':'Strips hidden metadata, comments, and local paths before anything goes out.'
};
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
const starArt='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.4 7 1-5.1 4.9 1.2 7L12 17.8l-6.2 3.3 1.2-7L1.9 9.2l7-1z"/></svg>';
const star='<span class="star" role="img" title="Key skill" aria-label="Key skill">'+starArt+'</span>';
const countLabel=n=>n+(n===1?' skill':' skills');
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const params = new URLSearchParams(location.search);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let brand = 'cobalt', level = 1;
// The chosen lane's position in the table, or -1 for all, and the skills on show in reading order.
let active = -1, visible = [];
function updateUrl(key,value) {
  if (value) params.set(key,value); else params.delete(key);
  const q = params.toString();
  history.replaceState(null,'',location.pathname+(q?'?'+q:'')+location.hash);
}
function applyBrand(id) {
  brand = id;
  document.documentElement.dataset.brand = id;
  document.documentElement.style.cssText = palette(id);
}
function gradient(id,colors,vertical=false) {
  return '<linearGradient id="'+id+'" x2="'+(vertical?0:1)+'" y2="'+(vertical?1:0)+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
}
const modal=$('modal');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let current=null;

function showModal(context,title,isSkill){
  $('context').innerHTML=context;
  $('heading').textContent=title;
  $('detail').hidden=isSkill;
  $('reader').hidden=$('foot').hidden=!isSkill;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function openPanel(context,title,body) {
  $('detail').innerHTML=body;
  showModal(context,title,false);
}
$('close').onclick=()=>modal.close();
modal.addEventListener('close',()=>{if(!modal.open)updateUrl('skill','')});

modal.onclick=e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
};
function readLevel(index) {
  level=index;
  const text=[current.short,current.plain,current.source][index];
  $('explanation').innerHTML=index===2?'<pre>'+esc(text)+'</pre>':'<p>'+esc(text)+'</p>';
  document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.level)===index));
  $('simplify').hidden=index===0;
}
function openSkill(skill){
  current=skill;
  $('blurb').textContent=blurbs[skill.slug];
  $('feedback').replaceChildren();
  $('previous').disabled=$('next').disabled=visible.length<2;
  readLevel(1);
  showModal(laneOf(skill).label+(featured.has(skill.slug)?star:''),skill.name,true);
  updateUrl('skill',skill.slug);
}
document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>readLevel(Number(b.dataset.level)));
$('simplify').onclick=()=>{
  readLevel(level-1);
  if(level===0)document.querySelector('[data-level="0"]').focus();
};
$('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(current.source);
    $('feedback').textContent='Copied. Paste into your AI chat and add your task.';
  }catch{
    $('feedback').innerHTML='<p>Select and copy these instructions.</p><textarea readonly aria-label="Full skill"></textarea>';
    const box=$('feedback').querySelector('textarea');box.value=current.source;box.select();
  }
};
function moveSkill(step){
  openSkill(visible[(visible.indexOf(current)+step+visible.length)%visible.length]);
}
$('previous').onclick=()=>moveSkill(-1);
$('next').onclick=()=>moveSkill(1);
function card(skill){
  const button=document.createElement('button');
  button.className='skill';
  button.dataset.slug=skill.slug;
  button.innerHTML='<strong>'+esc(skill.name)+'</strong><span>'+esc(blurbs[skill.slug])+'</span>'+(featured.has(skill.slug)?star:'');
  button.onclick=()=>openSkill(skill);
  return button;
}
function laneSection(lane,list){
  const section=document.createElement('section');
  section.className='lane';
  section.dataset.group=lane.group;
  section.setAttribute('aria-labelledby','lane'+lane.group);
  section.innerHTML='<div class="lane-head"><span class="glyph">'+icon(lane.icon)+'</span><h3 id="lane'+lane.group+'">'+lane.label+'</h3><span class="tally">'+countLabel(list.length)+'</span></div><div class="lane-grid"></div>';
  section.lastChild.append(...list.map(card));
  return section;
}
function renderList(){
  const q=$('search').value.trim().toLowerCase();
  const matches=(skill,lane)=>[skill.name,blurbs[skill.slug],skill.short,skill.plain,skill.question,skill.slug,lane.label]
    .join(' ').toLowerCase().includes(q);
  const shown=lanes.filter((_,i)=>active===-1||i===active).map(lane=>({lane,
    list:skills.filter(s=>s.group===lane.group&&matches(s,lane))
      .sort((a,b)=>featured.has(b.slug)-featured.has(a.slug))
  })).filter(({list})=>list.length);
  visible=shown.flatMap(({list})=>list);
  $('count').textContent=visible.length;
  $('none').hidden=!!visible.length;
  $('cards').replaceChildren(...shown.map(({lane,list})=>laneSection(lane,list)));
}
function selectLane(i){
  active=i;
  [...$('filters').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j-1));
  cast.forEach((button,j)=>button.setAttribute('aria-pressed',i===j));
  renderList();
}
['All skills',...lanes.map(lane=>lane.label)].forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>selectLane(i-1);
  $('filters').append(b);
});
$('legend').innerHTML=starArt+'Key skill';
$('count').setAttribute('aria-live','polite');
$('search').oninput=renderList;
function showAll(){$('search').value='';selectLane(-1)}
$('clear').onclick=()=>{showAll();$('search').focus()};
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!modal.open&&e.target!==$('search')&&!e.ctrlKey&&!e.metaKey){
    e.preventDefault();$('search').focus();
  }
});
$('guide').onclick=$('help').onclick=()=>{
  openPanel('Getting started','How to use a skill',
    '<p>A skill is a set of instructions you can take between AI assistants. Try one on a small decision first.</p>'+
    '<p>Pick a lane or search for a problem, then open a skill. Read it in one line, in plain English or in full. A gold star marks the key skills in each lane.</p>'+
    '<p>Copy the full skill, paste it into your AI chat and add your own task.</p>'+
    '<button id="start" class="solid">Open Claim Tags</button>');
  $('start').onclick=()=>{showAll();openSkill(skills.find(s=>s.slug==='claim-tags'))};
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
  return '<svg class="buddy" viewBox="0 0 224 222" aria-hidden="true"><defs>'+gradient(id,['#fff7e7',bright,bright,deep],true)+'</defs>'+
    '<g stroke="#161337" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">'+behind+'<path d="'+shell+'" fill="'+fill+'"/>'+extras+
    (bot?'<rect x="48" y="82" width="128" height="73" rx="32" fill="#191932" stroke="#141333" stroke-width="4"/><path d="M63 99q5-9 24-9h34" fill="none" stroke="#41446c" stroke-width="4"/>':'')+
    '<g stroke="none">'+eyes+'<path d="'+mouth+'" stroke="'+ink+'" stroke-width="5" fill="'+(i===3?'#ef6d75':'none')+'"/></g>'+hand+'</g></svg>';
}
lettering();
skyArt();
const cast=lanes.map(({group,label,art},i)=>{
  const button=document.createElement('button');
  button.className='pal pal'+i;
  button.setAttribute('aria-label',label+', '+countLabel(skills.filter(s=>s.group===group).length));
  button.setAttribute('aria-controls','library');
  button.innerHTML=pal(art)+'<span class="job">'+label+'</span>';
  button.onclick=()=>{
    stopShow();
    $('search').value='';
    selectLane(i===active?-1:i);
    bounce(i);
    $('library').focus({preventScroll:true});
    $('library').scrollIntoView();
  };
  $('crew').append(button);
  return button;
});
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
function perform(){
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
  cast.forEach((_,i)=>bounce(i,280+225*i));
  animate($('glyph5'),[{rotate:'0deg'},{rotate:'12deg'},{rotate:'-4deg'},{rotate:'0deg'}],430,1070);
}
$('again').onclick=$('replay').onclick=()=>perform();
motion.addEventListener('change',()=>{if(motion.matches)stopShow()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopShow()});
new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting)stopShow();
}).observe($('sky'));
if(!requested&&location.hash!=='#library')perform();

selectLane(-1);
if(requested)openSkill(requested);
