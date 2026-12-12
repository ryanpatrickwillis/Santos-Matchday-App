(()=>{
'use strict';
const $=id=>document.getElementById(id),today=()=>new Date().toLocaleDateString('en-GB');
const DEFAULT=[['Arthur',true],['George',false],['Ginge',false],['Theo',false],['Bryson',false],['Louie',false],['Alf',false]];
const defaultRoster=()=>DEFAULT.map((x,i)=>({id:'core-'+i,name:x[0],gk:x[1]}));
let data={roster:defaultRoster(),history:[]};
try{
  const raw=window.localStorage.getItem('santos-matchday-v1');
  const old=raw?JSON.parse(raw):null;
  if(old&&Array.isArray(old.roster)){
    const valid=old.roster.filter(p=>p&&typeof p==='object'&&p.name);
    const byName=new Map(valid.map(p=>[String(p.name).trim().toLowerCase(),p]));
    const core=DEFAULT.map((d,i)=>{
      const found=byName.get(d[0].toLowerCase());
      return found?{...found,id:String(found.id||('core-'+i)),name:d[0],gk:d[1]}:{id:'core-'+i,name:d[0],gk:d[1]};
    });
    const extras=valid.filter(p=>!DEFAULT.some(d=>d[0].toLowerCase()===String(p.name).trim().toLowerCase()))
      .map((p,i)=>({...p,id:String(p.id||('extra-'+i)),gk:false}));
    data.roster=[...core,...extras];
  }
  data.history=old&&Array.isArray(old.history)?old.history:[];
}catch(err){data={roster:defaultRoster(),history:[]};}
const goalkeeper=()=>data.roster.find(p=>p.gk)||data.roster[0];
const goalkeeperId=()=>goalkeeper()?.id;
let format=2,starters=data.roster.filter(p=>!p.gk).slice(0,4).map(p=>p.id),m=null,interval=null,modalAction=null;
const save=()=>{try{localStorage.setItem('santos-matchday-v1',JSON.stringify(data))}catch(e){alert('Could not save data. Please check iPhone storage settings.')}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const person=id=>data.roster.find(p=>String(p.id)===String(id)),pname=id=>m?.playerNames?.[String(id)]||person(id)?.name||'Unknown';
const historyName=(fixture,id)=>fixture?.playerNames?.[String(id)]||data.roster.find(p=>String(p.id)===String(id))?.name||'Unknown';
const mmss=s=>{s=Math.max(0,Math.floor(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const periodCount=()=>m.format,periodLength=()=>2400/periodCount();
function showModal(title,html){$('modal-title').textContent=title;$('modal-body').innerHTML=html;$('modal').classList.remove('hidden')}
function closeModal(){$('modal').classList.add('hidden')}
$('close-modal').onclick=closeModal;
function renderStarting(){const available=data.roster.filter(p=>!p.gk);starters=starters.filter(id=>available.some(p=>p.id===id));$('starting').innerHTML=available.map(p=>`<button class="player ${starters.includes(p.id)?'on':''}" data-start="${p.id}">${esc(p.name)}</button>`).join('')||'<div class="tiny">No outfield players found. Open Squad to restore your players.</div>'; $('starting').querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>{let id=b.dataset.start;if(starters.includes(id))starters=starters.filter(x=>x!==id);else if(starters.length<4)starters.push(id);renderStarting()})}
document.querySelectorAll('.format').forEach(b=>b.onclick=()=>{format=+b.dataset.format;document.querySelectorAll('.format').forEach(x=>x.classList.toggle('primary',x===b))});
$('kickoff').onclick=()=>{if(starters.length!==4){renderStarting();return alert('Choose exactly four outfield starters. Tap to select or deselect players.');}m={opponent:$('opponent').value.trim()||'Opposition',date:$('match-date').value||today(),kickoff:$('kickoff-time').value||'',format,period:1,periodElapsed:0,totalElapsed:0,running:false,lastTick:null,seconds:Object.fromEntries(data.roster.map(p=>[p.id,0])),playerNames:Object.fromEntries(data.roster.map(p=>[String(p.id),p.name])),matchId:'santos-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),active:[goalkeeperId(),...starters],score:0,against:0,events:[],status:'live',potm:null};$('setup').classList.add('hidden');$('live').classList.remove('hidden');renderLive();};
function flushClock(){if(!m?.running||!m.lastTick)return;let now=Date.now(),delta=Math.max(0,(now-m.lastTick)/1000);m.periodElapsed+=delta;m.totalElapsed+=delta;m.active.forEach(id=>m.seconds[id]=(m.seconds[id]||0)+delta);m.lastTick=now;if(m.periodElapsed>=periodLength()){let over=m.periodElapsed-periodLength();m.totalElapsed-=over;m.periodElapsed=periodLength();m.active.forEach(id=>m.seconds[id]=Math.max(0,m.seconds[id]-over));m.running=false;m.lastTick=null;if(m.period===periodCount()){m.status='ended'}clearInterval(interval);interval=null;}}
function renderLive(){if(!m)return;flushClock();$('score-opponent').textContent=m.opponent.toUpperCase();$('score-for').textContent=m.score;$('score-against').textContent=m.against;$('clock').textContent=mmss(m.periodElapsed);$('period-label').textContent=m.format===2?(m.period===1?'FIRST HALF':'SECOND HALF'):['','FIRST QUARTER','SECOND QUARTER','THIRD QUARTER','FOURTH QUARTER'][m.period];$('match-state').textContent=m.status==='ended'?'FULL TIME':m.running?'LIVE':'PAUSED';$('clock-btn').textContent=m.running?'Ⅱ PAUSE':'▶ START CLOCK';$('clock-btn').disabled=m.status==='ended';$('next-period').classList.toggle('hidden',m.running||m.status==='ended'||m.periodElapsed<periodLength()-0.5);$('end-period').classList.toggle('hidden',m.status==='ended'||m.periodElapsed>=periodLength()-0.5);$('end-period').textContent=m.format===2?(m.period===1?'END FIRST HALF':'END FULL TIME'):['','END Q1','END HALF TIME','END Q3','END FULL TIME'][m.period];$('on-pitch').innerHTML=m.active.map(id=>`<div class="player on">${id===goalkeeperId()?'🧤 ':''}${esc(pname(id))}</div>`).join('');$('live-playing-time').innerHTML=data.roster.map(p=>`<div class="row event"><span>${p.gk?'🧤 ':''}${esc(p.name)}${m.active.includes(p.id)?' <span class="goldtext">• ON PITCH</span>':''}</span><b>${mmss(m.seconds[p.id]||0)}</b></div>`).join('');$('events').innerHTML=m.events.length?m.events.slice().reverse().map(e=>`<div class="event"><b>${esc(e.label)}</b><div class="muted">${mmss(e.time)} • ${esc(e.detail||'')}</div></div>`).join(''):'No events yet.';$('finish-box').classList.toggle('hidden',m.status!=='ended');if(m.status==='ended'){$('potm').innerHTML=data.roster.map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}}
function startPause(){if(m.status==='ended')return;if(m.running){flushClock();m.running=false;m.lastTick=null;clearInterval(interval);interval=null}else{m.running=true;m.lastTick=Date.now();interval=setInterval(()=>{renderLive()},250)}renderLive()}
$('clock-btn').onclick=startPause;
$('end-period').onclick=()=>{if(!m||m.status==='ended')return;flushClock();m.running=false;m.lastTick=null;clearInterval(interval);interval=null;m.periodElapsed=periodLength();if(m.period===periodCount())m.status='ended';renderLive()};
$('next-period').onclick=()=>{flushClock();if(m.period<periodCount()&&m.periodElapsed>=periodLength()-0.5){m.period++;m.periodElapsed=0;m.running=false;m.lastTick=null;renderLive()}};
document.addEventListener('visibilitychange',()=>{if(m?.running){flushClock();renderLive()}});
function addEvent(e){m.events.push({...e,time:m.totalElapsed,period:m.period});renderLive()}
function goalModal(forUs){if(forUs){const fielders=[...m.active.filter(id=>id!==goalkeeperId()),goalkeeperId()];const buttons=fielders.map(id=>`<button class="player" data-scorer="${id}">${esc(pname(id))}</button>`).join('');showModal('SANTOS GOAL',`<p class="tiny">Tap the scorer, or choose own goal.</p><div class="players"><button class="player" data-scorer="OWN">OWN GOAL</button>${buttons}</div><div id="assist-step" class="hidden" style="margin-top:18px"><div class="title">WHO PROVIDED THE ASSIST?</div><p class="tiny">Tap a player or None.</p><div class="players">${fielders.map(id=>`<button class="player" data-assist="${id}">${esc(pname(id))}</button>`).join('')}<button class="player" data-assist="NONE">NONE</button></div></div>`);$('modal-body').querySelectorAll('[data-scorer]').forEach(b=>b.onclick=()=>{modalAction={scorer:b.dataset.scorer,ownGoal:b.dataset.scorer==='OWN'};$('assist-step').classList.remove('hidden');$('modal-body').querySelectorAll('[data-scorer]').forEach(x=>x.disabled=true)});$('modal-body').querySelectorAll('[data-assist]').forEach(b=>b.onclick=()=>{if(!modalAction)return;let assister=b.dataset.assist==='NONE'?null:b.dataset.assist;m.score++;addEvent({type:'for',scorer:modalAction.ownGoal?null:modalAction.scorer,assister,ownGoal:modalAction.ownGoal,label:modalAction.ownGoal?'SANTOS GOAL – OPPOSITION OWN GOAL':'SANTOS GOAL – '+pname(modalAction.scorer),detail:assister?'Assist: '+pname(assister):'No assist'});modalAction=null;closeModal()})}else{showModal('OPPOSITION GOAL',`<p class="tiny">Record an opposition goal, or a Santos own goal conceded.</p><label class="tiny">OPPOSITION SCORER (OPTIONAL)</label><input id="opp-scorer" class="field" placeholder="Opponent player name"><button id="opp-goal-confirm" class="btn red full">CONFIRM OPPOSITION GOAL</button><button id="santos-og-confirm" class="btn full" style="margin-top:8px">SANTOS OWN GOAL CONCEDED</button>`);$('opp-goal-confirm').onclick=()=>{let scorer=$('opp-scorer').value.trim();m.against++;addEvent({type:'against',label:'OPPOSITION GOAL'+(scorer?' – '+scorer:''),detail:'Opponent scorer recorded'});closeModal()};$('santos-og-confirm').onclick=()=>{m.against++;addEvent({type:'against',label:'OPPOSITION GOAL – SANTOS OWN GOAL',detail:'Own goal conceded'});closeModal()}}}
$('goal-for').onclick=()=>goalModal(true);$('goal-against').onclick=()=>goalModal(false);
$('subs').onclick=()=>{
  let count=2,offs=[],ons=[];
  const draw=()=>{
    const activeOutfield=m.active.filter(id=>id!==goalkeeperId());
    const bench=data.roster.filter(p=>!p.gk&&!m.active.includes(p.id));
    const valid=offs.length===count&&ons.length===count;
    showModal('SUBSTITUTIONS',`
      <p class="tiny">Choose a single or double change. Select the player(s) coming OFF, then the same number coming ON.</p>
      <div class="twocol" style="margin:10px 0 16px">
        <button class="btn ${count===1?'primary':''}" id="sub-single">SINGLE SUB</button>
        <button class="btn ${count===2?'primary':''}" id="sub-double" ${activeOutfield.length<2||bench.length<2?'disabled':''}>DOUBLE SUB</button>
      </div>
      <b>COMING OFF (${offs.length}/${count})</b>
      <div class="players" style="margin:8px 0 15px">${activeOutfield.map(id=>`<button class="player ${offs.includes(id)?'sel':''}" data-off="${id}">${esc(pname(id))}</button>`).join('')}</div>
      <b>COMING ON (${ons.length}/${count})</b>
      <div class="players" style="margin:8px 0 15px">${bench.map(p=>`<button class="player ${ons.includes(p.id)?'sel':''}" data-on="${p.id}">${esc(p.name)}</button>`).join('')||'<span class="tiny">No available substitutes.</span>'}</div>
      <button id="confirm-sub" class="btn primary full" ${!valid?'disabled':''}>CONFIRM ${count===2?'DOUBLE':'SINGLE'} SUBSTITUTION</button>`);
    $('sub-single').onclick=()=>{count=1;offs=[];ons=[];draw()};
    $('sub-double').onclick=()=>{count=2;offs=[];ons=[];draw()};
    $('modal-body').querySelectorAll('[data-off]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.off;
      offs=offs.includes(id)?offs.filter(x=>x!==id):offs.length<count?[...offs,id]:offs;
      draw();
    });
    $('modal-body').querySelectorAll('[data-on]').forEach(b=>b.onclick=()=>{
      const id=b.dataset.on;
      ons=ons.includes(id)?ons.filter(x=>x!==id):ons.length<count?[...ons,id]:ons;
      draw();
    });
    $('confirm-sub').onclick=()=>{
      if(offs.length!==count||ons.length!==count||new Set(offs).size!==count||new Set(ons).size!==count)return;
      const before=[...m.active];
      const after=m.active.map(id=>{const i=offs.indexOf(id);return i<0?id:ons[i]});
      if(after.length!==5||new Set(after).size!==5)return alert('Invalid substitution selection. Please try again.');
      m.active=after;
      const pairs=offs.map((id,i)=>`${pname(id)} OFF, ${pname(ons[i])} ON`);
      addEvent({type:'sub',count,label:`${count===2?'DOUBLE':'SINGLE'} SUBSTITUTION: ${pairs.join(' • ')}`,detail:pairs.join(' | '),before,after:[...after],changes:offs.map((id,i)=>({off:id,on:ons[i]}))});
      closeModal();
    };
  };
  draw();
};
$('undo').onclick=()=>{if(!m.events.length)return;let e=m.events.pop();if(e.type==='for')m.score=Math.max(0,m.score-1);if(e.type==='against')m.against=Math.max(0,m.against-1);if(e.type==='sub')m.active=e.before;renderLive()};
$('complete').onclick=async()=>{if(!m||m.status==='completed')return;try{
  m.potm=$('potm').value||data.roster[0]?.id||null;m.status='completed';m.running=false;clearInterval(interval);interval=null;
  data.history.unshift(JSON.parse(JSON.stringify(m)));
  $('live').classList.add('hidden');$('postmatch').classList.remove('hidden');
  $('final-score').textContent=m.score+' – '+m.against;$('final-opponent').textContent='vs '+m.opponent+' • '+m.date;$('final-potm').textContent=pname(m.potm);
  try{await drawPoster();storeHistoryGraphic(0)}catch(err){console.error('Poster render failed',err);drawPosterFallback();storeHistoryGraphic(0)}
  save();renderHistory();
}catch(err){console.error('Complete match failed',err);save();alert('The match was saved if possible, but the summary screen failed. Your match is still in History. Please reload the app.')}};
function drawPoster(){
  // Derive contributors from every recorded Santos goal event, including assist-only players.
  // The match-history screenshot confirms Arthur is stored as George's assister; the old
  // five-row canvas limit was hiding him from the final graphic.
  const goals=m.events.filter(e=>e.type==='for'),stats=new Map();
  goals.forEach(e=>{
    if(e.scorer){const k=String(e.scorer);if(!stats.has(k))stats.set(k,{name:pname(k),goals:0,assists:0});stats.get(k).goals++}
    if(e.assister){const k=String(e.assister);if(!stats.has(k))stats.set(k,{name:pname(k),goals:0,assists:0});stats.get(k).assists++}
  });
  const entries=[...stats.values()].sort((a,b)=>b.goals-a.goals||b.assists-a.assists||a.name.localeCompare(b.name));
  const ownGoals=goals.filter(e=>e.ownGoal).length;
  // Unified result -> POTM -> contributions layout. Contribution panel grows
  // with the full scorer/assister list and own-goal summary.
  const W=1080,potmY=735,potmH=160,contribY=potmY+potmH+30,rowGap=65,rowCount=Math.max(entries.length,1);
  const contribH=Math.max(250,145+rowCount*rowGap+(ownGoals?42:0));
  const H=contribY+contribH+66;
  const c=$('poster'),x=c.getContext('2d');
  c.width=W;c.height=H;
  const rr=(ctx,x0,y0,w,h,r,fill,stroke)=>{
    ctx.beginPath();ctx.moveTo(x0+r,y0);ctx.arcTo(x0+w,y0,x0+w,y0+h,r);
    ctx.arcTo(x0+w,y0+h,x0,y0+h,r);ctx.arcTo(x0,y0+h,x0,y0,r);
    ctx.arcTo(x0,y0,x0+w,y0,r);ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}
  };
  const line=(x1,y1,x2,y2,color,width=3)=>{x.strokeStyle=color;x.lineWidth=width;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke()};
  const fit=(text,max,font)=>{x.font=font;let t=String(text||'');while(t.length>3&&x.measureText(t).width>max)t=t.slice(0,-1);return t.length<String(text||'').length?t.slice(0,-1)+'…':t};
  // Premium night-match canvas with a subtle technical grid and diagonal motion graphics.
  const bg=x.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#111116');bg.addColorStop(.52,'#08080c');bg.addColorStop(1,'#17171d');
  x.fillStyle=bg;x.fillRect(0,0,W,H);
  x.save();x.globalAlpha=.12;
  for(let i=-900;i<1500;i+=150){x.fillStyle=i%300?'#e43d48':'#ff737b';x.beginPath();x.moveTo(i,0);x.lineTo(i+75,0);x.lineTo(i+850,H);x.lineTo(i+775,H);x.closePath();x.fill()}
  x.restore();
  // Extend the pitch artwork to match the dynamically sized contribution section.
  x.save();x.globalAlpha=.16;x.strokeStyle='#b9d0c4';x.lineWidth=4;
  const pitchBottom=H-45,pitchMid=Math.round((345+pitchBottom)/2);
  x.strokeRect(38,345,W-76,pitchBottom-345);line(38,pitchMid,W-38,pitchMid,'#b9d0c4',4);
  x.beginPath();x.arc(540,pitchMid,150,0,Math.PI*2);x.stroke();
  x.strokeRect(255,345,570,205);x.strokeRect(355,345,370,100);
  x.strokeRect(255,pitchBottom-205,570,205);x.strokeRect(355,pitchBottom-100,370,100);
  x.restore();
  // Header identity plate.
  rr(x,38,34,W-76,270,26,'rgba(13,16,23,.96)','#5b6473');
  x.fillStyle='#e43d48';x.fillRect(38,34,12,270);
  x.textAlign='left';x.fillStyle='#e43d48';x.font='900 30px Arial';x.fillText('MICKLEOVER FC  /  JUNIORS',315,92);
  x.fillStyle='#fff';x.font='1000 94px Arial';x.fillText('SANTOS',315,190);
  x.fillStyle='#ff737b';x.font='900 25px Arial';x.fillText('MATCHDAY  •  FULL TIME',318,242);
  x.textAlign='right';x.fillStyle='#aeb5c1';x.font='700 24px Arial';x.fillText((m.date||'')+(m.kickoff?'  /  KO '+m.kickoff:''),1000,278);
  // Result panel: oversized EA-style score treatment.
  rr(x,72,350,936,365,28,'rgba(9,12,18,.96)','#84313a');
  x.fillStyle='#e43d48';x.fillRect(72,350,936,9);
  x.textAlign='center';x.fillStyle='#fff';
  const santosLabel='SANTOS';
  x.font='900 44px Arial';x.fillText(santosLabel,300,455,390);
  x.fillStyle='#b9b9c2';
  const opponentLabel=fit('VS  '+String(m.opponent||'OPPOSITION').toUpperCase(),390,'800 26px Arial');
  x.font='800 26px Arial';x.fillText(opponentLabel,780,455,390);
  x.fillStyle='#e43d48';x.font='1000 190px Arial';x.fillText(String(m.score)+'  -  '+String(m.against),540,635);
  rr(x,300,665,480,30,15,'#222a36',null);
  rr(x,300,665,Math.max(24,480*(Number(m.score)>=Number(m.against)?0.72:0.28)),30,15,'#ff737b',null);
  // Prominent Player of the Match card sits immediately below the score.
  rr(x,72,potmY,936,potmH,25,'#e43d48',null);
  x.fillStyle='#101014';x.textAlign='left';x.font='900 25px Arial';x.fillText('🏆  PLAYER OF THE MATCH',112,potmY+55);
  x.fillStyle='#101014';x.font='1000 62px Arial';x.fillText(fit(String(pname(m.potm)||'').toUpperCase(),820,'1000 62px Arial'),112,potmY+128);
  // Dynamic contributions panel: every scorer and assister is rendered; no fixed five-player cap.
  rr(x,72,contribY,936,contribH,26,'rgba(12,15,22,.95)','#46505e');
  x.textAlign='left';x.fillStyle='#ff737b';x.font='900 28px Arial';x.fillText('PLAYER CONTRIBUTIONS',112,contribY+60);
  x.fillStyle='#8792a2';x.font='700 19px Arial';x.textAlign='right';x.fillText('GOALS  /  ASSISTS',968,contribY+60);
  if(!entries.length&&!ownGoals){x.textAlign='left';x.fillStyle='#fff';x.font='700 31px Arial';x.fillText('No Santos goals recorded',112,contribY+155)}
  entries.forEach((v,i)=>{
    const y=contribY+120+i*rowGap;
    rr(x,105,y-40,870,54,10,'rgba(255,255,255,.055)','rgba(255,255,255,.12)');
    x.fillStyle='#e43d48';x.font='900 22px Arial';x.textAlign='center';x.fillText(String(i+1).padStart(2,'0'),137,y-5);
    x.textAlign='left';x.fillStyle='#fff';x.font='900 29px Arial';x.fillText(fit(v.name,410,'900 29px Arial'),175,y-5);
    let gx=640;
    if(v.goals){rr(x,gx,y-29,145,34,8,'#e43d48',null);x.fillStyle='#111116';x.font='900 20px Arial';x.textAlign='center';x.fillText('⚽  '+v.goals+' GOAL'+(v.goals===1?'':'S'),gx+72,y-6);gx+=158}
    if(v.assists){rr(x,gx,y-29,165,34,8,'#54232a',null);x.fillStyle='#ff9299';x.font='900 19px Arial';x.textAlign='center';x.fillText('✦  '+v.assists+' ASSIST'+(v.assists===1?'':'S'),gx+82,y-6)}
  });
  if(ownGoals){x.textAlign='left';x.fillStyle='#ff8d94';x.font='800 23px Arial';x.fillText('OPPOSITION OWN GOALS  /  '+ownGoals,112,contribY+contribH-24)}
  // Club badge is composited into the graphic after the layout is complete.
  return new Promise(resolve=>{
    const badge=new Image();
    badge.onload=()=>{
      x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=18;
      x.beginPath();x.arc(170,170,112,0,Math.PI*2);x.clip();x.drawImage(badge,58,58,224,224);x.restore();
      x.save();x.strokeStyle='#e43d48';x.lineWidth=7;x.beginPath();x.arc(170,170,114,0,Math.PI*2);x.stroke();x.restore();
      resolve();
    };
    badge.onerror=resolve;
    badge.src='santos-badge.jpg';
    if(badge.complete&&badge.naturalWidth)badge.onload();
  });
}
function storeHistoryGraphic(index){
  const fixture=data.history[index];if(!fixture)return false;
  try{fixture.graphicData=$('poster').toDataURL('image/jpeg',0.82);fixture.graphicUpdatedAt=new Date().toISOString();return true}
  catch(err){console.warn('Could not store match graphic',err);return false}
}
function drawPosterFallback(){return drawPoster()}
$('save').onclick=()=>{let a=document.createElement('a');a.download='Santos-'+m.opponent.replace(/[^a-z0-9]+/gi,'-')+'-matchday.png';a.href=$('poster').toDataURL('image/png');a.click()};
$('share').onclick=()=>{$('poster').toBlob(async blob=>{let f=new File([blob],'Santos-matchday.png',{type:'image/png'});if(navigator.share&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],title:'Mickleover FC Santos'})}catch(e){}}else $('save').click()})};
$('back-history').onclick=()=>{document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view==='history'));['match','squad','history'].forEach(v=>$(v+'-view').classList.toggle('hidden',v!=='history'));renderHistory();window.scrollTo(0,0)};
$('new-match').onclick=()=>{m=null;starters=data.roster.filter(p=>!p.gk).slice(0,4).map(p=>p.id);$('postmatch').classList.add('hidden');$('setup').classList.remove('hidden');$('live').classList.add('hidden');document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view==='match'));['match','squad','history'].forEach(v=>$(v+'-view').classList.toggle('hidden',v!=='match'));renderStarting();window.scrollTo(0,0)};
$('add-player').onclick=()=>{let n=$('new-name').value.trim();if(!n)return;if(data.roster.some(p=>p.name.toLowerCase()===n.toLowerCase()))return alert('Player already exists.');data.roster.push({id:'p'+Date.now(),name:n,gk:false});$('new-name').value='';save();renderRoster();renderStarting()};
function renderRoster(){$('roster').innerHTML=data.roster.map(p=>`<div class="row event"><span>${p.gk?'🧤 ':''}${esc(p.name)} <span class="tiny">${p.gk?'GOALKEEPER':'OUTFIELDER'}</span></span>${p.gk?'':`<button class="tiny danger" data-remove="${p.id}">REMOVE</button>`}</div>`).join('');$('roster').querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(m?.status==='live'&&m.active.includes(b.dataset.remove))return alert('This player is on the pitch.');if(!confirm('Remove this player?'))return;data.roster=data.roster.filter(p=>p.id!==b.dataset.remove);starters=starters.filter(id=>id!==b.dataset.remove);save();renderRoster();renderStarting()})}
function renderHistory(){
  $('history').innerHTML=data.history.length?data.history.map((h,i)=>`
    <div class="event">
      <div class="row"><b>vs ${esc(h.opponent)}</b><b>${h.score} – ${h.against}</b></div>
      <div class="muted">${esc(h.date)} • POTM: ${esc(historyName(h,h.potm))} • ${h.format===2?'2 × 20':'4 × 10'}</div>
      <div class="muted">${(h.events||[]).filter(e=>e.type==='for').map(e=>esc(e.label)+(e.assister?' ('+esc(historyName(h,e.assister))+' assist)':'')).join(' · ')}</div>
      ${h.graphicData?`<div style="margin-top:12px"><img src="${h.graphicData}" alt="Saved Santos match graphic" style="display:block;width:100%;max-height:190px;object-fit:contain;object-position:top;border:1px solid var(--line);border-radius:10px;background:#08080c"></div><div class="muted" style="margin-top:5px">GRAPHIC SAVED IN MATCH HISTORY${h.graphicUpdatedAt?' • UPDATED '+esc(new Date(h.graphicUpdatedAt).toLocaleDateString('en-GB')):''}</div>`:'<div class="muted" style="margin-top:8px">No graphic saved yet – rebuild it from this match data.</div>'}
      <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="tiny primary" data-rebuild-history="${i}" style="border:1px solid var(--line);border-radius:9px;padding:8px 12px;min-height:38px;font-weight:900">REBUILD GRAPHIC</button>
        <button class="tiny danger" data-delete-history="${i}" style="border:1px solid var(--line);background:transparent;border-radius:9px;padding:8px 12px;min-height:38px;font-weight:900">DELETE MATCH</button>
      </div>
    </div>`).join(''):'No completed matches yet.';
  $('history').querySelectorAll('[data-rebuild-history]').forEach(button=>button.onclick=async()=>{
    const index=Number(button.dataset.rebuildHistory),fixture=data.history[index];if(!fixture)return;
    m=JSON.parse(JSON.stringify(fixture));
    if(!m.playerNames)m.playerNames=Object.fromEntries(data.roster.map(p=>[String(p.id),p.name]));
    $('setup').classList.add('hidden');$('live').classList.add('hidden');$('postmatch').classList.remove('hidden');
    $('final-score').textContent=m.score+' – '+m.against;$('final-opponent').textContent='vs '+m.opponent+' • '+m.date;$('final-potm').textContent=pname(m.potm);
    document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x.dataset.view==='match'));
    ['match','squad','history'].forEach(v=>$(v+'-view').classList.toggle('hidden',v!=='match'));
    window.scrollTo(0,0);
    try{await drawPoster();storeHistoryGraphic(index);save();renderHistory()}
    catch(err){console.error('Historical graphic rebuild failed',err);alert('Could not rebuild this graphic. The original match data remains in History.')}
  });
  $('history').querySelectorAll('[data-delete-history]').forEach(button=>button.onclick=()=>{
    const index=Number(button.dataset.deleteHistory),fixture=data.history[index];if(!fixture)return;
    if(!confirm(`Delete the ${fixture.opponent} match (${fixture.score}–${fixture.against}) from history? This cannot be undone.`))return;
    data.history.splice(index,1);save();renderHistory();
  });
}
$('export').onclick=()=>{let rows=[['Date','Opponent','Santos','Opponent score','POTM','Player','Minutes','Goals','Assists']];data.history.forEach(h=>data.roster.forEach(p=>rows.push([h.date,h.opponent,h.score,h.against,pname(h.potm),p.name,Math.round((h.seconds[p.id]||0)/60),h.events.filter(e=>e.type==='for'&&e.scorer===p.id).length,h.events.filter(e=>e.type==='for'&&e.assister===p.id).length])));let csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='Santos-match-history.csv';a.click();URL.revokeObjectURL(a.href)};
function initNavigation(){
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('[data-view]').forEach(x=>x.classList.toggle('active',x===b));
    ['match','squad','history'].forEach(v=>$(v+'-view').classList.toggle('hidden',v!==b.dataset.view));
    if(b.dataset.view==='squad')renderRoster();
    if(b.dataset.view==='history')renderHistory();
    window.scrollTo(0,0);
  });
}
function initApp(){
  initNavigation();
  renderStarting();
  renderRoster();
  renderHistory();
  const date=$('match-date');
  if(date&&!date.value){const now=new Date();date.value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');}
  if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Offline cache unavailable',err)));
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initApp,{once:true});else initApp();
})();