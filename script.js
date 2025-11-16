// ReactionSpeed — professional script
const btn = document.getElementById('bigBtn');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const soundBtn = document.getElementById('soundBtn');
const shareBtn = document.getElementById('shareBtn');
const exportBtn = document.getElementById('exportBtn');
const clearBtn = document.getElementById('clearBtn');
const themeToggle = document.getElementById('themeToggle');

const bestEl = document.getElementById('best');
const lastEl = document.getElementById('last');
const triesEl = document.getElementById('tries');
const avgEl = document.getElementById('avg');
const topList = document.getElementById('topList');

let waiting=false, ready=false, startTime=0;
let history = JSON.parse(localStorage.getItem('reaction_history')||'[]');
let soundOn = true;

// simple beep using Web Audio (higher quality than tiny base64)
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function playBeep(freq=880,duration=0.12){
  if(!soundOn) return;
  if(!audioCtx) audioCtx = new AudioCtx();
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.value = 0.05;
  o.connect(g); g.connect(audioCtx.destination);
  o.start(); g.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
  setTimeout(()=>o.stop(), duration*1000 + 20);
}

function save(){
  localStorage.setItem('reaction_history', JSON.stringify(history));
}

function stats(){
  const sorted = history.slice().sort((a,b)=>a-b);
  const best = sorted[0];
  const last = history[history.length-1];
  const tries = history.length;
  const avg = tries? Math.round(history.reduce((s,v)=>s+v,0)/tries): null;
  bestEl.textContent = best? best+' مللي': '-';
  lastEl.textContent = last? last+' مللي': '-';
  triesEl.textContent = tries;
  avgEl.textContent = avg? avg+' مللي': '-';
  topList.innerHTML = sorted.slice(0,10).map(v=>`<li>${v} مللي</li>`).join('');
  drawChart(history);
}

function startGame(){
  btn.textContent='انتظر…';
  btn.style.background = '';
  waiting = true; ready=false;
  const delay = Math.random()*2500 + 800;
  setTimeout(()=>{
    if(!waiting) return;
    ready = true; waiting=false;
    startTime = performance.now();
    btn.style.background = '#16a34a';
    btn.textContent = 'اضغط الآن!';
    playBeep(880,0.12);
  }, delay);
}

function press(){
  if(waiting){
    btn.style.background = '#ef4444';
    btn.textContent = 'مبكر جداً!';
    waiting=false; ready=false;
    playBeep(220,0.18);
    return;
  }
  if(ready){
    const reaction = Math.floor(performance.now()-startTime);
    history.push(reaction);
    save();
    stats();
    btn.style.background = '#06b6d4';
    btn.textContent = `زمنك: ${reaction} مللي`;
    ready=false;
    playBeep(1200,0.16);
  }
}

function resetAll(){
  history = []; save(); stats();
  btn.style.background=''; btn.textContent='اضغط لبدء الاختبار';
}

startBtn.onclick = startGame;
btn.onclick = press;
resetBtn.onclick = ()=>{ resetAll(); };
soundBtn.onclick = ()=>{ soundOn = !soundOn; soundBtn.textContent = soundOn? '🔊 صوت: تشغيل' : '🔇 صوت: إيقاف'; };
shareBtn.onclick = async ()=>{
  const last = history[history.length-1];
  const txt = last? `زمني في اختبار ردّة الفعل: ${last} مللي` : 'جربت اختبار ردّة الفعل!';
  if(navigator.share){ await navigator.share({text:txt,title:'ReactionSpeed'}); }
  else{ await navigator.clipboard.writeText(txt); alert('تم نسخ النتيجة إلى الحافظة'); }
};
exportBtn.onclick = ()=>{
  const csv = 'time_ms\n' + history.join('\n');
  const blob = new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'reaction-history.csv'; a.click();
  URL.revokeObjectURL(url);
};
clearBtn.onclick = ()=>{ if(confirm('مسح كل النتائج؟')){ resetAll(); }};

themeToggle.onclick = ()=>{
  document.documentElement.classList.toggle('light');
  themeToggle.textContent = document.documentElement.classList.contains('light')? 'الوضع الفاتح':'الوضع الداكن';
};

// keyboard support (space/enter)
window.addEventListener('keydown', (e)=>{
  if(e.code==='Space' || e.code==='Enter'){ e.preventDefault(); if(ready || waiting) press(); }
  if(e.key==='r' || e.key==='R') startGame();
});

// simple chart
let chart = null;
function drawChart(data){
  const ctx = document.getElementById('chart').getContext('2d');
  const labels = data.map((_,i)=>i+1);
  if(chart) chart.destroy();
  chart = new Chart(ctx, {
    type:'line',
    data:{labels:labels,datasets:[{label:'زمن (مللي)',data:data,fill:false,tension:0.2}]},
    options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:true}}}
  });
}

// init
stats();
