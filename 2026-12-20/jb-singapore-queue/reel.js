// The preview and MP4 use the same narration clock and ImageGen cutouts.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', {alpha:false});
ctx.scale(canvas.width/720,canvas.height/1280);
ctx.imageSmoothingQuality='high';
ctx.textBaseline='middle';
ctx.textAlign='center';
ctx.fillStyle='#fdf4e9';ctx.fillRect(0,0,720,1280);
ctx.lineJoin='round';
const forest='#043a31', yellow='#fcbe36', rust='#9c391e', teal='#036d61';
const art={};
const ready=Promise.all('car causeway checkpoint gold coral teal timer expressway traffic-camera ying'.split(' ').map(name=>{
  const img=art[name]=new Image();
  img.src='assets/'+name+(name==='ying'?'.png':'.webp');
  return img.decode();
}));
const paper=ctx.createRadialGradient(340,505,80,340,505,910);
paper.addColorStop(0,'#fffaf3');
paper.addColorStop(.69,'#fdf4e9');
paper.addColorStop(1,'#f2e1c6');

function image(name,x,y,w,shadow=0){
  const im=art[name], h=w*im.height/im.width;
  if(shadow){
    ctx.shadowColor='#522f1633';
    ctx.shadowOffsetY=shadow;
    ctx.shadowBlur=shadow*1.4;
  }
  ctx.drawImage(im,x-w/2,y-h/2,w,h);
  if(shadow)ctx.shadowColor='transparent';
}
function type(s,x,y,size,color=forest,max=630,outline=false){
  const face=outline?'"Arial Rounded MT Bold", "PingFang SC", system-ui':'system-ui, "PingFang SC"';
  const weight=outline?'900 ':size<=39?'720 ':'850 ';
  ctx.font=weight+size+'px '+face;
  if(ctx.measureText(s).width>max)ctx.font=weight+size*max/ctx.measureText(s).width+'px '+face;
  if(outline){
    ctx.lineWidth=8;
    ctx.strokeStyle=forest;
    ctx.strokeText(s,x,y+4);
    ctx.strokeText(s,x,y);
  }
  ctx.fillStyle=color;
  ctx.fillText(s,x,y);
}
function caption(s,zh){
  let lines=[s];
  ctx.font='800 39px system-ui';
  if(ctx.measureText(s).width>570){
    const words=s.split(zh?'':' '), join=zh?'':' ';
    let best=Infinity;
    for(let i=1;i<words.length;i++){
      const pair=[words.slice(0,i).join(join),words.slice(i).join(join)];
      if(/^[。，、？]/.test(pair[1]))continue;
      const w=Math.max(...pair.map(v=>ctx.measureText(v).width));
      if(w<best){lines=pair;best=w;}
    }
  }
  const h=lines.length*51+34;
  ctx.fillStyle=forest;
  ctx.beginPath();ctx.roundRect(42,1068-h/2,636,h,22);ctx.fill();
  lines.forEach((line,i)=>type(line,360,1068+(i-(lines.length-1)/2)*51,39,yellow,590));
}

const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>1-(1-clamp(x))**3;
function bridge(t,tail,zh){
  const w=710;
  image('causeway',360,638,w,11);
  const labels=zh?['柔佛','新加坡']:['JOHOR','SINGAPORE'];
  type(labels[0],tail?113:108,tail?490:889,27);
  type(labels[1],tail?602:581,tail?885:380,27);
  // Contact points on the road in the original square stage.
  for(let i=4;i>=0;i--){
    const delay=tail?i*2.15:i*1.83-2.6;
    if(t<delay)continue;
    const x=77-(77-20-i*12.8)*ease((t-delay)/3.4);
    const width=w*.122, height=width*art.car.height/art.car.width;
    image('car',360+w*(x/100-.5)-width*.14,638+w*(.306-.00643*x)-height*.33,width);
  }
  if(tail){
    image('checkpoint',113,405,165,6);
    image('checkpoint',602,802,165,6);
  }
  if(t>4){
    type(zh?'↙ 车流':'↙ Cars',129,548,33,teal);
    if(t>7)type(zh?'队尾 ↗':'Queue ↗',612,tail?700:794,31,rust);
  }
}

function frame(t,zh=false){
  let i=0;
  while(i+1<cues.length&&t>=cues[i+1][0])i++;
  const since=n=>t-cues[n][0], tr=(en,cn)=>zh?cn:en;
  ctx.fillStyle=paper;ctx.fillRect(0,0,720,1280);
  image('ying',360,100,76);
  const example=tr('Worked example  ·  1 car = 1 vehicle','车流示例  ·  每辆纸车代表一辆车');
  const report=tr('The Star  ·  19 Dec 2026  ·  Morning alert','《星报》 ·  2026 年 12 月 19 日早间预警');
  function title(a,b,source){
    type(a,360,209,61,yellow,634,true);
    type(b,360,289,68,yellow,634,true);
    type(source,360,941,26,forest,635);
  }
  if(i<5 || i>=29&&i<37 || i>=51&&i<56){
    if(i<5)title(tr('Why does the jam','新柔长堤的车龙'),tr('grow backwards?','为什么往后延？'),tr('JB Causeway  ·  One lane shown','兀兰往新山  ·  单车道示意'));
    else if(i<37)title(tr('The road fills up.','前方堵满了，'),tr('The jam spreads.','车龙往后延。'),tr('Two checkpoints  ·  One shared road','两个关卡，共用一条路'));
    else title(tr('Shorter queue?','车龙怎么变短？'),tr('More out than in.','离开比新来多。'),tr('Compare arrivals and exits over the same minute','比较同一分钟内的来车和放行数量'));
    bridge(since(i<5?0:i<37?29:51),i>=29&&i<37,zh);
  }else if(i<11){
    title(tr('Woodlands to JB','兀兰往新山'),tr('2+ hour warning','预警至少两小时'),report);
    const w=534+34*clamp(since(5)/12);
    image('expressway',360,625,w,10);
    type(i<9?tr('WOODLANDS','兀兰'):tr('BKE  EXIT 10A','BKE  10A 出口'),360+w*.039,625-w*.35,37,yellow,w*.46);
  }else if(i<18){
    const n=i<13?1:i===13?6:i===14?12:24;
    title(tr('How long is','两个小时'),tr('two hours?','有多久？'),report);
    image('gold',180,415,145,5);
    type('=',295,415,52);
    image('timer',383,415,99,5);
    type(tr('5 min','5 分钟'),525,415,46);
    for(let k=0;k<n;k++){
      const [start,offset]=k===0?[11,0]:k<6?[13,1]:k<12?[14,6]:[15,12];
      const p=ease((since(start)-.09*(k-offset))/.38);
      if(p>0)image('gold',110+k%6*100+40*(1-p),527+Math.floor(k/6)*78,95*p,3);
    }
    type(n+' × 5 = '+n*5+tr(' min',' 分钟'),360,855,54);
  }else if(i<24){
    title(i<21?tr('One minute at','关卡的'):tr('12 arrive.','来了 12 辆。'),i<21?tr('the checkpoint','一分钟'):tr('8 get through.','放行 8 辆。'),example);
    const w= i<20?575:382+193*(1-ease(since(20)));
    image('checkpoint',360,344+w*.29,w,8);
    if(i<20){
      image('gold',218,791,206,6);
      type(tr('=  1 vehicle','=  1 辆车'),476,791,43);
    }else{
      for(let k=0;k<12;k++){
        const enter=ease((since(21)-Math.floor(k/4)*.52)/.54);
        const exit=k<8?ease((since(22)-Math.floor(k/4)*.85)/.65):0;
        if(enter>0&&exit<1)image(k>=8?'coral':i<22?'gold':'teal',139+k%4*147+720*(1-enter-exit),612+Math.floor(k/4)*83,135,3);
      }
      const tally=[tr('0 waiting','等候 0 辆'),tr('12 arrivals','来车 12 辆'),tr('8 through','放行 8 辆'),tr('12 − 8 = 4 waiting','12 − 8 = 4 辆等候')];
      type(tally[i-20],360,866,44,rust);
    }
  }else if(i<29){
    const minute=i<25?1:i<26?2:3;
    title(tr('4 more cars','每分钟'),tr('every minute','多等 4 辆'),example);
    type(tr('Cars still waiting','仍在排队的车辆'),360,410,34);
    for(let row=0;row<minute;row++){
      const y=516+row*132;
      type(row+1+tr(' min',' 分钟'),96,y,30);
      for(let k=0;k<4*(row+1);k++){
        const p=ease((since(24+row)-k*.08)/.38);
        if(p>0)image('coral',168+k*37,y,36*p,2);
      }
      type(4*(row+1)+'',648,y,46,rust);
    }
    type(tr('12 in − 8 out = +4 per min','每分钟来 12 辆，走 8 辆，多 4 辆'),360,879,35);
  }else if(i<47){
    const balanced=i<43, incoming=balanced?8:6;
    title(balanced?tr('Cars move.','车辆在动，'):tr('Fewer arrivals.','来车减少，'),balanced?tr('Same queue?','车龙没变？'):tr('Shorter queue.','车龙变短。'),example);
    for(let r=0;r<2;r++){
      const n=r?8:incoming, y=404+r*99;
      type(r?tr('Out','放行'):tr('In','来车'),89,y,33);
      for(let k=0;k<n;k++){
        const p=ease((since(balanced?37:r?44:43)-k*.09)/.45);
        if(p>0)image(r?'teal':'gold',159+k*60+45*(1-p),y,57*p,2);
      }
      if(balanced||!r||i>=44)type(String(n),641,y,46,r?teal:forest);
    }
    const removed=balanced?0:i<46?0:2;
    if(balanced||i>=44)type(balanced?tr('8 in − 8 out = 0 change','来 8 辆，走 8 辆，数量不变'):tr('6 in − 8 out = −2 per min','每分钟来 6 辆，走 8 辆，少 2 辆'),360,601,36);
    // Four pairs of cars swap out, keeping both rows exactly six cars long.
    const slide=balanced?4*clamp(since(39)/8):0;
    for(let row=0;row<2;row++){
      ctx.save();ctx.beginPath();ctx.rect(59,640,602,160);ctx.clip();
      for(let k=0;k<10;k++){
        const pos=k-slide;
        if(pos< -1||pos>=6||(!balanced&&k>=6-removed/2))continue;
        image(k<(balanced?6:2)?'coral':'gold',110+pos*100,680+row*72,94,3);
      }
      ctx.restore();
    }
    type((12-removed)+tr(' waiting',' 辆等候'),360,860,53,rust);
  }else if(i<51){
    title(tr('How long to','多久才能'),tr('clear 12 cars?','消化积压的 12 辆？'),tr('Example  ·  6 arrive and 8 clear each minute','示例  ·  每分钟来 6 辆，走 8 辆'));
    const minute=i===47?1:i===48?2+Math.min(3,Math.floor(since(48)/.98)):6;
    for(let m=0;m<=minute;m++){
      const y=395+m*66;
      type(m+tr(' min',' 分钟'),88,y,28);
      for(let k=0;k<12-2*m;k++)image('coral',165+k*37,y,36,1);
      type(String(12-2*m),640,y,39,m===6?teal:rust);
    }
    if(minute<4){
      type(tr('Each minute','每分钟'),210,713,34);
      type('−2',362,713,49,rust);
      image('coral',459,713,100,4);image('coral',566,713,100,4);
    }
    type(minute<6?tr('Cars still waiting','仍在排队的车辆'):tr('12 ÷ 2 = 6 minutes','12 ÷ 2 = 6 分钟'),360,863,48);
  }else{
    title(tr('Going to JB?','准备去新山？'),tr('Check both routes.','先看两条路线。'),tr('LTA OneMotoring  ·  Traffic Cameras','LTA OneMotoring  ·  交通镜头'));
    image('traffic-camera',360,603,634+28*ease(since(56)/6),9);
    type(tr('Woodlands','兀兰'),198,870,39,i===59?forest:teal);
    type(tr('Tuas','大士'),525,870,39,i===59?teal:forest);
  }
  caption(cues[i][zh?2:1],zh);
  return i;
}
