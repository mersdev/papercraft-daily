const byId=id=>document.getElementById(id);
const audio=document.querySelector('audio');
const menu=document.querySelector('aside');
const dialog=document.querySelector('dialog');
let zh=new URL(location.href).searchParams.get('lang')==='zh';
const tr=(en,cn)=>zh?cn:en;
let time=0,start=0,playing=false,spoken=false,animation;

function draw(){
  const i=frame(time,zh);
  const line=cues[i][zh?2:1];
  if(byId('transcript').textContent!==line)byId('transcript').textContent=line;
}
function controls(){
  menu.hidden=playing;
  document.documentElement.lang=tr('en','zh-Hans');
  document.title=tr('Can you save RM10,000 by the end of 2027?','到2027年年底，你能存到一万令吉吗？')+' | Papercraft by Ying';
  byId('resume').textContent=time>=duration?tr('Replay','重播'):tr('Play silent','静音播放');
  byId('sound').textContent=tr('Play with sound','有声播放');
  byId('lang').textContent=tr('中文','EN');
  byId('try').textContent=tr('Try it','动手试试');
  canvas.setAttribute('aria-label',playing?tr('Pause for options','暂停并查看选项'):tr('Play savings story','播放储蓄故事'));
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
  zh=!zh;
  audio.src=tr('audio/reel-en.mp3','audio/reel-zh.mp3');
  controls();draw();
};

const quarters=byId('quarters');
function balance(){
  const count=quarters.querySelectorAll('[aria-pressed=true]').length;
  const gap=10000-12*800-count*100;
  byId('balance').textContent=gap?tr('RM'+gap+' short','还差 '+gap+' 令吉'):tr('RM10,000 saved!','存够一万令吉了！');
}
byId('try').onclick=()=>{
  byId('prompt').textContent=tr('Can you close the gap?','你能补齐差额吗？');
  byId('hint').textContent=tr('You saved RM800 each month. Tap an empty circle to add RM100.','每个月已存入八百令吉。点一下空圈，多存一百令吉。');
  byId('math').textContent=tr('See the maths','查看算式');
  byId('explain').textContent=tr(
    '12 × RM800 = RM9,600. Four extra RM100 deposits bring it to RM10,000. Prefer daily deposits? RM27 a day for 365 days leaves RM145 to add. Both examples start at zero in January 2027 and exclude interest, withdrawals and fees.',
    '每月存 800 令吉，全年共 9,600 令吉。再存四次，每次 100 令吉，就达到一万。若每天存 27 令吉，365 天后还需补 145 令吉。两种示例均从 2027 年一月零存款开始，不计利息、提款和费用。');
  byId('close').textContent=tr('Back to story','回到故事');
  quarters.replaceChildren();
  for(let row=0;row<4;row++){
    for(let k=0;k<3;k++){
      const img=new Image();
      img.src='assets/envelope.webp';
      img.alt=tr(months[row*3+k]+' RM800',(row*3+k+1)+'月 800 令吉');
      quarters.append(img);
    }
    const coin=document.createElement('button');
    coin.textContent=tr(months[row*3+2],(row+1)*3+'月');
    coin.setAttribute('aria-label',coin.textContent+tr(' extra RM100','额外 100 令吉'));
    coin.setAttribute('aria-pressed','false');
    coin.onclick=()=>{
      coin.setAttribute('aria-pressed',coin.getAttribute('aria-pressed')!=='true');
      balance();
    };
    quarters.append(coin);
  }
  balance();
  dialog.showModal();
};
byId('close').onclick=()=>dialog.close();
ready.then(()=>{
  if(zh)audio.src='audio/reel-zh.mp3';
  controls();draw();
  if(location.hash==='#preview'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)play(false);
});
