const byId=id=>document.getElementById(id);
const audio=document.querySelector('audio');
const menu=document.querySelector('aside');
const dialog=document.querySelector('dialog');
let zh=new URL(location.href).searchParams.get('lang')==='zh';
const tr=(en,cn)=>zh?cn:en;
let time=0,start=0,playing=false,spoken=false,animation;

function draw(){
  const i=frame(time,zh);
  const line=timelines[+zh][i][1];
  if(byId('transcript').textContent!==line)byId('transcript').textContent=line;
}
function controls(){
  menu.hidden=playing;
  document.documentElement.lang=tr('en','zh-Hans');
  document.title=tr('New PM without your vote?','你没投票，大马就能换首相吗？')+' | Papercraft by Ying';
  byId('resume').textContent=time>=duration?tr('Replay','重播'):tr('Play silent','静音播放');
  byId('sound').textContent=tr('Play with sound','有声播放');
  byId('lang').textContent=tr('中文','EN');
  byId('try').textContent=tr('Sources','来源');
  canvas.setAttribute('aria-label',playing?tr('Pause for options','暂停并查看选项'):tr('Play news story','播放新闻故事'));
}
function pause(){
  playing=false;
  cancelAnimationFrame(animation);
  audio.pause();
  controls();
}
function tick(now){
  if(!playing)return;
  time=spoken?(audio.ended?duration:audio.currentTime):Math.min(duration,(now-start)/1000);
  draw();
  if(time>=duration){pause();return;}
  animation=requestAnimationFrame(tick);
}
function play(sound){
  if(time>=duration)time=0;
  spoken=sound;
  if(sound){
    audio.currentTime=time;
    audio.play().catch(()=>{
      if(!playing)return;
      spoken=false;
      start=performance.now()-time*1000;
    });
  }
  start=performance.now()-time*1000;
  playing=true;
  controls();
  canvas.focus({preventScroll:true});
  animation=requestAnimationFrame(tick);
}
canvas.onclick=()=>playing?pause():play(spoken);
canvas.onkeydown=e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();canvas.click();}
};
byId('resume').onclick=()=>play(false);
byId('sound').onclick=()=>play(true);
byId('lang').onclick=()=>{
  const scene=timelines[+zh][frame(time,zh)][2];
  zh=!zh;
  duration=lengths[+zh];
  time=timelines[+zh].find(c=>c[2]===scene)?.[0]??0;
  audio.src=tr('audio/reel-en.mp3','audio/reel-zh.mp3');
  controls();draw();
};

byId('try').onclick=()=>{
  byId('prompt').textContent=tr('Malaysia · 21 Dec 2026','马来西亚 · 2026年12月21日');
  byId('hint').textContent=tr('8TV estimated 126 MPs. The two majority benchmarks use different totals. Neither is a recorded confidence vote.','八度空间估算有126人支持。两个门槛采用不同总人数，均非信任投票结果。');
  byId('close').textContent=tr('Back','返回');
  dialog.showModal();
};
byId('close').onclick=()=>dialog.close();
ready.then(()=>{
  if(zh)audio.src='audio/reel-zh.mp3';
  controls();draw();
  if(location.hash==='#preview'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play(false);
});
