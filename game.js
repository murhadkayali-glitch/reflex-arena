'use strict';
const $=s=>document.getElementById(s),keys=['D','F','J','K'],colors=['#56edff','#b3a1ff','#ffbd62','#9df990'];
const paths=['M8 47 32 7 56 47Z','M32 6 56 32 32 58 8 32Z','M32 9a23 23 0 1 0 .01 0Z','M11 11H53V53H11Z'];
const pads=keys.map((key,i)=>{
 const el=document.createElement('button');el.className='pad';el.style.setProperty('--tone',colors[i]);
 el.innerHTML='<small>0'+(i+1)+'</small><svg viewBox="0 0 64 64" aria-hidden="true"><path d="'+paths[i]+'" stroke="currentColor" fill="none" stroke-width="7" stroke-linejoin="round"/></svg><kbd>'+key+'</kbd>';
 el.setAttribute('aria-label','Pad '+key);
 el.onpointerdown=e=>{if(e.button===0&&e.isPrimary)hit(i)};
 el.onclick=e=>{if(e.detail===0)hit(i)};$('pads').append(el);return el;
});
let phase='menu',duel=false,player=0,deck=[],idx=0,started=0,shown=0,until=0,score=0,streak=0,miss=0,times=[],first,frame=0,results=[];
try{results=JSON.parse(localStorage.getItem('reflexScores2')||'[]').filter(Number.isFinite).slice(0,5)}catch{}
const displayScore=()=>{$('record').textContent=results.length?'Best '+results[0]:'Local scores'};
displayScore();
function stage(s){
 phase=document.body.dataset.phase=s;
 $('menu').hidden=s!=='menu';$('finish').hidden=s!=='finish';$('live').hidden=s==='menu'||s==='finish';
 const active=['play','count'].includes(s);
 $("card").disabled=active;$("help").hidden=$('best').disabled=active;$('quit').hidden=!active;
 $('status').textContent=({menu:'READY',count:'GET SET',play:'LIVE',finish:'RESULTS'})[s];
 $('hint').textContent=active?'SOLID = HIT   /   STRIPES = WAIT':'TAP A PAD OR USE YOUR KEYBOARD';
 $('space').textContent=active?'ESC   ·   END ROUND':'SPACE   ·   '+(s==='menu'?'START':$('again').textContent.toUpperCase());
}
function blank(){for(let p of pads)p.classList.remove('on','trap')}
function reset(){
 cancelAnimationFrame(frame);blank();stage('menu');$('clock').textContent='20.0 S';$('track').firstChild.style.transform='scaleX(1)';$('start').focus({preventScroll:true})
}
let card=Math.floor(Math.random()*circuits.length),log=[],resolved=false;
const fmt=n=>String(n).padStart(2,'0'),windows=[900,810,720,630];
function setCard(n){card=n;$('card').textContent='CIRCUIT '+fmt(n+1)+' / 64';}
setCard(card);
function begin(two){
 duel=two;player=0;
 deck=Array.from(circuits[card],c=>({lane:keys.indexOf(c.toUpperCase()),trap:c===c.toLowerCase()}));
 startRound()
}
function startRound(){
 cancelAnimationFrame(frame);blank();$('cue').style.color='';idx=-1;score=miss=streak=0;times=[];log=[];stage('count');shown=0;started=performance.now()+3000;
 $('round').textContent=(duel?'PLAYER '+(player+1):'SOLO')+' / CIRCUIT '+fmt(card+1);
 $('feedback').textContent='Wait for the light';$('cue').textContent='3';$('clock').textContent='20.0 S';$('track').firstChild.style.transform='scaleX(1)';
 $('trail').innerHTML='<i></i>'.repeat(20);frame=requestAnimationFrame(loop)
}
function settle(kind,ms=0){
 if(resolved)return;
 resolved=true;let delta=-50,desc=kind,color='error';
 if(kind==='Hit'){times.push(ms);delta=100+Math.max(0,Math.round((600-ms)/6))+Math.min(5,streak++)*10;desc=ms+' ms';color='success'}
 else if(kind==='Safe'){delta=50;desc='Trap avoided';color='safe'}
 else{miss++;streak=0}
 const before=score;score=Math.max(0,score+delta);
 $('cue').style.color='';log.push({kind,ms,lane:keys[deck[idx].lane],points:score-before,color});
 $('trail').children[idx].className=color;
 $('cue').textContent=score;$('round').textContent='WAVE '+(1+Math.floor(idx/5))+' / 4';
 $('feedback').textContent=desc+'  '+(delta>0?'+':'')+(score-before);
 blank()
}
function hit(lane){
 const now=performance.now();
 if(phase!=='play'||resolved||now>=started+20000||idx<0)return;
 if(now>=until){expire();return}
 if(deck[idx].trap||lane!==deck[idx].lane)settle(deck[idx].trap?'Trap':'Wrong pad');
 else settle('Hit',Math.round(now-shown))
}
function expire(){settle(deck[idx].trap?'Safe':'Miss')}
function loop(){
 const now=performance.now(),elapsed=now-started;
 if(elapsed<0){$('cue').textContent=Math.ceil(-elapsed/1000);frame=requestAnimationFrame(loop);return}
 if(phase==='count')stage('play');
 const target=Math.min(20,Math.floor(elapsed/1000));
 if(idx>=0&&!resolved&&now>=until)expire();
 while(idx<target){
  if(idx>=0&&!resolved)expire();
  idx++;if(idx===20){end();return}
  const q=deck[idx],wave=Math.floor(idx/5);resolved=false;shown=now;until=started+idx*1000+windows[wave];
  $('trail').children[idx].className='now';
  $('round').textContent='WAVE '+(wave+1)+'   /   '+fmt(idx+1)+' OF 20';
  $('cue').textContent=q.trap?'WAIT':keys[q.lane];
  $('cue').style.color=q.trap?'#ff8190':colors[q.lane];
  $('feedback').textContent=score+' PTS   /   '+streak+' STREAK';
  pads[q.lane].classList.add(q.trap?'trap':'on')
 }
 $('clock').textContent=(Math.ceil((20000-elapsed)/100)/10).toFixed(1)+' S';$('track').firstChild.style.transform='scaleX('+(20000-elapsed)/20000+')';
 frame=requestAnimationFrame(loop)
}
function end(){
 blank();$('clock').textContent='0.0 S';$('track').firstChild.style.transform='scaleX(0)';
 let summary=times.length+'/16 hits · '+miss+' errors · '+(times.length?Math.round(times.reduce((a,b)=>a+b,0)/times.length)+' ms avg':'no hits');
 let next=duel&&!player;
 $('again').textContent=next?'Start player 2':'Play again';
 $('review').hidden=next;
 $('outcome').textContent=next?'PASS TO PLAYER 2':duel?(first.score===score?'DRAW':first.score>score?'PLAYER 1 WINS':'PLAYER 2 WINS'):score>(results[0]||0)?'NEW LOCAL BEST':'ROUND COMPLETE';
 $('points').textContent=duel&&player?first.score+' : '+score:score+' PTS';
 $('stats').innerText=duel&&player?'P1   '+first.summary+'\nP2   '+summary:summary;
 if(next)first={score,summary,log};
 results.push(score);results.sort((a,b)=>b-a);results.length=Math.min(results.length,5);
 try{localStorage.setItem('reflexScores2',JSON.stringify(results))}catch{}
 displayScore();stage('finish');$('card').disabled=true;$('again').focus({preventScroll:true})
}
function report(events,title){
 const rows=windows.map((ms,w)=>{
 const wave=events.slice(5*w,5*w+5),ok=wave.filter(e=>e.kind==='Hit');
 return '<tr><td>0'+(w+1)+'</td><td>'+ms+'</td><td>'+ok.length+'/4</td><td>'+wave.reduce((s,e)=>s+e.points,0)+'</td></tr>'
 }).join('');
 return '<h4>'+title+'</h4><table><tr><th>Wave</th><th>Limit ms</th><th>Hits</th><th>Points</th></tr>'+rows+'</table><div class="history">'+events.map(e=>'<i class="'+e.color+'" title="'+e.lane+' '+e.kind+'"></i>').join('')+'</div>'
}
$('review').onclick=()=>modal('<h3>CIRCUIT '+fmt(card+1)+'</h3>'+(duel?report(first.log,'Player 1'):'')+report(log,duel?'Player 2':'Solo')+'<p>Blue = hit · Lime = trap avoided · Red = error</p>');
$('card').onclick=()=>{
 modal('<h3>CHOOSE CIRCUIT</h3><p>Pick the same number across devices to race the same 20 signals.</p><select id="pick" aria-label="Circuit">'+circuits.map((_,i)=>'<option value="'+i+'">Circuit '+fmt(i+1)+'</option>').join('')+'</select><button id="apply" class="primary">Use circuit</button>');
 $('pick').value=card;$('apply').onclick=()=>{setCard(Number($('pick').value));$('panel').close()}
};
$('start').onclick=()=>begin(false);$('duel').onclick=()=>begin(true);
$('again').onclick=()=>{if(duel&&!player){player=1;startRound()}else {setCard((card+1)%64);begin(duel)}};
$('back').onclick=$('quit').onclick=reset;
function modal(html){$('content').innerHTML=html;$('panel').showModal()}
$('help').onclick=()=>modal('<h3>HOW TO PLAY</h3><p>Use D, F, J and K, or tap the matching pad. A solid light means hit. Let striped red traps fade without pressing.</p><p>Hits earn 100 points plus speed and streak bonuses. Avoid a trap for 50. Wrong hits and missed lights cost 50 and reset your streak. Scores never drop below zero.</p><p>In a duel, pass the device after 20 seconds. Both players face the same sequence in the same order. Highest score wins. Esc ends a round.</p>');
$('best').onclick=()=>modal('<h3>TOP FIVE</h3>'+(results.length?'<ol>'+results.map(s=>'<li>'+s+' points</li>').join('')+'</ol>':'Play a round to set the first score.')+'<p>Scores stay in this browser when local storage is available.</p>');
$('close').onclick=()=>$('panel').close();
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||$('panel').open)return;
 const lane=['KeyD','KeyF','KeyJ','KeyK'].indexOf(e.code);
 if(lane>=0){e.preventDefault();hit(lane)}
 if(e.code==='Escape')reset();
 if(e.code==='Space'){e.preventDefault();if(phase==='menu')begin(false);else if(phase==='finish')$('again').click()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['play','count'].includes(phase))reset()});
stage('menu')
