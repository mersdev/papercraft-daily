// The preview and MP4 use the same narration clock and ImageGen cutouts.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', {alpha:false});
ctx.scale(canvas.width/720,canvas.height/1280);
ctx.imageSmoothingQuality='high';
ctx.textBaseline='middle';
ctx.textAlign='center';
const cream='#eadcbd', ink='#2e4e33', gold='#eebd50';
ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
const rust='#9c391e', teal='#036d61';
const art={};
const pictures='car causeway checkpoint gold coral teal timer expressway traffic-camera instagram';
const ready=Promise.all([document.fonts.load('900 92px Raleway'), ...pictures.split(' ').map(name=>{
  const img=art[name]=new Image();
  return new Promise((resolve,reject)=>{
    img.onload=resolve;
    img.onerror=reject;
    img.src='assets/'+name+(name==='instagram'?'.svg?v=carpalette2':'.webp');
  });
})]);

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
const family='px Raleway, "PingFang SC", system-ui, sans-serif';
const scale=canvas.height/1280;
function type(s,x,y,size,color=ink,max=630,weight=800,alignTop=false){
  ctx.font=weight+' '+size+family;
  const width=ctx.measureText(s).width;
  if(width>max)ctx.font=weight+' '+size*max/width+family;
  if(alignTop)y+=Math.ceil(ctx.measureText(s).actualBoundingBoxAscent*scale)/scale;
  ctx.fillStyle=color;
  ctx.fillText(s,x,y);
}

// The pipe separates the two inks in each headline line.
function headline(first,second,zh){
  const lines=[first.toUpperCase().split('|'),second.toUpperCase().split('|')];
  const size=zh?75:94;
  ctx.font='900 '+size+family;
  const width=parts=>ctx.measureText(parts.join('')).width;
  const fit=Math.min(1,608/Math.max(...lines.map(width)));
  ctx.font='900 '+size*fit+family;
  ctx.save();
  ctx.textAlign='left';
  ctx.textBaseline=zh?'middle':'alphabetic';
  lines.forEach((parts,row)=>{
    const x=(720-width(parts))/2;
    const y=zh?175+row*87:207+row*87*fit;
    ctx.fillStyle=row?ink:gold;
    ctx.fillText(parts[0],x,y);
    ctx.fillStyle=row?gold:ink;
    ctx.fillText(parts[1],x+width(parts)-ctx.measureText(parts[1]).width,y);
  });
  ctx.restore();
}

function caption(s,zh,credit,contentBottom){
  let lines=[s];
  ctx.font='700 35'+family;
  if(!zh && s.endsWith(' each minute,'))lines=[s.replace(/ each minute,$/,''),'each minute,'];
  else if(ctx.measureText(s).width>460){
    const words=s.split(zh?'':' '), join=zh?'':' ';
    let best=Infinity;
    for(let i=1;i<words.length;i++){
      const pair=[words.slice(0,i).join(join),words.slice(i).join(join)];
      if(/^[。，、？]/.test(pair[1]))continue;
      const w=Math.max(...pair.map(v=>ctx.measureText(v).width));
      if(w<best){lines=pair;best=w;}
    }
  }
  const rows=lines.map((line,i)=>({text:line,offset:i*38,size:35,max:570}));
  if(credit)rows.push({text:'('+credit+')',offset:lines.length*38+10,size:26,max:625});
  let top=Infinity,bottom=-Infinity;
  for(const row of rows){
    ctx.font='700 '+row.size+family;
    const width=ctx.measureText(row.text).width;
    if(width>row.max)ctx.font='700 '+row.size*row.max/width+family;
    const bounds=ctx.measureText(row.text);
    top=Math.min(top,row.offset-bounds.actualBoundingBoxAscent);
    bottom=Math.max(bottom,row.offset+bounds.actualBoundingBoxDescent);
  }
  const midpoint=(contentBottom+1218)/2;
  const firstBaseline=midpoint-(top+bottom)/2;
  rows.forEach(row=>type(row.text,360,firstBaseline+row.offset,row.size,ink,row.max,700));
  image('instagram',224,1233,30);
  type('PAPERCRAFT BY YING',365,1235,22,ink,268,700);
}

const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>1-(1-clamp(x))**3;
function bridge(t,tail,zh){
  const w=710;
  image('causeway',360,638,w,11);
  const labels=zh?['柔佛','新加坡']:['JOHOR','SINGAPORE'];
  type(labels[0],tail?113:108,tail?490:876,27);
  type(labels[1],tail?602:581,tail?869:380,27);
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
    image('checkpoint',602,793,165,6);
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
  ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
  const example=tr('Worked example  ·  1 car = 1 vehicle','车流示例  ·  每辆纸车代表一辆车');
  const report=tr('19 Dec 2026  ·  Singapore to Malaysia','2026 年 12 月 19 日 · 新加坡往马来西亚');
  const bridgeScene=i<5 || i>=29&&i<37 || i>=51&&i<56;
  let contentBottom;
  function title(a,b,note){
    headline(a,b,zh);
    type(note,360,900,24,ink,635,750);
    contentBottom=900+ctx.measureText(note).actualBoundingBoxDescent;
    ctx.save();
    ctx.translate(0,i>=18&&i<24?4:bridgeScene?-7:-18);
  }
  if(bridgeScene){
    if(i<5)title(tr('Cars |move.','长堤|车龙'),tr('Jam |grows?','为何|往后延？'),tr('JB Causeway  ·  One lane shown','兀兰往新山  ·  单车道示意'));
    else if(i<37)title(tr('Road |fills.','前方|堵满，'),tr('Jam |spreads.','车龙|往后延。'),tr('Two checkpoints  ·  One shared road','两个关卡，共用一条路'));
    else title(tr('More |out','车龙|怎么变短？'),tr('than |in.','离开|比新来多。'),tr('Compare arrivals and exits over the same minute','比较同一分钟内的来车和放行数量'));
    bridge(since(i<5?0:i<37?29:51),i>=29&&i<37,zh);
  }else if(i<11){
    title(tr('Woodlands |to JB','兀兰|往新山'),tr('2+ hour |alert','预警|至少两小时'),report);
    const w=534+34*clamp(since(5)/12);
    image('expressway',360,625,w,10);
    type(i<9?tr('WOODLANDS','兀兰'):tr('BKE  EXIT 10A','BKE  10A 出口'),360+w*.039,625-w*.35,37,gold,w*.46);
  }else if(i<18){
    const n=i<13?1:i===13?6:i===14?12:24;
    title(tr('How |long is','两个|小时'),tr('two |hours?','有|多久？'),report);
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
    title(i<21?tr('One |minute','关卡|的'):tr('12 |arrive.','来了| 12 辆。'),i<21?tr('at the |gate','一|分钟'):tr('8 |clear.','放行| 8 辆。'),example);
    const w=i<20?540:382+158*(1-ease(since(20)));
    image('checkpoint',360,351+w*.29,w,8);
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
      type(tally[i-20],360,842,44,rust);
    }
  }else if(i<29){
    const minute=i<25?1:i<26?2:3;
    title(tr('4 |more cars','每|分钟'),tr('every |minute','多等| 4 辆'),example);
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
    title(balanced?tr('Cars |move.','车辆|在动，'):tr('Fewer |in.','来车|减少，'),balanced?tr('Same |queue','车龙|没变？'):tr('Shorter |line.','车龙|变短。'),example);
    for(let r=0;r<2;r++){
      const n=r?8:incoming, y=404+r*99;
      type(r?tr('Out','放行'):tr('In','来车'),89,y,33);
      for(let k=0;k<n;k++){
        const p=ease((since(balanced?37:r?44:43)-k*.09)/.45);
        if(p>0)image(r?'teal':'gold',159+k*60+45*(1-p),y,57*p,2);
      }
      if(balanced||!r||i>=44)type(String(n),641,y,46,r?teal:ink);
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
    title(tr('How |long to','多久|才能'),tr('clear |12 cars?','消化积压的| 12 辆？'),tr('Example  ·  6 arrive and 8 clear each minute','示例  ·  每分钟来 6 辆，走 8 辆'));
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
    title(tr('Going |to JB?','准备|去新山？'),tr('Check |both.','先看|两条路线。'),tr('Causeway  ·  Second Link','新柔长堤  ·  马新第二通道'));
    image('traffic-camera',360,603,634+28*ease(since(56)/6),9);
    type(tr('Woodlands','兀兰'),198,870,39,i===59?ink:teal);
    type(tr('Tuas','大士'),525,870,39,i===59?teal:ink);
  }
  ctx.restore();
  const credit=(i>=5&&i<11 || i===16) ? tr('Source: ICA via The Straits Times','来源：《海峡时报》引述新加坡移民与关卡局')
    : i>=57 ? tr('Source: LTA OneMotoring','来源：陆交局 OneMotoring')
    : i>=31&&i<37 || i>=53&&i<56 ? tr('Source: US Federal Highway Administration','来源：美国联邦公路管理局')
    : '';
  caption(cues[i][zh?2:1],zh,credit,contentBottom);
  return i;
}
