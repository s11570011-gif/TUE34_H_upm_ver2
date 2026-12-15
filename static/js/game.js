import { DockScene } from './scene3d.js';

const $ = (id) => document.getElementById(id);
const form=$('guessForm'), input=$('guessInput'), button=$('guessButton');
let gameState=null, dock=null, busy=false, elapsedBase=0, elapsedStarted=Date.now(), timerHandle=null;

function formatTime(seconds){const m=Math.floor(seconds/60).toString().padStart(2,'0');const s=(seconds%60).toString().padStart(2,'0');return `${m}:${s}`;}
function setFeedback(message,type=''){const box=$('feedback');box.className=`feedback ${type}`;box.innerHTML=`<span class="feedback-icon">${type==='good'?'✦':type==='bad'?'!':'◇'}</span><span>${message}</span>`;}
function render(state){gameState=state;const p1=state.players[0],p2=state.players[1],active=state.current_player;
  $('activeName').textContent=p1.name===state.players[active].name?state.players[active].name:state.players[active].name;
  $('activeCaption').textContent=state.finished?'本局競賽已結束':'準備好迎接挑戰了嗎？';
  $('activeAvatar').textContent=String(active+1);$('activeAvatar').className=`avatar ${active===0?'avatar-p1':'avatar-p2'}`;
  $('turnBadge').textContent=`PLAYER ${active+1}`;$('roundLabel').textContent=`ROUND ${String(state.turn_count+1).padStart(2,'0')}`;
  $('rangeText').textContent=`${state.lower} — ${state.upper}`;
  const span=Math.max(1,state.upper-state.lower+1);$('rangeProgress').style.width=`${Math.max(3,span)}%`;
  $('turnCount').textContent=state.turn_count;
  $('p1Position').innerHTML=`${p1.position}<span>/30</span>`;$('p2Position').innerHTML=`${p2.position}<span>/30</span>`;
  $('p1Progress').style.width=`${p1.position/30*100}%`;$('p2Progress').style.width=`${p2.position/30*100}%`;
  const leader=p1.position===p2.position?'平手':p1.position>p2.position?'玩家 1':'玩家 2';$('leader').textContent=leader;
  const lead=Math.max(p1.position,p2.position);$('progressText').textContent=`${lead} / 30`;$('progressFill').style.width=`${lead/30*100}%`;
  input.min=state.lower;input.max=state.upper;input.placeholder=`輸入 ${state.lower}～${state.upper}`;input.disabled=state.finished||busy;button.disabled=state.finished||busy;
  $('inputHint').textContent=state.finished?'本局已結束，重新開始即可再玩。':`有效範圍：${state.lower}～${state.upper}，猜測後依差距決定前進格數。`;
  if(dock)dock.updatePositions(state.players);
  if(state.finished){$('winnerName').textContent=`${state.winner} 獲勝！`;}
}
async function api(path,body){const res=await fetch(path,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});const data=await res.json();if(!res.ok||data.ok===false)throw new Error(data.error||'伺服器發生錯誤');return data;}
async function loadState(){try{const state=await api('/api/state');render(state);$('sceneLoading').classList.add('hidden');}catch(err){setFeedback(`無法連線：${err.message}`,'bad');}}
function startTimer(){if(timerHandle)clearInterval(timerHandle);timerHandle=setInterval(()=>{if(!gameState)return;const total=elapsedBase+Math.floor((Date.now()-elapsedStarted)/1000);$('elapsed').textContent=formatTime(total);},1000);}
async function reset(){busy=true;button.disabled=true;try{const data=await api('/api/reset',{});elapsedBase=0;elapsedStarted=Date.now();$('winnerOverlay').classList.add('hidden');if(dock){dock.skipAnimations();dock.setCamera('wide',false);setTimeout(()=>dock.setCamera('iso',true),150);}render(data.state);setFeedback('新密碼卡已抽取，玩家 1 請開始猜測！');input.value='';input.focus();}catch(err){setFeedback(err.message,'bad');}finally{busy=false;render(gameState);}}

form.addEventListener('submit',async(e)=>{e.preventDefault();if(busy||!gameState||gameState.finished)return;const raw=input.value.trim();if(!/^\d+$/.test(raw)){setFeedback('請輸入 1～100 的整數。','bad');return;}const guess=Number(raw);if(guess<gameState.lower||guess>gameState.upper){setFeedback(`目前只能猜 ${gameState.lower}～${gameState.upper}。`,'bad');return;}
  busy=true;button.disabled=true;input.disabled=true;const before=gameState;const active=before.current_player;const oldPos=before.players[active].position;
  try{const data=await api('/api/guess',{guess});const state=data.state;const result=data.result;const newPos=state.players[active].position;const event=state.last_event.type;
    const hint=result.hint;const moveText=result.steps>0?`前進 ${result.steps} 格`:'原地不動';setFeedback(`${hint}　${moveText}。`,event==='correct'||event==='win'?'good':result.steps===0?'':'');
    render({...state,players:before.players.map((p,i)=>i===active?{...p,position:oldPos}:p)});
    if(dock&&$('autoCamera').checked)dock.setCamera('event',true,active);
    await new Promise(resolve=>setTimeout(resolve,150));
    if(dock&&newPos>oldPos){await new Promise(resolve=>dock.movePlayer(active,oldPos,newPos,resolve));}
    if(dock&&event==='correct'){dock.jumpCelebrate(active);dock.sparkle(active);if($('autoCamera').checked)dock.setCamera('event',true,active);}
    if(dock&&event==='win'){
      dock.sparkle(active);dock.victoryDance();dock.launchConfetti();
      if($('autoCamera').checked)dock.setCamera('event',true,active);
      render(state);setTimeout(()=>{$('winnerOverlay').classList.remove('hidden');},850);
    }else{render(state);if(dock&&$('autoCamera').checked)setTimeout(()=>dock.setCamera('iso',true),650);}
    if(event==='correct'&&event!=='win')setFeedback(`${hint} 前進 5 格！新密碼已抽取，範圍重設為 1～100。`,'good');
    input.value='';
  }catch(err){setFeedback(err.message,'bad');}
  finally{busy=false;render(gameState);if(!gameState?.finished){input.disabled=false;button.disabled=false;input.focus();}}
});

$('resetTop').addEventListener('click',reset);$('playAgain').addEventListener('click',reset);
$('viewIso').addEventListener('click',()=>dock?.setCamera('iso'));$('viewTop').addEventListener('click',()=>dock?.setCamera('top'));$('viewWide').addEventListener('click',()=>dock?.setCamera('wide'));$('viewEvent').addEventListener('click',()=>dock?.setCamera('event',true,gameState?.current_player??0));
$('autoCamera').addEventListener('change',e=>{if(dock)dock.autoCamera=e.target.checked;});$('lowPower').addEventListener('change',e=>dock?.setLowPower(e.target.checked));$('skipAnimation').addEventListener('click',()=>{dock?.skipAnimations();if(gameState)dock?.updatePositions(gameState.players);dock?.setCamera('iso',false);});

try{dock=new DockScene($('scene'));$('sceneLoading').classList.add('hidden');}catch(err){$('sceneLoading').textContent='3D 場景載入失敗，請確認網路可連線至 Three.js CDN。';console.error(err);}
loadState();startTimer();
