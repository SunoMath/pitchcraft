'use strict';
const $=s=>document.querySelector(s),main=$('main'),nav=$('nav'),modal=$('dialog');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic={
 Home:'M3 10L12 3l9 7v10H15v-7H9v7H3Z',Challenges:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 Practice:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4M9 22h6',
 Progress:'M4 20V10M10 20V4M16 20v-7M22 20V7',Coach:'M10 4Q11 12 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2v6m-3-3h6',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 fire:'M13 2C16 10 6 9 7 5C1 13 4 22 12 22C20 22 23 11 13 2ZM13 13Q18 20 12 22Q7 20 13 13Z',next:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',arrow:'M4 12h16m-7-7 7 7-7 7',go:'M5 19 19 5M6 5h13v13',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 play:'M6 4l13 8-13 8Z',close:'M6 6l12 12M18 6 6 18',shuffle:'M3 5h3c5 0 7 14 12 14h3m-3-3 3 3-3 3M3 19h3q2 0 4-4m4-6q2-4 4-4h3m-3 3 3-3-3-3',
 case:'M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0M12 12v3',
 dots:'M8 12l8-6M8 12l8 6M8 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 edit:'M4 16 17 3l4 4-13 13-5 1Z M14 6l4 4',chat:'M4 4h16v13H9l-5 4ZM8 9h8M8 13h4',mute:'M3 3l18 18M9 5q3-6 6 0v6M6 11q0 8 9 6M12 18v4',swap:'M4 7h16l-4-4M20 17H4l4 4',
 history:'M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v6l4 2',bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10',coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 9l2-2v10',cards:'M4 8h16M4 16h16M10 4 7 20M17 4l-3 16'
};
const icon=(n,c='')=>`<svg class="${c}" aria-hidden="true" viewBox="0 0 24 24" fill="${n==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${ic[n]}"/></svg>`;
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const btn=(a,label,cls='',extras='')=>`<button class="${cls}" data-act="${a}" ${extras}>${label}</button>`;
const primary=(a,l)=>btn(a,l,'primary wide');
const store=(k,v)=>{try{localStorage.setItem('pc-'+k,JSON.stringify(v));return true}catch{return false}};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('pc-'+k))??d}catch{return d}};
const modes=['Home','Challenges','Practice','Progress','Coach'];
const tones=['lav','lime','blue','orange'];
const styles=['Mentor','Executive','Brutal reviewer'];
let prefs={prep:15,length:90,frame:'Freestyle',style:1,goal:5,keep:true,url:'',...read('prefs',{})};
let records=read('records',[]),page=0,job,active,playURL,chartKey='score',filter='all',toastTimer,db,voice=new Map(),busy=false;
const say=t=>{const n=$('#toast');clearTimeout(toastTimer);n.textContent=t;n.hidden=false;toastTimer=setTimeout(()=>n.hidden=true,4000)};
function sheet(title,body){
 $('#sheet').innerHTML=`<div class="spread"><h2>${esc(title)}</h2>${btn('close',icon('close'),'round','aria-label="Close"')}</div>${body}`;modal.showModal();
}
const dayKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('/');
const when=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const clock=s=>[Math.floor(s/60),Math.floor(s%60)].map(x=>String(x).padStart(2,'0')).join(':');
function streak(){
 let set=new Set(records.map(r=>dayKey(new Date(r.id)))),d=new Date(),n=0;
 if(!set.has(dayKey(d)))d.setDate(d.getDate()-1);
 while(set.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}
 return n;
}
function shell(html,tab=page){
 if(playURL){URL.revokeObjectURL(playURL);playURL=null}
 page=tab;
 $('header').innerHTML=btn('tab0','<img alt="" src="icon192.png">PitchCraft','brand')+`<div class="row"><span class="streak">${icon('fire')}${streak()} day streak</span>${btn('settings',icon('settings'),'round','aria-label="Settings"')}</div>`;
 nav.innerHTML=modes.map((n,i)=>btn('tab'+i,(i===2?'<span>'+icon(n)+'</span>':icon(n))+n,i===2?'record':'',page===i?'aria-current="page"':'')).join('');
 nav.hidden=false;main.innerHTML='<div class="enter">'+html+'</div>';window.scrollTo(0,0)
}
function daily(){
 let d=new Date(),i=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
 const pool=[...pitches,...questions,...board.slice(0,6),...numbered.slice(-20)];
 return {title:'Daily challenge',i:11,q:pool[(i*13)%pool.length]};
}
function week(){
 let now=new Date(),m=new Date(now);m.setDate(m.getDate()-(m.getDay()+6)%7);
 const totals=Array.from({length:7},(_,i)=>{let d=new Date(m);d.setDate(d.getDate()+i);return records.filter(r=>dayKey(new Date(r.id))===dayKey(d)).reduce((s,r)=>s+r.seconds,0)});
 const sum=totals.reduce((a,b)=>a+b,0),max=Math.max(...totals,60*prefs.goal),today=(now.getDay()+6)%7;
 return `<section class="card week"><div class="spread"><h3>This week</h3>${icon('Progress')}</div><div><strong>${+(sum/60).toFixed(1)}</strong><small> / ${prefs.goal*7} min</small><span class="sub">${totals.filter(n=>n>=prefs.goal*60).length} of 7 daily goals reached</span></div><div class="days">${totals.map((v,i)=>`<span class="${today===i?'today':''}" aria-label="${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]} ${clock(v)}"><i><b style="height:${100*v/max}%"></b></i>${'MTWTFSS'[i]}</span>`).join('')}</div></section>`
}
function art(i,full=true){
 return i<4&&full?`<span class="art" style="background-position:${i*100/3}% 0"></span>`:`<span class="badge" style="--t:var(--${tones[i%4]})">${icon(games[i]?.[2]||'Coach')}</span>`
}
function tiles(n=games.length){
 return '<div class="tiles">'+many(n,i=>btn('game'+i,art(i)+icon('go','caret')+'<b>'+games[i][0]+'</b><small>'+games[i][1]+'</small>','tile',`style="--t:var(--${tones[i%4]})"`))+'</div>';
}
function recent(arr){
 return arr.length?'<div class="list">'+arr.map(r=>btn('report'+r.id,art(r.i,false)+`<div><b>${esc(r.q.slice(0,85))}${r.q.length>85?'…':''}</b><small>${esc(r.title)} · ${clock(r.seconds)} · ${when(r.id)}</small></div><strong>${analyse(r).score??''}</strong>`+icon('next'),'item')).join('')+'</div>':`<div class="empty"><span class="badge">${icon('history')}</span><div><b>No sessions yet</b><p>Complete a round to see your recording and feedback here.</p></div></div>`
}
const section=(l,action='',label='')=>`<div class="spread section"><h2>${l}</h2>${action?btn(action,label+icon('next'),'link'):''}</div>`;
const title=(l,p)=>`<div class="heading"><h1>${l}</h1><p>${p}</p></div>`;
function home(){
 const d=daily();
 shell(`<div class="top"><section class="hero"><div class="eyebrow">${icon('bolt')}Daily challenge</div><h1 class="${d.q.length>55?'long':''}">${esc(d.q)}</h1><div class="row">${icon('clock')}15s prep <i></i> 60s speaking</div>${btn('daily',icon('play')+'Start challenge','primary')}</section>${week()}</div>${section('Quick practice','tab1','View all')}${tiles(4)}${section('Recent sessions',records.length?'tab3':'','History')}${recent(records.slice(0,3))}`,0)
}
function library(){shell(title('Challenges','Choose a game, then set your thinking and speaking time.')+tiles(),1)}
function numbers(){
 shell(`<div class="content">${title('Pick a number','Choose a tile to reveal your topic. Green numbers show completed rounds.')}<div class="numbers">${many(100,i=>btn('pick'+(i+1),i+1,records.some(r=>r.num===i+1)?'done':''))}</div></div>`,2)
}
const options=(l,id,a,val,lab=x=>x)=>`<label>${l}<select id="${id}">${a.map(x=>`<option value="${esc(x)}" ${x==val?'selected':''}>${esc(lab(x))}</option>`).join('')}</select></label>`;
function setup(g,again=false){
 job={...g,prep:g.prep??(g.i===11?15:prefs.prep),length:g.length??([6,11].includes(g.i)?60:g.i===3?150:prefs.length),frame:g.frame||prefs.frame};
 const i=g.i,custom=i===10;
 shell(`<div class="content stack"><div class="spread">${btn('tab1',icon('back')+'Challenges','ghost')}${!custom&&i!==11?btn(i===2?'numbers':'game'+i,icon('shuffle')+(i===1?'Flip again':i===2?'Pick again':'Shuffle'),'link'):''}</div>
 <div class="card prompt"><div class="spread"><div class="eyebrow">${esc(g.title)} ${g.side?' · '+g.side:g.num?' · #'+g.num:''}</div><div class="flip">${art(i)}</div></div>
 ${custom?`<textarea rows="4" id="custom" maxlength="500" placeholder="What do you want to practise?" aria-label="Your prompt">${esc(g.q)}</textarea>`:'<h2>'+esc(g.rounds?.[0]||g.q)+'</h2>'}
 ${[3,7,8].includes(i)?'<p>'+games[i][1]+'</p>':''}</div>
 <div class="card stack"><div class="split">${options('Think time','prep',[0,5,10,15,30,60],job.prep,x=>x?x+' sec':'None') }${options('Speaking time','len',i===3?[150]:i===6?[60]:[30,45,60,90,120,180,300],job.length,x=>i===3?'5 × 30 sec':clock(x))}</div>
 ${options('Speaking framework','frame',Object.keys(frames),job.frame)}<p id="frameTip">${frames[job.frame]}</p></div>
 ${primary('begin',icon('Practice')+(again?'Record again':'Start practice'))}
 <div class="center wrap">${btn('silent','Timer only','ghost')}${btn('written','Use a transcript','ghost')}</div>
 <p class="sub">Recording starts after think time. Audio stays on this device unless you request AI feedback. Keep this screen open.</p></div>`,2)
 $('#frame').onchange=()=>$('#frameTip').textContent=frames[$('#frame').value]
}
function readSetup(){
 if(job.i===10){job.q=$('#custom').value.trim();if(!job.q){$('#custom').focus();say('Enter a topic first.');return false}}
 job.length=+$('#len').value;job.prep=+$('#prep').value;job.frame=$('#frame').value;
 return true;
}
function useTranscript(){
 if(!readSetup())return;
 sheet('Practise with text',`<div class="stack"><p>Paste your own spoken words and the actual duration to check pace, filler words and phrasing.</p><textarea rows="6" aria-label="Transcript" id="speech" maxlength="12000"></textarea><label>Duration in seconds<input id="seconds" type="number" min="1" max="3600" value="${job.length}"></label><p id="error"></p>${primary('submitText','Review delivery')}</div>`)
}
function database(){
 if(!db)db=new Promise((res,rej)=>{
  const r=indexedDB.open('pitchcraft-takes',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
 });
 return db
}
async function audioData(op,id,blob){
 const d=await database();
 return new Promise((res,rej)=>{
  const tr=d.transaction('audio',op==='get'?'readonly':'readwrite'),os=tr.objectStore('audio');
  const r=op==='put'?os.put(blob,id):os[op](id);
  tr.oncomplete=()=>res(r.result);tr.onabort=tr.onerror=()=>rej(tr.error)
 })
}
let round;
async function start(mic){
 if(round||!readSetup())return;
 const s=round={mic,parts:[],g:{...job},phase:'request',pauses:0,heard:0,quiet:0};
 if(mic){
  $('[data-act=begin]').textContent='Opening microphone…';
  $('#len').closest('.content').querySelectorAll('button').forEach(b=>b.disabled=true);
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error();
   try{s.ctx=new (window.AudioContext||window.webkitAudioContext)();s.ctx.resume().catch(()=>{})}catch{}
   const stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(round!==s||document.hidden){stream.getTracks().forEach(t=>t.stop());if(round!==s)return;throw Error()}
   s.stream=stream;
   const mimeType=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus'].find(m=>MediaRecorder.isTypeSupported(m));
   const recorder=s.rec=new MediaRecorder(stream,mimeType?{mimeType}:undefined);
   recorder.ondataavailable=e=>{if(e.data.size)s.parts.push(e.data)};
   recorder.onerror=()=>{if(round===s)end(true)};
   stream.getAudioTracks()[0].onended=()=>{if(round===s)end(true)};
   try{s.src=s.ctx.createMediaStreamSource(stream);s.an=s.ctx.createAnalyser();s.an.fftSize=2048;s.arr=new Float32Array(s.an.fftSize);s.src.connect(s.an)}catch{s.an=null}
  }catch{
   cleanup(s);round=null;setup(s.g);sheet('Microphone unavailable','<p>Allow microphone access for PitchCraft in your browser settings, then try again. You can also rehearse with the timer or paste a transcript.</p><div class="gap">'+primary('close','Back to practice')+'</div>');return;
  }
 }
 nav.hidden=true;$('header').innerHTML=`<div class="brand"><img src="icon192.png" alt="">PitchCraft</div>${btn('abort','Cancel','ghost')}`;
 main.innerHTML=`<div class="live"><div class="eyebrow" id="phase" aria-live="polite"></div><h2 id="topic"></h2><div class="ring"><strong id="time"></strong></div><p>${s.g.i===7?'Avoid just, very and really. ':''}${frames[s.g.frame]}</p><div class="meter" aria-hidden="true">${many(34,()=>'<i></i>')}</div><div id="actions"></div></div>`;
 s.phase='prep';s.start=performance.now();s.levels=Array(34).fill(0);
 if(navigator.wakeLock)navigator.wakeLock.request('screen').then(w=>{if(round===s)s.lock=w;else w.release()}).catch(()=>{});
 s.timer=setInterval(run,65);run();
}
function cleanup(s){
 clearInterval(s.timer);s.stream?.getTracks().forEach(t=>t.stop());s.ctx?.close().catch(()=>{});s.lock?.release().catch(()=>{})
}
function speak(){
 const s=round;if(!s||s.phase!=='prep')return;
 try{s.rec?.start()}catch{end(true);return}
 s.phase='talk';s.start=performance.now();s.last=s.start;run()
}
function run(){
 const s=round;if(!s)return;
 const g=s.g,now=performance.now(),t=(now-s.start)/1000,prep=s.phase==='prep',duration=prep?g.prep:g.length,left=duration-t;
 if(left<=0){if(prep)speak();else end();return}
 const k=prep?0:Math.floor(t/duration*(g.rounds?.length||1)),label=prep?'Get ready':(s.mic?'● Recording':'Speak now')+(g.rounds?' · '+(k+1)+' of '+g.rounds.length:'');
 if($('#phase').textContent!==label){
  $('#phase').textContent=label;$('#topic').textContent=g.rounds?.[k]||g.q;
  $('#actions').innerHTML=prep?btn('skip','Start now','primary'):btn('finish',s.mic?'Finish recording':'Finish round','primary');
 }
 const live=$('.live');
 live.style.setProperty('--timer',prep?'var(--lav)':left<=5?'#ff7e80':left<duration*.25?'var(--orange)':'var(--lime)');
 live.style.setProperty('--p',left/duration*100+'%');$('#time').textContent=clock(Math.ceil(left));
 if(!prep&&s.an&&s.ctx.state==='running'){
  s.an.getFloatTimeDomainData(s.arr);let e=0;for(const v of s.arr)e+=v*v;
  const rms=Math.sqrt(e/s.arr.length),dt=Math.min(.22,(now-s.last)/1000);s.last=now;s.sampled=true;
  if(rms>.015){if(s.quiet>=1.5)s.pauses++;s.heard+=dt;s.quiet=0}else if(s.heard>.15)s.quiet+=dt;
  s.levels.shift();s.levels.push(rms);[...$('.meter').children].forEach((bar,i)=>bar.style.height=4+Math.min(38,350*s.levels[i])+'px')
 }
}
function end(cancel=false){
 const s=round;if(!s)return;round=null;clearInterval(s.timer);
 const seconds=Math.max(1,Math.min(s.g.length,Math.round((performance.now()-s.start)/1000)));
 if(cancel||s.phase!=='talk'){
  if(s.rec?.state==='recording')s.rec.stop();
  cleanup(s);setup(s.g);say('Round cancelled. Nothing saved.');return;
 }
 const finish=()=>{
  const blob=s.parts.length?new Blob(s.parts,{type:s.rec.mimeType||s.parts[0].type}):null;
  cleanup(s);saveRound({seconds,kind:s.mic?'Recording':'Timer',pauses:s.sampled?s.pauses:null,quiet:s.sampled&&s.heard<.35},blob);
  if(s.mic&&!blob)say('No audio received. Your time was saved.')
 };
 if(s.rec?.state==='recording'){
  $('#actions').textContent='Saving…';s.rec.onstop=finish;s.rec.stop()
 }else finish()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&round){if(round.phase==='talk')end();else end(true)}});
function syncRecords(){
 const saved=read('records',[]);
 records=saved.map(r=>{
   const current=records.find(x=>x.id===r.id);
   return current?Object.assign(current,r):r
 });
}
window.addEventListener('storage',e=>{if(e.key==='pc-records'){
 syncRecords();if(!round&&!modal.open){if(page===0)home();else if(page===3&&!$('#playback')&&!$('#aiStatus'))progress()}
}});
function saveRecords(){if(!store('records',records))say('Storage full. Changes will only last for this visit.')}
async function saveRound(data,blob){
 syncRecords();const r={...job,id:Math.max(Date.now(),(records[0]?.id||0)+1),text:'',...data,audio:!!blob};
 records.unshift(r);saveRecords();
 if(blob){voice.set(r.id,blob);if(prefs.keep){try{await audioData('put',r.id,blob);if(!records.includes(r))return;r.saved=true;saveRecords();voice.delete(r.id)}catch{say('Audio is only available until you reload.')}}}
 report(r)
}
const getBlob=r=>voice.get(r.id)||audioData('get',r.id).catch(()=>null);
const stats=arr=>'<div class="metrics">'+arr.map(([l,v])=>`<div><b>${v}</b><small>${l}</small></div>`).join('')+'</div>';
function highlighted(t){
 const reg=new RegExp(filler.source+'|'+weak.source,'gi');let a=0,out='';
 for(const m of t.matchAll(reg)){const x=m[0];out+=esc(t.slice(a,m.index))+'<mark class="'+(x.match(weak)?'soft':'')+'">'+esc(x)+'</mark>';a=m.index+x.length}
 return out+esc(t.slice(a))
}
function tips(r,a){
 let t=[];
 if(r.quiet)t.push('Very little sound was detected. Check playback before scoring this take.');
 if(r.seconds<r.length*.7)t.push('You had '+(r.length-r.seconds)+' seconds left. Add a concrete example before you close.');
 if(r.pauses>1)t.push('Listen for the '+r.pauses+' longer gaps. Try a short pause between ideas and keep each sentence together.');
 if(a.count){
  if(a.wpm>160)t.push('Slow down for the key point. Try the same answer with one fewer example.');
  if(a.wpm<110)t.push('Try shorter sentences. Rehearse your opening aloud before starting the next take.');
  if(a.fills.length)t.push('Try replacing “'+a.fills[0]+'” with a quiet breath.');
  if(a.hedges.length)t.push('Listen for “'+a.hedges[0]+'”. Keep it if it adds meaning, otherwise try the sentence without it.');
  if(r.i===7)t.push(a.banned.length?'Forbidden words found: '+a.banned.join(', ')+'.':'No forbidden words in this transcript.');
  if(a.repeats.length)t.push('Consecutive repeats to check: '+[...new Set(a.repeats)].join(', ')+'.');
 }
 if(!t.length)t.push('Try a second take. State your answer in the first sentence and end with a specific action.');
 return t.map(x=>'<p>'+esc(x)+'</p>').join('')
}
function compare(r,a){
 const prior=records.find(x=>x.id<r.id&&x.q===r.q&&x.length===r.length&&analyse(x).score!=null);
 if(!prior||a.score==null)return '';
 const diff=a.score-analyse(prior).score;
 return `<p>Previous take ${analyse(prior).score}/100 · ${diff>0?'+':''}${diff} points ${btn('report'+prior.id,'Compare','link')}</p>`
}
function counts(xs){return [...new Set(xs)].map(x=>esc(x)+' × '+xs.filter(y=>x===y).length).join(' · ')||'None found'}
function aiResult(r){
 const a=r.ai;if(!a)return '';
 return `<div class="card stack"><div class="eyebrow">${icon('Coach')}${esc(r.coach)}</div>${[['What worked','strength'],['What to change','improve'],['Structure and relevance','structure'],['Language','language'],['30-second version','rewrite'],['Try next','followup']].map(([title,k])=>'<h3>'+title+'</h3><p>'+esc(a[k])+'</p>').join('')}${btn('follow','Practise follow-up')}</div>`
}
async function report(r){
 active=r;const a=analyse(r);
 shell(`<div class="content stack"><div class="spread">${btn('tab3',icon('back')+'History','ghost')}<small>${when(r.id)}</small></div>
 <div class="card stack"><div class="eyebrow">${esc(r.title)} · ${r.kind}</div><h2>${esc(r.q)}</h2><small>${esc(r.frame)} · ${clock(r.length)} target</small>
 ${r.audio?'<div id="playback"></div>':''}
 ${a.score!=null?`<div class="spread"><h3>Delivery score</h3><div><strong class="score">${a.score}</strong><small> / 100</small></div></div>${compare(r,a)}`:''}
 ${stats([['Duration',clock(r.seconds)],['Words/min',a.count?a.wpm:'···'],['Long pauses',r.pauses??'···'],['Words',a.count||'···'],['Possible fillers',a.count?a.fills.length:'···'],['Weak phrases',a.count?a.hedges.length:'···']])}
 <p>${a.score!=null?'':a.count?'Scoring needs at least 10 words and 10 seconds.':'Add a transcript to unlock word counts, speaking speed and a delivery score.'}</p>
 <details><summary>How scoring works</summary><p>30 points for using your time, 35 for pace (110 to 160 words per minute, losing half a point for each word outside that range) and 35 for fluency (lose 4 per possible filler per minute). This practice rubric measures timing and transcript patterns. Accuracy depends on the transcript.</p><p>Long pauses estimate quiet gaps of at least 1.5 seconds between sounds. A missing reading appears as ···.</p></details></div>
 <div class="card stack"><h3>Next take</h3>${tips(r,a)}${primary('retry','Retry this topic '+icon('arrow'))}</div>
 ${aiResult(r)}
 <div class="card stack"><h3>AI feedback</h3><p>${prefs.url?'Send '+(r.text?'the transcript':'this recording')+', prompt and timing to your Cloudflare Worker and Groq for review. Only share non-confidential practice material.':'Connect your private coach to review a recording or transcript. Local practice always works.'}</p>
 ${btn(prefs.url?'review':'tab4',icon('Coach')+(prefs.url?(r.text?'Review transcript':'Transcribe and review'):'Set up coach'),'wide')}<p role="status" id="aiStatus"></p></div>
 <div class="card stack"><h3>Transcript</h3>
 ${r.text?`<div class="review">${highlighted(r.text)}</div><p style="color:var(--orange)">Possible fillers · ${counts(a.fills)}</p><p style="color:var(--lav)">Phrases to check · ${counts(a.hedges)}</p><small>Check your recording. Speech recognition may skip fillers and some highlighted words have a purpose.</small>`:''}
 ${btn('editText',r.text?'Correct transcript':'Add transcript')}</div>
 ${btn('delete','Delete session','danger')}</div>`,3);
 if(r.audio){
  const audio=await getBlob(r);if(active!==r||!$('#playback'))return;
  if(audio){playURL=URL.createObjectURL(audio);$('#playback').innerHTML=`<audio controls preload="metadata" src="${playURL}"></audio><div class="spread"><small>${r.saved?'Saved on device':'Available until reload'}</small><a download="PitchCraft-${r.id}.${audio.type.includes('mp4')?'m4a':audio.type.includes('ogg')?'ogg':'webm'}" href="${playURL}">Download</a></div>`}
  else $('#playback').textContent='Audio unavailable on this device.'
 }
}
function progress(){
 const list=records.filter(x=>filter==='all'||x.id>Date.now()-86400000*Number(filter));
 const scored=list.map(analyse).filter(a=>a.score!=null);
 const avg=k=>scored.length?+(scored.reduce((n,a)=>n+a[k],0)/scored.length).toFixed(1):'···';
 const vals=scored.slice(0,20).reverse().map(a=>a[chartKey]);
 const ceiling=chartKey==='score'?100:Math.max(1,...vals)*1.1;
 const x=i=>vals.length===1?265:38+i*475/(vals.length-1),y=v=>153-130*v/ceiling;
 const points=vals.map((v,i)=>x(i)+','+y(v)).join(' ');
 const plot=`<svg aria-label="Oldest to newest values: ${vals.join(', ')}" class="plot" viewBox="0 0 540 181">
 ${many(3,i=>`<text font-size="13" fill="#a8aec3" x="0" y="${27+i*65}">${Math.round(ceiling*(1-i*.5)*10)/10}</text><path stroke="#373b50" stroke-dasharray="4 5" d="M38 ${23+i*65}h480"/>`)}
 <polyline points="${points}" fill="none" stroke="#bef86a" stroke-linejoin="round" stroke-width="3"/>
 ${vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="#bef86a"><title>${v}</title></circle>`).join('')}
 <text fill="#a8aec3" y="177" x="38" font-size="13">Earlier</text><text fill="#a8aec3" y="177" x="478" font-size="13">Latest</text></svg>`;
 shell(`<div class="content stack"><div class="spread"><h1>Progress</h1><div>${options('Period','period',['all',7,30],filter,x=>x==='all'?'All time':x+' days')}</div></div>
 ${stats([['Sessions',list.length],['Minutes',+(list.reduce((n,r)=>n+r.seconds,0)/60).toFixed(1)],['Topics',new Set(list.map(r=>r.q)).size],['Avg score',avg('score')],['Avg WPM',avg('wpm')],['Fillers/min',avg('fpm')]])}
 <div class="card stack"><h3>Delivery trend</h3><div class="pills">${['score','wpm','fpm'].map((x,i)=>btn('chart'+x,['Score','Pace','Fillers/min'][i],'','aria-pressed="'+(chartKey===x)+'"')).join('')}</div>
 ${scored.length?plot+'<p>Latest '+vals.length+' scored takes · '+vals.join(' / ')+'</p>':'<p>Add a transcript to a take of at least 10 seconds and 10 words to start your trend.</p>'}
 <small>Averages use all scored takes in this period.</small></div>
 <div class="spread"><h2>Session history</h2>${list.length?btn('export','Export data','link'):''}</div>
 <input type="search" placeholder="Search topics" aria-label="Search topics" id="search"><div id="matches">${recent(list)}</div></div>`,3);
 $('#period').onchange=e=>{filter=e.target.value;progress()};
 $('#search').oninput=e=>{const a=list.filter(r=>(r.title+' '+r.q).toLowerCase().includes(e.target.value.trim().toLowerCase()));$('#matches').innerHTML=a.length?recent(a):'<p>No matches</p>'};
 $('[data-act="export"]')?.addEventListener('click',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(list,null,2)],{type:'application/json'}));a.download='PitchCraft-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)})
}
const deploy='https://deploy.workers.cloudflare.com/?url=https://github.com/SunoMath/pitchcraft';
function coach(){
 const rated=records.filter(x=>analyse(x).score!=null);
 const latest=rated[0],topFill=rated.slice(0,10).flatMap(r=>analyse(r).fills);
 shell(`<div class="content stack">${title('Coach','Choose the kind of feedback you want after each take.')}
 ${styles.map((v,i)=>btn('style'+i,art([5,4,3][i],false)+'<div><b>'+v+'</b><small>'+['Build confidence with one small change at a time.','Lead with the decision. Get to the point faster.','Direct, specific criticism with a harder follow-up.'][i]+'</small></div>'+(i===prefs.style?'✓':''),'item choice','aria-pressed="'+(i===prefs.style)+'"')).join('')}
 <div class="card stack"><div class="eyebrow">${icon('Practice')}Practice focus</div>${latest?tips(latest,analyse(latest)):'<p>State your main point in one sentence. Back it up with a reason and a concrete example, then restate your point.</p>'}
 ${topFill.length?'<p>Possible fillers in your last '+Math.min(10,rated.length)+' scored takes · '+counts(topFill)+'</p>':''}
 ${btn('game4','Try a boardroom question '+icon('arrow'))}</div>
 <div class="card stack"><h3>Private AI connection</h3><p>Your app can request transcription and feedback through your own Cloudflare Worker. The Groq key belongs only in Cloudflare.</p>
 <details><summary>One-time setup</summary><p>1. Create a <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq API key</a>.</p>
 <p>2. <a href="${deploy}" target="_blank" rel="noopener">Deploy the Worker on Cloudflare</a> or follow the <a href="https://github.com/SunoMath/pitchcraft#readme" target="_blank" rel="noopener">manual setup</a>. Set GROQ_API_KEY and a separate APP_TOKEN as Worker secrets. Use a new random access code of at least 32 letters and digits.</p>
 <p>3. Paste the Worker address and that separate code below. The address is saved locally. The code is kept for this tab session.</p></details>
 <label>Worker address<input type="url" autocomplete="off" id="endpoint" value="${esc(prefs.url)}" placeholder="https://pitchcraft.yours.workers.dev"></label>
 <label>Private access code<input type="password" autocomplete="off" id="token" placeholder="Separate from the Groq key"></label>
 <p id="check" role="status">${prefs.url?(token()?'Access code available in this tab.':'Enter your access code for this session.'):'Local practice active'}</p>
 ${primary('connect','Test connection') }${prefs.url?btn('disconnect','Disconnect'):''}</div>
 ${records.length?section('Review a session')+recent(records.slice(0,5)):''}</div>`,4)
}
function token(){try{return sessionStorage.getItem('pc-code')||''}catch{return ''}}
function workerURL(raw){
 const url=new URL(raw);
 if(url.protocol!=='https:'||!/^[-a-z0-9]+\.[-a-z0-9]+\.workers\.dev$/.test(url.host)||url.username||url.password||url.search||url.hash||url.pathname!=='/')throw Error('Use the HTTPS workers.dev address without a path.');
 return url.origin
}
async function call(path,data,url=prefs.url,code=token()){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),85000);
 try{
  const res=await fetch(workerURL(url)+path,{method:'POST',headers:{Authorization:'Bearer '+code},body:data,signal:c.signal,redirect:'error',credentials:'omit',cache:'no-store'});
  const body=await res.json();
  if(!res.ok)throw Error(body.error||'Request failed. Check Coach settings.');
  return body
 }catch(e){throw Error(e.name==='AbortError'?'Timed out. Your take is saved.':e instanceof TypeError?'Connection failed. Check the address, access code and network.':e.message)}
 finally{clearTimeout(t)}
}
async function connect(){
 const out=$('#check'),b=$('[data-act="connect"]');
 try{
  const url=workerURL($('#endpoint').value.trim()),code=$('#token').value.trim()||(prefs.url===url?token():'');
  if(!/^[A-Za-z0-9_-]{32,128}$/.test(code)||code.startsWith('gsk_'))throw Error('Use the separate 32 to 128 character access code. Never enter a Groq key here.');
  out.textContent='Testing…';b.disabled=true;
  const answer=await call('/check',null,url,code);
  if(answer.ok!==true)throw Error('Unexpected response.');
  sessionStorage.setItem('pc-code',code);prefs.url=url;store('prefs',prefs);out.textContent='Connected. Open a session to request feedback.';if($('#token'))$('#token').value='';
 }catch(e){out.textContent=e.message}finally{b.disabled=false}
}
async function review(){
 if(busy)return;if(!token()){coach();say('Re-enter your private code, then test the connection.');return}
 const r=active,status=$('#aiStatus'),b=$('[data-act="review"]'),style=prefs.style;
 busy=true;b.disabled=true;
 try{
  const form=new FormData();
  if(!r.text){
   const audio=await getBlob(r);if(!audio)throw Error('Add a transcript first. This take has no audio.');
   if(audio.size>20000000)throw Error('Recording too large. Use a shorter take or paste a transcript.');
   form.append('audio',audio,'take.'+(audio.type.includes('mp4')?'mp4':audio.type.includes('ogg')?'ogg':'webm'))
  }else form.append('text',r.text);
  form.append('prompt',r.q);form.append('style',style);form.append('frame',r.frame);form.append('seconds',r.seconds);
  status.textContent='Reviewing your take…';
  const before=r.text,answer=await call('/review',form);
  if(!records.includes(r)||before!==r.text)return;
  if(!answer.text)throw Error('No transcript received.');
  r.text=answer.text;r.ai=answer.feedback;r.coach=styles[style];saveRecords();
  if(status.isConnected){await report(r);if(!r.ai&&$('#aiStatus'))$('#aiStatus').textContent='Transcript saved. Retry feedback later.'}
  say(r.ai?'Feedback saved':'Transcript saved. Try coaching again later.')
 }catch(e){status.textContent=e.message}finally{busy=false;b.disabled=false}
}
function settings(){
 sheet('Preferences',`<div class="stack">${options('Daily goal','goal',[1,3,5,10,15,20],prefs.goal,x=>x+' min')}
 ${options('Default think time','p',[0,5,10,15,30,60],prefs.prep,x=>x+' sec')}
 ${options('Default speaking time','l',[30,45,60,90,120,180,300],prefs.length,clock)}
 ${options('Speaking framework','f',Object.keys(frames),prefs.frame)}
 ${options('New recordings','keep',[1,0],+prefs.keep,x=>x?'Save audio on device':'Keep until reload')}
 <p>History and transcripts stay in this browser. Clearing site data removes them. Export history from Progress and download recordings individually to keep copies.</p>
 ${primary('savePrefs','Save preferences')}</div>`)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const a=b.dataset.act,num=+a.match(/\d+$/)?.[0];
 if(round&&!['skip','finish','abort'].includes(a))return;
 if(a.startsWith('tab'))return [home,library,()=>setup(makeGame(9)),progress,coach][num]();
 if(a.startsWith('game'))return num===2?numbers():setup(makeGame(num));
 if(a.startsWith('pick'))return setup(makeGame(2,num));
 if(a.startsWith('report'))return report(records.find(r=>r.id===num));
 if(a.startsWith('chart')){chartKey=a.slice(5);return progress()}
 if(a.startsWith('style')){prefs.style=num;store('prefs',prefs);return coach()}
 switch(a){
 case 'daily':setup(daily());break;
 case 'numbers':numbers();break;
 case 'begin':case 'silent':start(a==='begin');break;
 case 'skip':speak();break;
 case 'finish':end();break;
 case 'abort':end(true);break;
 case 'written':useTranscript();break;
 case 'submitText':{
  const text=$('#speech').value.trim(),seconds=Math.round(+$('#seconds').value);
  if(!text||!(seconds>=1&&seconds<=3600)){$('#error').textContent='Enter words and a duration between 1 and 3600 seconds.';return}
  modal.close();saveRound({text,seconds,kind:'Transcript'});break}
 case 'editText':sheet('Edit transcript',`<div class="stack"><p>Editing clears any earlier AI review.</p><textarea id="speech" rows="8" maxlength="12000" aria-label="Transcript">${esc(active.text)}</textarea>${primary('updateText','Save transcript')}</div>`);break;
 case 'updateText':if(!$('#speech').value.trim())return;active.text=$('#speech').value.trim();active.ai=null;saveRecords();modal.close();report(active);break;
 case 'delete':sheet('Delete this take?',`<div class="stack"><p>Deletes the recording, transcript and feedback on this device. This cannot be undone.</p>${btn('remove','Delete session','danger')}</div>`);break;
 case 'remove':{const r=active;modal.close();const remove=()=>{syncRecords();voice.delete(r.id);records=records.filter(x=>x.id!==r.id);saveRecords();progress()};if(r.saved)audioData('delete',r.id).then(remove).catch(()=>say('Unable to remove the audio. Try again.'));else remove();break}
 case 'retry':{const {i,q,title,num,side,rounds,frame,prep,length}=active;setup({i,q,title,num,side,rounds,frame,prep,length},true);break}
 case 'follow':setup({...makeGame(10),q:active.ai.followup});break;
 case 'connect':connect();break;
 case 'disconnect':sessionStorage.removeItem('pc-code');prefs.url='';store('prefs',prefs);coach();break;
 case 'review':review();break;
 case 'close':modal.close();break;
 case 'settings':settings();break;
 case 'savePrefs':Object.assign(prefs,{prep:+$('#p').value,length:+$('#l').value,goal:+$('#goal').value,frame:$('#f').value,keep:!!+$('#keep').value});store('prefs',prefs);modal.close();if(page===0)home();say('Preferences saved for future rounds.');break;
 }
});
home();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
