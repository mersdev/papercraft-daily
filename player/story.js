'use strict';
const $=id=>document.getElementById(id);
const e=Object.fromEntries(['story','brand','language','sound','progress','count','chapter','art','scene-img','layers','hotspot','explore','caption','prev','pause','replay','next','media-note','source-label','sources','opening','series','title','summary','open-language','with-sound','without-sound','load-error','voice'].map(id=>[id,$(id)]));
const t={en:{brand:'PAPERCRAFT BY',series:'PAPERCRAFT BY YING',sound:'Sound on',mute:'Sound off',lang:'中文',langFull:'切换至中文',start:'Play with sound',silent:'Continue without sound',prev:'Previous',pause:'Pause',resume:'Resume',replay:'Replay',next:'Next',finish:'Back to start',sources:'Sources and notes',unavailable:'Narration did not load. Captions are still available.',error:'This story could not load. Try refreshing.'},zh:{brand:'萦纸间',series:'萦纸间',sound:'有声',mute:'静音',lang:'EN',langFull:'Switch to English',start:'开启声音播放',silent:'静音继续',prev:'上一章',pause:'暂停',resume:'继续',replay:'重播',next:'下一章',finish:'回到开始',sources:'资料来源与说明',unavailable:'旁白未能加载，仍可阅读字幕。',error:'这篇故事未能加载。请刷新页面。'}};
let lang='en', data=null, idx=0, opened=false, sound=false, paused=false, exploreWasPlaying=false, epoch=0, failed=false;
try{if(localStorage.getItem('papercraft-daily-language')==='zh')lang='zh';}catch{}
const s=()=>t[lang], loc=v=>v?.[lang]??v?.en??'';
const stageSize=()=>e.art.style.setProperty('--stage-size',e.art.clientHeight+'px');new ResizeObserver(stageSize).observe(e.art);
function controls(){
  const a=s();
  document.documentElement.lang=lang==='zh'?'zh-Hans':'en';
  e.brand.replaceChildren(document.createTextNode(a.brand));if(lang==='en'){const y=document.createElement('span');y.textContent=' YING';e.brand.append(y);}
  e.brand.classList.toggle('brand-wordmark-en',lang==='en');
  e.series.textContent=a.series;e.language.textContent=a.lang;e.language.setAttribute('aria-label',a.langFull);
  e['open-language'].textContent=a.langFull;e['with-sound'].textContent=a.start;e['without-sound'].textContent=a.silent;
  e.sound.textContent=sound?a.sound:a.mute;e.sound.setAttribute('aria-pressed',String(sound));
  e.prev.textContent=a.prev;e.prev.disabled=idx===0;e.pause.textContent=paused?a.resume:a.pause;e.replay.textContent=a.replay;
  e.next.textContent=idx===data?.scenes.length-1?a.finish:a.next;e['source-label'].textContent=a.sources;
  e['media-note'].textContent=a.unavailable;e['media-note'].hidden=!failed;
  e['load-error'].textContent=a.error;
  if(!data)return;
  document.title=loc(data.title)+' | '+a.series;e.title.textContent=loc(data.title);e.summary.textContent=loc(data.summary);
  e.count.textContent=lang==='zh'?'第 '+(idx+1)+'／'+data.scenes.length+' 幕':'CHAPTER '+(idx+1)+' / '+data.scenes.length;
  e.progress.style.width=((idx+1)/data.scenes.length*100)+'%';
}
function stop(){epoch++;e.voice.pause();e.voice.removeAttribute('src');e.voice.load();}
function play(time=0){
  failed=false;controls();if(!opened||!sound||paused)return;
  const src=data.scenes[idx].audio?.[lang];const tag=++epoch;
  if(!src){failed=true;controls();return;}
  if(e.voice.getAttribute('src')!==src){e.voice.src=src;}
  if(time===0){try{e.voice.currentTime=0;}catch{}}
  e.voice.play().catch(()=>{if(tag===epoch&&sound&&!paused){failed=true;controls();}});
}
function paint({animate=true}={}){
  const scene=data.scenes[idx];controls();
  e.chapter.textContent=loc(scene.title);e.caption.textContent=loc(scene.caption);e.hotspot.textContent=loc(scene.label)+' +';
  e.explore.textContent=loc(scene.explore);e.explore.hidden=true;e.art.classList.remove('exploring');e.hotspot.setAttribute('aria-expanded','false');
  e.hotspot.hidden=!scene.explore;
  if(animate){
    const img=e['scene-img'];img.style.animation='none';img.src=scene.art;void img.offsetWidth;img.style.removeProperty('animation');
    e.layers.replaceChildren();
    (scene.layers??[]).forEach(({src,x,y,w},i)=>{const im=document.createElement('img');im.src=src;im.alt='';im.className='layer';im.style.left=x+'%';im.style.top=y+'%';im.style.width=w+'%';im.style.animationDelay=(i*.12+.14)+'s';e.layers.append(im);});
  }
  e.art.classList.toggle('paused',paused||!opened);stageSize();
}
function switchLanguage(){
  const shouldPlay=opened&&sound&&!paused&&!e.voice.ended;
  lang=lang==='en'?'zh':'en';try{localStorage.setItem('papercraft-daily-language',lang);}catch{}
  if(!data){controls();return;}stop();failed=false;const open=!e.explore.hidden;paint({animate:false});if(open){e.explore.hidden=false;e.art.classList.add('exploring');e.hotspot.setAttribute('aria-expanded','true');}
  if(shouldPlay&&!open)play();
}
function start(withSound){if(!data)return;idx=0;opened=true;paused=false;sound=withSound;e.opening.hidden=true;e.story.inert=false;paint();play();e.next.focus();}
function select(next){
  stop();idx=next;paused=false;failed=false;paint();play();
}
e['with-sound'].onclick=()=>start(true);e['without-sound'].onclick=()=>start(false);
e.language.onclick=e['open-language'].onclick=switchLanguage;
e.prev.onclick=()=>{if(idx>0)select(idx-1);};
e.next.onclick=()=>{if(idx<data.scenes.length-1){select(idx+1);return;}stop();opened=false;sound=false;paused=false;failed=false;idx=0;e.story.inert=true;e.opening.hidden=false;paint();e['with-sound'].focus();};
e.replay.onclick=()=>select(idx);
e.pause.onclick=()=>{paused=!paused;e.art.classList.toggle('paused',paused);if(paused){epoch++;e.voice.pause();}else if(e.explore.hidden){play(e.voice.currentTime);}controls();};
e.sound.onclick=()=>{sound=!sound;if(!sound){stop();failed=false;}else if(e.explore.hidden){play();}controls();};
e.hotspot.onclick=()=>{const open=e.explore.hidden;e.explore.hidden=!open;e.art.classList.toggle('exploring',open);e.hotspot.setAttribute('aria-expanded',String(open));e.hotspot.textContent=loc(data.scenes[idx].label)+(open?' −':' +');if(open){exploreWasPlaying=!e.voice.paused;epoch++;e.voice.pause();}else if(exploreWasPlaying&&!paused){play(e.voice.currentTime);}};
e.opening.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const a=[e['open-language'],e['with-sound'],e['without-sound']];if(event.shiftKey&&document.activeElement===a[0]){event.preventDefault();a[2].focus();}else if(!event.shiftKey&&document.activeElement===a[2]){event.preventDefault();a[0].focus();}});
(async()=>{try{const r=await fetch('story.json');if(!r.ok)throw Error(r.status);data=await r.json();if(!data?.scenes?.length)throw Error('no scenes');data.sources.forEach(v=>{const url=new URL(v.url);if(url.protocol!=='https:')return;const li=document.createElement('li'),a=document.createElement('a');a.href=url.href;a.textContent=v.title;a.rel='noopener noreferrer';a.target='_blank';li.append(a);if(v.note){li.append(' · '+v.note);}e.sources.append(li);});paint();e['with-sound'].focus();}catch(err){console.error(err);controls();e['load-error'].hidden=false;e['with-sound'].disabled=e['without-sound'].disabled=true;}})();
