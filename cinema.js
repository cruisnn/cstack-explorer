'use strict';
// Invented cinema records only. Each scene returns its visual and the observed consequence.
const examples = {};
function register(slug,title,purpose,control,render){
  examples[slug]={title,purpose,control,render};
}
const range=(label,min,max,value,unit='')=>({label,min,max,value,unit});
const steps=(...actions)=>({actions});
const choices=(...options)=>({options});
function mountExample(slug){
  const {title,control,render}=examples[slug];
  $('sceneTitle').textContent=title;
  const tools=$('tools');
  tools.replaceChildren();
  tools.onclick=null;
  let value=control.value??0;
  function refresh(){
    const [picture,explanation]=render(value);
    $('scene').innerHTML=picture;
    $('effect').textContent=explanation;
    $('helper').classList.toggle('react',value!==(control.value??0));
  }
  function action(label,fn){
    const b=document.createElement('button');
    b.textContent=label;b.onclick=fn;tools.append(b);return b;
  }
  if(control.setup){
    value=control.setup(tools,refresh);
  }else if(control.actions){
    const actions=[...control.actions,'Start over'];
    const advance=action(actions[0],()=>{
      value=(value+1)%actions.length;
      advance.textContent=actions[value];
      refresh();
    });
    advance.className='advance';
    const undo=action('Back',()=>{value--;advance.textContent=actions[value];refresh()});
    function update(){undo.disabled=value===0}
    update();tools.onclick=update;
  }else if(control.options){
    const buttons=control.options.map((label,i)=>action(label,()=>{
      value=i;
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
      refresh();
    }));
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===0));
  }else{
    tools.innerHTML='<label for="dial">'+control.label+'<output id="reading" for="dial"></output></label><input type="range" id="dial">';
    const dial=$('dial');
    Object.assign(dial,{min:control.min,max:control.max,value});
    dial.oninput=()=>{
      value=dial.valueAsNumber;
      $('reading').textContent=value+control.unit;
      refresh();
    };
    $('reading').textContent=value+control.unit;
  }
  refresh();
}
function slip(...lines){
  return '<dl class="slip">'+lines.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>';
}
function bars(limit,...rows){
  return '<div class="bars">'+rows.map(([label,n,unit=''])=>'<div><span>'+label+'</span><strong>'+n+unit+'</strong><i style="--length:'+Math.min(100,100*n/limit)+'%"></i></div>').join('')+'</div>';
}
function ticket(title,number,detail){
  return '<div class="ticket"><small>'+title+'</small><strong>'+number+'</strong><span>'+detail+'</span></div>';
}
function chat(prompt,reply){
  return '<div class="chat"><p>'+prompt+'</p><p>'+reply+'</p></div>';
}
function route(stops,done){
  return '<ol class="route">'+stops.map((s,i)=>'<li class="'+(i<done?'arrived':'')+'">'+s+'</li>').join('')+'</ol>';
}
function seats(ids){
  return '<div class="screen">SCREEN</div><div class="chairs">'+Array.from({length:12},(_,i)=>{
    const hits=ids.filter(id=>id===i+1).length;
    return '<span class="chair hit'+hits+'">'+(i+1)+(hits>1?'<b>×2</b>':'')+'</span>';
  }).join('')+'</div>';
}
register('claim-tags','Two scanners, one screening','Separate what the scanners recorded from what you can prove about attendance.',
  range('Repeat scans at door B',0,6,6),duplicate=>{
    const a=[1,2,3,4,5,6],b=a.map(n=>n+6-duplicate), all=[...a,...b];
    const unique=new Set(all).size;
    return [seats(all)+'<div class="tally"><span>12 scans</span><strong>'+unique+' unique tickets</strong></div>',
      duplicate?'Both doors logged six scans. '+duplicate+' repeated ticket IDs leave '+unique+' distinct tickets. Slide left to remove repeats.':
      'All 12 ticket IDs are different. You can confirm 12 tickets scanned. You still need a head count to know who stayed.'];
  });
register('skill-ladder','A double tap at checkout','Learn a technical idea by watching what happens when a slow booking gets sent twice.',
  {setup(tools,refresh){
    const state={ids:['B17'],reuse:false};
    tools.innerHTML='<button class="advance">Retry booking</button><button aria-pressed="false">Reuse ID</button><button>Reset</button>';
    const [retry,reuse,reset]=tools.children;
    retry.onclick=()=>{
      state.ids.push(state.reuse?'B17':'B'+(17+state.ids.length));
      refresh();
    };
    reuse.onclick=()=>{
      state.reuse=!state.reuse;
      reuse.setAttribute('aria-pressed',state.reuse);
      state.ids=['B17'];
      refresh();
    };
    reset.onclick=()=>{state.ids=['B17'];refresh()};
    return state;
  }},({ids,reuse})=>{
    const count=new Set(ids).size;
    return [ticket('Midnight matinee',count+' booking'+(count===1?'':'s'),ids.slice(-4).join('  /  '))+
      slip(['Attempts',ids.length],['Total','$'+count*14]),
      ids.length===1?(reuse?'New trial. Every retry will use B17. Tap Retry booking a few times.':'A booking went through, but its receipt is late. Retry it and watch the total.'):
      reuse?'The same ID always returns the first receipt. That’s idempotence. Even after '+ids.length+' attempts you pay once.':'Each retry generated a new ID and another $14 booking. Turn on Reuse ID to start a fresh trial.'];
  });
register('the-arena','Race the entry lanes','Test both routes on the same crowd. A winner must process more tickets and keep every wait under the agreed limit.',
  range('Longest wait allowed',2,10,5,' min'),cap=>{
    const winner=cap>=7?'Express lane':cap>=4?'Regular lane':'Neither lane';
    return [bars(100,['Regular · 4 min wait',76,' guests'],['Express · 7 min wait',94,' guests'])+slip(['Qualifies and wins',winner]),
      cap<4?'Both lanes break the limit. Neither earns a win.':cap<7?'Express moves 18 more guests, but somebody waits seven minutes. Regular wins under this rule.':'Both lanes qualify. Express moves 18 more guests in the same ten minutes.'];
  });
register('clue-flip','Track down a clipped ticket','Move a long surname between two bookings. Watch whether the same printing error follows it.',
  {setup(tools,refresh){
    const state={width:7,flipped:false};
    tools.innerHTML='<label for="dial">Printer width <output id="reading" for="dial">7 letters</output></label><input type="range" id="dial" min="4" max="12" value="7"><button class="advance">Swap names</button>';
    $('dial').oninput=e=>{
      state.width=e.target.valueAsNumber;
      $('reading').textContent=state.width+' letters';
      refresh();
    };
    tools.querySelector('button').onclick=()=>{state.flipped=!state.flipped;refresh()};
    return state;
  }},({width,flipped})=>{
    const names=flipped?['LEE','MONTGOMERY']:['MONTGOMERY','LEE'];
    const printed=names.map(s=>s.slice(0,width));
    return ['<div class="pair">'+printed.map((text,i)=>ticket('Booking '+(i?'B':'A'),text,text===names[i]?'Complete':'Missing '+names[i].slice(width))).join('')+'</div>'+slip(['Guest list',names.join(' / ')]),
      width>=10?'Both names fit. Swap the names again to check both printers.':
      (flipped?'B now clips the same name. The problem follows the name length.':'A clips the surname at '+width+' letters. Swap names to isolate the cause.')];
  });
register('handoff','Hand over the closing shift','Give the next shift a list of verified work and the exact job still waiting for proof.',
  steps('Open the last ticket','Correct the date','Check the new copy'),n=>{
    const checked=n===3;
    return [ticket('Last ticket · screening 12',n===0?'PDF saved':n===1?'Friday':'Saturday',n===0?'Not opened':n===1?'Expected Saturday':checked?'Date verified':'Replacement saved')+
      slip(['Verified',checked?'12 of 12':'11 of 12'],['Next shift',['Open ticket 12','Fix the date','Reopen ticket 12','Ready for doors'][n]]),
      ['A file exists. The next shift still needs to open it.','Good catch. A Friday ticket would fail at Saturday’s door.','The new file is saved. Keep it pending until someone checks the exported copy.','The exported date matches the booking. The next shift can skip this check.'][n]];
  });
register('systems-intelligence','The queue that got shorter','See whether fewer people waiting means better service. Thirty-eight people arrive and seven stay in line.',
  range('Walkouts',0,10,5),n=>[bars(38,['Served',31-n],['Walked away',n],['Still waiting',7]),
    n>2?'The queue is still seven long. More than two people gave up, so this shift missed its service target.':'The line looks identical, but '+(31-n)+' people were served and walkouts stayed within the limit.']);
register('super-saiyan','Speed up the projector check','Measure a shortcut against the original job. Include preparation time and check that the same faults were found.',
  steps('Skip the sound check','Restore sound testing','Include setup time'),n=>{
    const elapsed=[120,1,2,5][n];
    return [bars(120,['Full inspection',120,' sec'],['Current run',elapsed,' sec'])+slip(['Picture','Checked'],['Sound',n===1?'Skipped':'Checked']),
      ['A complete inspection takes two minutes. Try the fastest shortcut.','One second looks fast, but the missing sound check lets a silent film through.','Both checks ran in two seconds. Count the time spent loading the saved settings too.','Five seconds including setup. That is 24 times faster on this run. Test another film before adopting it.'][n]];
  });
register('voice-awareness','Reply to a stuck guest','Adapt the next reply to the guest’s words. The ticket stays unsent until the guest agrees.',
  choices('Short answer','Walk me through it','Different approach'),n=>[
    chat(['Same error. Keep it short.','Same error. Walk me through it.','Same error. That link failed twice.'][n],
    ['Open Bookings. Tap Resend.','Open Bookings, pick your film, then tap Resend. Check the email address before confirming.','Use the booking number at the door instead. The usher can look up the ticket.'][n]),
    'The '+['short reply cuts the detail','walkthrough gives one step at a time','new suggestion avoids the broken link'][n]+'. No audio was recorded and nothing was sent.']);
register('synonyms','Teach the ticket desk a phrase','Use your own words for a familiar task, then check a similar phrase that should do something else.',
  choices('Save my seat','Hold my spot','Hold my popcorn'),n=>[
    chat(['Save my seat','Hold my spot','Hold my popcorn'][n],n<2?'Seat D4 is held for five minutes.':'I can hold a seat. Ask the snack counter about food.'),
    n<2?'Both seat requests map to the same temporary hold. Try the food request.':'The shared word “hold” is not enough to reserve a seat.']);
register('fix-not-sorry','Stop sending blank posters','Turn a past mistake into a check that catches a broken export before it leaves the cinema.',
  steps('Check the file','Inspect the picture','Restore the artwork'),n=>[
    '<div class="poster '+(n===3?'lit':'')+'">'+(n===3?'MOON<br>RISE':'')+'</div>'+slip(['Poster file','Saved'],['Check',['Waiting','File exists · pass','Blank image · fail','Artwork visible · pass'][n]]),
    ['The poster saved, but the preview is empty.','Checking the filename missed the mistake.','The new check looks for visible artwork. It fails on the blank original.','Run the same check on the repaired poster. Now it passes.'][n]]);
register('debate-card','A second snack counter','Challenge a proposed fix by measuring the wait after the counter as well as the wait before it.',
  choices('One counter','Two counters','Add popcorn machine'),n=>{
    const pay=[6,2,2][n],cook=[3,9,3][n];
    return [bars(12,['Order',pay,' min'],['Collect',cook,' min'],['Total',pay+cook,' min']),
      ['The counter looks slow. Try adding a second one.','Orders move faster but the kitchen falls behind. Guests wait two extra minutes overall.','The kitchen can now keep up. Total wait falls from nine to five minutes in this trial.'][n]];
  });
register('handshake','Resume a print job','Check the job number and revision before deciding where another assistant can continue.',
  steps('Find the matching job','Inspect the revision','Load current proof'),n=>[
    route(['Queued','Printed','Verified'],n===3?3:2)+slip(['Requested','Job 48 · v3'],['Proof',['None','Job 48','Job 48 · v2','Job 48 · v3'][n]]),
    ['The queue says done. Look for proof before ordering a duplicate.','The number matches, but the version is missing.','That receipt is for an older version. Find the current one.','Both identifiers match. Resume at collection without printing twice.'][n]]);
register('skill-drift','Spot a changed approval rule','Compare the written guide and the checker it calls. A helper can change what an unchanged guide does.',
  choices('Original','New checker','Checker missing'),n=>[
    slip(['Guide','Use the release checker'],['Approvals required',['2 people','1 person','Unknown'][n]],['Approvals recorded','1'],['Checker result',['Hold','Pass','Unavailable'][n]]),
    ['The approved process needs two people. One signature leaves this release on hold.','The guide stayed the same. A weaker checker now accepts one signature, so the approved process still fails.','Without the helper, its behaviour is unknown. Keep the release on hold.'][n]]);
register('cold-read','Preview the ticket email','See the confirmation a guest sees before reading the internal booking record.',
  steps('Reveal booking record','Rewrite the email'),n=>[
    ticket('Inbox · booking 41',n===2?'Seat held':'You’re booked!',n===2?'Pay by 6 pm to confirm.':'See you tonight.')+(n?slip(['Payment','Waiting'],['Seat hold','Until 6 pm']):''),
    ['Read the email as a first-time guest. The booking record is still hidden.','The email promises more than the payment record supports.','The new message tells the guest exactly what remains to confirm the booking.'][n]]);
register('tell-them-apart','Make two alerts look different','Show a guest what to do when a screening is sold out versus when the booking service is down.',
  choices('Generic error','Sold out','Service offline'),n=>[
    chat('Book two seats for Saturday.', ['Unavailable. Try again.','No seats left for Saturday. Choose Sunday instead.','The seat map is offline. Try again in two minutes.'][n]),
    ['Both failures used the same alert. The guest has no way to choose the right next step.','Waiting will not create seats. The message offers another screening.','The seat count is unknown. Give the guest a way to retry this screening.'][n]]);
register('resize-midway','Rotate a half-finished booking','Watch the selected seat through a layout change. Compare it with a fresh visit at the same size.',
  steps('Rotate the phone','Open fresh at this size','Restore the selection'),n=>[
    '<div class="phone '+(n?'narrow':'')+'">'+seats(n===1?[]:[4])+'</div>'+slip(['Selected seat',n===1?'Lost':'4']),
    ['Seat 4 is selected. Rotate to portrait.','The screen fits, but the booking lost its seat. Try a fresh visit at the same width.','A fresh selection works. The problem happens during rotation.','The repaired layout keeps seat 4 through the change.'][n]]);
register('find-my-mistake','Fix the confirmation address','Help a guest correct one field while keeping the rest of the booking intact.',
  steps('Check booking','Correct email','Check again'),n=>[
    slip(['Guest','Jo Lee'],['Seats','D3 and D4'],['Email',n<2?'jo.example.org':'jo@example.org'],['Status',['Draft','Missing @ in email','Email corrected','Ready to confirm'][n]]),
    ['The guest already chose two seats. Validate the booking.','The message points to the email field. The seats and name are still here.','Only the address changed. Check the booking again.','The correction passed and neither seat was lost.'][n]]);
register('pause-and-prove','Catch a double animation loop','Inspect a simulated one-second trace of the lobby display. A still picture can hide background work.',
  steps('Pause','Resume','Pause again','Resume again','Remove duplicate timer'),n=>{
    const frames=[60,0,60,0,60,60][n],calls=n===4?120:frames;
    return [bars(120,['Frames drawn',frames],['Timer calls',calls])+slip(['Display',frames?'Playing':'Paused']),
      ['One timer call per frame. Pause the display.','The display has stopped drawing. Check that it starts again.','The first resume looks healthy. Try another cycle.','No draws while paused. Resume once more.','The picture looks fine, but the timer fires twice per frame.','One timer remains. The trace now shows 60 calls for 60 frames.'][n]];
  });
register('epiphany-stack','Before you open another desk','Trace an idea back to its first uncertain assumption. Inspect the timer before paying for more staff.',
  steps('Trace the idea','Inspect the timer','Separate printer time'),n=>[
    n===3?bars(10,['Counter',2,' min'],['Printer',8,' min']):route(['Add staff','Slow desk','Timer measures desk work'],n+1),
    ['The line is growing. Someone suggests hiring another cashier.','That assumes the cashiers are slow. The recorded wait is ten minutes.','The timer also runs while tickets print. Split out those minutes.','Printing takes eight of the ten minutes. Test the printer before hiring anyone.'][n]]);
register('colab-gpu','Render the festival trailers','Count setup and delivery time before moving a batch of clips to a faster computer.',
  range('Clips to render',1,15,4),n=>{
    const local=9*n,remote=30+4*n;
    return [bars(135,['On this PC',local,' s'],['Remote with setup',remote,' s']),
      'Remote setup takes 30 seconds. '+(local===remote?'Six clips tie. The seventh makes the remote job faster.':(local<remote?'Local':'Remote')+' finishes '+Math.abs(local-remote)+' seconds sooner for this batch.')];
  });
register('the-barracks','Pick a lead for the door team','Compare rival methods on the same arrivals. Give the lead role only to a method that wins by the agreed margin.',
  range('Usher team score',5,14,10),n=>[
    bars(14,['Scan first',9],['Usher first',n])+slip(['Win by at least','2 points'],['Lead',Math.abs(n-9)<2?'Still open':n>9?'Usher first':'Scan first']),
    Math.abs(n-9)<2?'The gap is too small to award the role. Try a different score.':'The winning team cleared the two-point margin. A smaller gap would leave the role open.']);
register('leave-room','Fit two jobs on one computer','Keep eight gigabytes free for the screening while the team edits trailers and prepares subtitles.',
  range('Overlapping subtitle work',0,6,6,' GB'),n=>[
    bars(19,['Trailer edit',7,' GB'],['Subtitles',n,' GB'],['Remaining',12-n,' GB'])+slip(['Reserve','8 GB']),
    n>4?'The screening is short by '+(n-4)+' GB. Delay some subtitle work until the edit finishes.':'Both jobs fit inside the 19 GB budget with the full screening reserve.']);
register('change-the-call','Compare popcorn prices fairly','Keep a new rule only if it catches a mistake the old rule missed. Check a similar case where it should stay quiet.',
  choices('Compare prices','Check units','Change the label'),n=>[
    slip(['Yellow box','$6 · 3 bags'],[n===2?'Green box':'Red box',n===2?'$6 · 3 bags':'$6 · 1 bag'],['Price per bag',['Not checked','$2 vs $6','$2 vs $2'][n]]),
    ['The prices look equal. Compare the number of bags inside each box.','The unit check changes the choice. The yellow box costs one third as much per bag.','Colour alone changes nothing. The unit check leaves this pair tied.'][n]]);
register('diagnosing-bugs','Find the missing reservation','Shrink a failing export until one small input shows exactly when the last reservation disappears.',
  range('Guest list length',1,12,9),n=>{
    const lost=n>4?1:0;
    return [slip(['Rows per page','4'],['Pages',Math.ceil(n/4)],['Rows exported',(n-lost)+' of '+n])+route(['Select guests','Export','All rows present'],3-lost),
      n===5?'Five is the smallest failing list. One row on a second page triggers the problem.':lost?'The last row vanished. Reduce the list to find the first failing size.':'Every row fits on one page. Increase the list until a row disappears.'];
  });
register('stress-test-the-win','Audit a headline success rate','See how repeated requests from one outage can inflate a support score.',
  range('Repeated outage replies',0,240,210),n=>{
    const rate=Math.round(100*(60+n)/(90+n));
    return [bars(100,['All replies',rate,'%'],['Other cases',67,'%'])+slip(['Other cases solved','60 of 90']),
      n?'The headline says '+rate+'%. Remove the repeated replies and the team still solved just 60 of 90 other cases.':'With the outage removed, both rates agree. Compare similar days before claiming improvement.'];
  });
register('ship-the-checked-copy','Catch a last-minute change','Compare the approved version and settings with the copy about to go on screen.',
  choices('Approved copy','Change subtitles','Move the file'),n=>[
    slip(['Approved','Film 8 · captions on'],['At projector',n===1?'Film 8 · captions off':'Film 8 · captions on'],['Folder',n===2?'Screen 2':'Screen 1'],['Review',n===1?'Hold for review':'Match']),
    ['The film and its settings match the review.','The film number looks right but its caption setting changed. Check this new version before use.','The folder changed. Both the film and the approved settings stayed the same.'][n]]);
register('match-by-id','Untangle two identical names','Match two bookings to the right guests when a shared name makes the list ambiguous.',
  steps('Read booking IDs','Match the receipts'),n=>[
    slip([n?'Jo Lee · T12':'Jo Lee',n===2?'A4 · paid':'Seat A4'],[n?'Jo Lee · T19':'Jo Lee',n===2?'G7 · unpaid':'Seat G7'],['Paid receipt',n?'T12':'Jo Lee']),
    ['One receipt and two identical names. Matching by name could mark both seats paid.','The receipt belongs to booking T12. Follow that ID to its seat.','Only A4 is paid. G7 is a separate booking even though the names match.'][n]]);
register('scrub-before-send','Clean a poster before sharing','Look behind the visible image. Remove hidden details from a copy, then inspect that copy again.',
  steps('Inspect hidden details','Clean a copy','Reopen the copy'),n=>[
    '<div class="poster lit">MOON<br>RISE</div>'+slip(['File',n<2?'Original':'Export'],['Hidden details',['Unchecked','Location and draft note','Awaiting recheck','None found'][n]]),
    ['The picture looks ready. Inspect the information stored alongside it.','The poster carries location data and an editing note. Work on a copy.','The visible artwork is unchanged. Reopen the export to confirm the cleanup.','Neither field remains in the export. The original is untouched.'][n]]);
register('trace-one-item','Follow a missing ticket','Trace one labelled booking through the whole system. Each desk can pass its own checks while a ticket still gets lost.',
  steps('Trace ticket T42','Inspect the printer','Reconnect and replay'),n=>[
    route(['Booking','Payment','Printer','Collection'],[0,2,2,4][n])+slip(['Desk checks','4 passed'],['Ticket T42',['Waiting','Last seen at payment','Printer on old queue','Ready to collect'][n]]),
    ['All four desks report healthy. Send one test booking through them.','T42 reached payment and vanished before printing. Inspect that handover.','The printer watches yesterday’s queue. Connect it to the current queue.','The same test booking now reaches collection.'][n]]);
register('split-rules-from-guesses','Check a proposed refund','Let an assistant draft the reply while a fixed rule checks the amount against a $20 ticket.',
  range('Suggested refund',0,35,26,' dollars'),n=>[
    chat('Please refund my $20 ticket.','Draft · We can refund $'+n+'.')+slip(['Amount check',n>20?'Blocked':'Within limit']),
    n>20?'The draft exceeds the ticket price by $'+(n-20)+'. The rule blocks it even if the wording sounds confident.':'The amount fits the limit. A real refund would still need a verified booking and permission. No payment is made.']);
register('ship-it','Finish the programme before opening','Separate work the assistant can finish from changes that require your approval.',
  steps('Fix the listing','Check the preview','Stop before publishing'),n=>[
    route(['Edit','Preview','Publish'],Math.min(2,n))+slip(['Draft time',n?'7 pm':'7 am'],['Public listing','Unchanged'],['Status',['Ready to edit','Needs preview','Preview checked','Waiting for owner'][n]]),
    ['Editing and previewing are allowed. Publishing needs the owner.','The draft now says 7 pm. Open the preview to check it.','The preview matches the schedule. The next action would change the public site.','The corrected draft is saved with proof. It can wait here without another edit.'][n]]);
