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
  document.title=tr('Will I Still Write Code as an FDE?','做前线部署工程师，还能写代码吗？')+' | Papercraft by Ying';
  byId('resume').textContent=time>=duration?tr('Replay','重播'):tr('Play silent','静音播放');
  byId('sound').textContent=tr('Play with sound','有声播放');
  byId('lang').textContent=tr('中文','EN');
  byId('try').textContent=tr('Role checklist','看岗位清单');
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
  audio.src=tr('audio/reel-en.mp3?v=still-code','audio/reel-zh.mp3?v=still-code');
  history.replaceState(null,'',location.pathname+tr('','?lang=zh')+location.hash);
  controls();draw();
};

byId('try').onclick=()=>{
  byId('prompt').textContent=tr('What changed?','究竟变了什么？');
  byId('hint').textContent=tr('Check what this job asks you to build, and who owns the work after launch.','看看岗位要你开发什么，以及上线之后由谁负责。');
  byId('close').textContent=tr('Back','返回');
  byId('story').href='story.html'+tr('','?lang=zh');
  byId('story').textContent=tr('See the role checklist','查看岗位检查项和资料来源');
  byId('mp4').href=tr('reel-en.mp4','reel-zh.mp4');
  dialog.showModal();
};
byId('close').onclick=()=>dialog.close();
ready.then(()=>{
  if(zh)audio.src='audio/reel-zh.mp3?v=still-code';
  controls();draw();
  if(location.hash==='#preview'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play(false);
});
