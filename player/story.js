'use strict';
const $=id=>document.getElementById(id);
const e=Object.fromEntries(['story','brand','language','sound','progress','count','chapter','art','scene-img','layers','hotspot','explore','caption','prev','pause','replay','next','media-note','source-label','sources','opening','series','title','summary','open-language','with-sound','without-sound','load-error','voice'].map(id=>[id,$(id)]));
const t={en:{brand:'PAPERCRAFT BY',series:'PAPERCRAFT BY YING',sound:'Sound on',mute:'Sound off',lang:'中文',langFull:'切换至中文',start:'Play with sound',silent:'Continue without sound',prev:'Previous',pause:'Pause',resume:'Resume',replay:'Replay',next:'Next',finish:'Back to start',sources:'Sources and notes',unavailable:'Narration did not load. Captions are still available.',error:'This story could not load. Try refreshing.'},zh:{brand:'萦纸间',series:'萦纸间',sound:'有声',mute:'静音',lang:'EN',langFull:'Switch to English',start:'开启声音播放',silent:'静音继续',prev:'上一章',pause:'暂停',resume:'继续',replay:'重播',next:'下一章',finish:'回到开始',sources:'资料来源与说明',unavailable:'旁白未能加载，仍可阅读字幕。',error:'这篇故事未能加载。请刷新页面。'}};
let lang='en', data=null, idx=0, opened=false, sound=false, paused=false, epoch=0, failed=false;
let elapsed=0, previous=0, lastCue=-2, elements=[], choice=-1;
const el=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
const visual=el('div','reel-visual');visual.hidden=true;visual.setAttribute('aria-hidden','true');e.art.append(visual);
const lab=el('section','reel-lab');lab.hidden=true;lab.id='chapter-lab';lab.setAttribute('aria-labelledby','lab-prompt');
const labRow=el('div','lab-row'),labPrompt=el('h2','lab-prompt'),labExit=el('button','lab-exit');labPrompt.id='lab-prompt';labExit.type='button';
const labChoices=el('div','lab-options'),labResponse=el('p','lab-response');labResponse.setAttribute('role','status');
labRow.append(labPrompt,labExit);lab.append(labRow,labChoices,labResponse);e.caption.after(lab);
labExit.onclick=()=>{e.hotspot.click();e.hotspot.focus({preventScroll:true});};
const words=()=>lang==='zh'?{try:'点一下试试',back:'回到故事',pick:'选一个，看看画面怎么变。'}:{try:'Try it',back:'Back to story',pick:'Pick one to change the scene.'};
const version=document.currentScript?.dataset.storyRev;
const marker=document.createElement('div');marker.className='motion-note';marker.hidden=true;marker.setAttribute('aria-hidden','true');e.art.append(marker);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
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
  document.title=loc(data.title)+' | '+a.series;e.title.textContent=loc(data.hook??data.title);e.summary.textContent=loc(data.summary);
  e.count.textContent=lang==='zh'?'第 '+(idx+1)+'／'+data.scenes.length+' 幕':'CHAPTER '+(idx+1)+' / '+data.scenes.length;
  e.progress.style.width=((idx+1)/data.scenes.length*100)+'%';
}
function stop(){epoch++;e.voice.pause();e.voice.removeAttribute('src');e.voice.load();}
const cueTime=(scene,key)=>loc(scene.motionTimes?.[key])||0;
function play(){
  failed=false;controls();if(!opened||!sound||paused||!e.explore.hidden)return;
  const src=data.scenes[idx].audio?.[lang], tag=++epoch;
  if(!src){failed=true;controls();return;}
  if(elapsed>=(loc(data.scenes[idx].duration)||Infinity))return;
  if(e.voice.getAttribute('src')!==src)e.voice.src=src;
  const seek=()=>{if(tag===epoch&&e.voice.getAttribute('src')===src&&Math.abs(e.voice.currentTime-elapsed)>.15)e.voice.currentTime=Math.min(elapsed,e.voice.duration||elapsed);};
  if(e.voice.readyState>=1)seek();else e.voice.addEventListener('loadedmetadata',seek,{once:true});
  e.voice.play().catch(()=>{if(tag===epoch&&sound&&!paused){failed=true;controls();}});
}
function pauseVoice(){e.voice.pause();}
function tick(now){
  const delta=previous?Math.min(.25,(now-previous)/1000):0;
  previous=now;
  if(opened&&!paused&&e.explore.hidden){
    if(sound&&!failed&&e.voice.hasAttribute('src')){
      if(e.voice.readyState>=1)elapsed=e.voice.currentTime;
    }else elapsed+=delta;
    sync();
  }
  requestAnimationFrame(tick);
}
function sync(){
  if(!data)return;
  const scene=data.scenes[idx], beats=loc(scene.cues);
  const end=loc(scene.duration)||0;if(end)elapsed=Math.min(elapsed,end);
  let active=0;if(beats?.length){
    while(active<beats.length-1 && elapsed>=beats[active+1].at)active++;
  }
  if(lastCue!==active){
    const txt=beats?.[active]?.text??loc(scene.caption);
    e.caption.textContent=txt;
    e.caption.classList.remove('cue-in');void e.caption.offsetWidth;if(opened&&!paused)e.caption.classList.add('cue-in');
    e.art.dataset.beat=String(active);
    lastCue=active;
  }
  let lastNote=null,noteAt=-1;
  for(const note of scene.notes??[]){
    const at=cueTime(scene,note.key);
    if(elapsed>=at&&at>=noteAt){lastNote=note;noteAt=at;}
  }
  const note=lastNote&&opened&&e.explore.hidden?loc(lastNote.label):'';
  marker.hidden=!note;
  if(marker.textContent!==note){
    marker.textContent=note;marker.classList.remove('note-in');void marker.offsetWidth;marker.classList.add('note-in');
  }
  for(const {im,layer} of elements){
    const start=cueTime(scene,layer.on)+ (layer.delay||0);
    let p=Math.min(1,Math.max(0,(elapsed-start)/(layer.seconds||.42)));
    if(motion.matches)p=elapsed>=start?1:0;
    im.style.opacity=layer.from ? (elapsed>=start?Math.min(1,.3+p*4):0) : p;
    if(layer.from){
      const ease=p*p*(3-2*p);
      im.style.left=(layer.from[0]+(layer.x-layer.from[0])*ease)+'%';
      im.style.top=(layer.from[1]+(layer.y-layer.from[1])*ease)+'%';
    }
  }
}
function paint({animate=true,keepExplore=false}={}){
  const scene=data.scenes[idx];controls();
  e.chapter.textContent=loc(scene.title);
  e.explore.textContent=loc(scene.explore);
  if(!keepExplore){e.explore.hidden=true;choice=-1;}
  e.art.classList.toggle('exploring',!e.explore.hidden);
  e.hotspot.setAttribute('aria-expanded',String(!e.explore.hidden));
  e.hotspot.textContent=scene.interaction?words().try+(e.explore.hidden?' +':' −'):loc(scene.label)+(e.explore.hidden?' +':' −');
  e.hotspot.setAttribute('aria-label',scene.interaction?words().try+': '+loc(scene.interaction.prompt):e.hotspot.textContent);
  if(scene.interaction)e.hotspot.setAttribute('aria-controls','chapter-lab');
  e.hotspot.hidden=!scene.explore;
  if(animate){
    const img=e['scene-img'];img.style.animation='none';img.src=scene.art;void img.offsetWidth;img.style.removeProperty('animation');
    e.layers.replaceChildren();
    elements=(scene.layers??[]).map(layer=>{
      const {src,x,y,w,kind}=layer, im=document.createElement('img');
      im.src=src;im.alt='';im.className='layer '+(kind||'');im.style.left=x+'%';im.style.top=y+'%';im.style.width=w+'%';
      e.layers.append(im);return {im,layer};
    });
  }
  e.art.classList.toggle('paused',paused||!opened||!e.explore.hidden);stageSize();lastCue=-2;sync();paintLab(true);
}
function switchLanguage(){
  const open=!e.explore.hidden;stop();lang=lang==='en'?'zh':'en';
  try{localStorage.setItem('papercraft-daily-language',lang);}catch{}
  if(!data){controls();return;}
  elapsed=0;failed=false;paint({animate:false,keepExplore:open});play();
}
function start(withSound){if(!data)return;idx=0;elapsed=0;opened=true;paused=false;sound=withSound;e.opening.hidden=true;e.story.inert=false;paint();play();e.next.focus({preventScroll:true});}
function select(next){stop();idx=next;elapsed=0;paused=false;failed=false;paint();play();}
e['with-sound'].onclick=()=>start(true);e['without-sound'].onclick=()=>start(false);
e.language.onclick=e['open-language'].onclick=switchLanguage;
e.prev.onclick=()=>{if(idx>0)select(idx-1);};
e.next.onclick=()=>{if(idx<data.scenes.length-1){select(idx+1);return;}stop();opened=false;sound=false;paused=false;failed=false;idx=0;elapsed=0;e.story.inert=true;e.opening.hidden=false;paint();e['with-sound'].focus();};
e.replay.onclick=()=>select(idx);
e.pause.onclick=()=>{paused=!paused;e.art.classList.toggle('paused',paused||!e.explore.hidden);if(paused)pauseVoice();else if(e.explore.hidden&&!e.voice.ended)play();controls();};
e.sound.onclick=()=>{sound=!sound;if(!sound){if(e.voice.readyState>=1)elapsed=e.voice.currentTime;stop();failed=false;}else if(e.explore.hidden){play();}controls();};
function paintLab(reset=false){
  const scene=data.scenes[idx], demo=scene.interaction, open=Boolean(demo&&!e.explore.hidden);
  e.explore.classList.toggle('interactive-context',Boolean(demo));
  e.art.classList.toggle('lab-open',open);
  lab.hidden=!open;
  if(!open){
    visual.hidden=true;visual.replaceChildren();return;
  }
  labPrompt.textContent=loc(demo.prompt);labExit.textContent=words().back;
  if(reset||labChoices.children.length!==demo.options.length){
    labChoices.replaceChildren();
    demo.options.forEach((o,i)=>{
      const b=el('button','lab-choice');b.type='button';b.textContent=loc(o.label);
      b.onclick=()=>{choice=i;paintLab(false);};labChoices.append(b);
    });
  }
  Array.from(labChoices.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===choice)));
  const selected=demo.options[choice];
  labResponse.textContent=selected?loc(selected.explain):words().pick;
  visual.replaceChildren();visual.hidden=!selected;
  if(!selected)return;
  const result=el('strong','lab-result');result.textContent=loc(selected.headline);visual.append(result);
  if(demo.mode==='focus'){
    const target=el('i','paper-target');target.style.left=selected.marks[0]+'%';target.style.top=selected.marks[1]+'%';visual.append(target);
  }
  if(demo.mode==='bar'){
    const chart=el('div','paper-chart');
    const max=Math.max(...demo.options.flatMap(o=>o.marks));
    for(const [i,n] of selected.marks.entries()){
      const lane=el('div','chart-lane'),fill=el('span','chart-fill');
      fill.style.setProperty('--amount',(n/max*100)+'%');fill.style.setProperty('--order',String(i));
      if(demo.rowLabels){
        lane.dataset.count=n+' '+loc(demo.rowLabels)[i];
        fill.style.setProperty('--car-width',(100/n)+'%');
        fill.style.setProperty('--ratio',String(n*1.8));
      }
      fill.textContent=String(n);lane.append(fill);chart.append(lane);
    }
    visual.append(chart);
  }
  if(demo.mode==='queue'){
    for(let i=0;i<selected.marks[0];i++){
      const x=26+i*13, car=el('img','layer road-car demo-car');car.src='assets/car.webp';car.alt='';
      car.style.left=x+'%';car.style.top=(80.6-.643*x)+'%';car.style.width='10.7%';car.style.setProperty('--row',String(i));
      visual.append(car);
    }
  }
}
e.hotspot.onclick=()=>{
  const open=e.explore.hidden, scene=data.scenes[idx], demo=scene.interaction;
  e.explore.hidden=!open;e.art.classList.toggle('exploring',open);e.art.classList.toggle('paused',open||paused);
  e.hotspot.setAttribute('aria-expanded',String(open));
  e.hotspot.textContent=(demo?words().try:loc(scene.label))+(open?' −':' +');
  if(open)pauseVoice();else if(!e.voice.ended)play();sync();paintLab(true);
  if(demo&&open)labChoices.firstElementChild?.focus({preventScroll:true});
};
lab.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();labExit.click();}});
requestAnimationFrame(tick);
e.opening.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const a=[e['open-language'],e['with-sound'],e['without-sound']];if(event.shiftKey&&document.activeElement===a[0]){event.preventDefault();a[2].focus();}else if(!event.shiftKey&&document.activeElement===a[2]){event.preventDefault();a[0].focus();}});
(async()=>{try{const r=await fetch('story.json'+(version?'?v='+encodeURIComponent(version):''));if(!r.ok)throw Error(r.status);data=await r.json();if(!data?.scenes?.length)throw Error('no scenes');data.sources.forEach(v=>{const url=new URL(v.url);if(url.protocol!=='https:')return;const li=document.createElement('li'),a=document.createElement('a');a.href=url.href;a.textContent=v.title;a.rel='noopener noreferrer';a.target='_blank';li.append(a);if(v.note){li.append(' · '+v.note);}e.sources.append(li);});paint();e['with-sound'].focus();}catch(err){console.error(err);controls();e['load-error'].hidden=false;e['with-sound'].disabled=e['without-sound'].disabled=true;}})();
