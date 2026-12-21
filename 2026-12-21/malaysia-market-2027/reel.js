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
const pictures='boat instagram';
const ready=Promise.all([document.fonts.load('900 92px Raleway'),
  document.fonts.load('900 75px "Noto Sans SC"','中文'),
  document.fonts.load('700 35px "Noto Sans SC"','中文'),
  ...pictures.split(' ').map(name=>{
  const img=art[name]=new Image();
  return new Promise((resolve,reject)=>{
    img.onload=resolve;
    img.onerror=reject;
    img.src='assets/'+name+(name==='instagram'?'.svg':'.webp');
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
const english='px Raleway, system-ui, sans-serif';
const chinese='px "Noto Sans SC", "PingFang SC", "Noto Sans CJK SC", sans-serif';
let family=english;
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
  if(ctx.measureText(s).width>460){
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
  family=english;
  type('PAPERCRAFT BY YING',365,1235,22,ink,268,700);
}

const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>1-(1-clamp(x))**3;


function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function tile(x,y,w,h,c,light,fold=12){
  poly([[x+3,y+7],[x+w+4,y+7],[x+w+4,y+h+7],[x+3,y+h+7]],'#5d452024');
  poly([[x,y],[x+w-fold,y],[x+w,y+fold],[x+w,y+h],[x,y+h]],c);
  poly([[x+w-fold,y],[x+w,y+fold],[x+w-fold,y+fold]],light);
}
function seat(x,y,newSeat,shift){
  y+=shift;
  tile(x,y,45,45,newSeat?gold:ink,newSeat?'#ffe5a0':'#8aa67b',9);
  poly([[x,y+34],[x+45,y+34],[x+45,y+45],[x,y+45]],newSeat?'#c89439':'#203928');
}
function frame(t,zh=false){
  family=zh?chinese:english;
  const cues=timelines[+zh];let i=0;
  while(i+1<cues.length && t>=cues[i+1][0])i++;
  const scene=cues[i][2], begin=cues.find(c=>c[2]===scene)[0], dt=t-begin;
  const tr=(a,b)=>zh?b:a;
  const head=(a,b,c,d)=>headline(tr(a,c),tr(b,d),zh);
  ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
  let credit='',note='';
  if(scene===0){
    head('GDP |up.','Market |down?','经济|增长','股市|却跌？');
    image('boat',360,587+7*Math.sin(dt*2.4),494,9);
    note=tr('Malaysia  ·  Q3 2026','马来西亚  ·  2026年第三季');
  }else if(scene===1){
    head('Two |numbers.','Two |measures.','两个|数字','两种|衡量');
    const g=ease(dt/.8), k=ease((dt-1)/.8);
    tile(72,453+34*(1-g),264,306,ink,'#8aa67b',30);
    tile(384,453+34*(1-k),264,306,'#9c391e','#e0a68b',30);
    type('+5.5%',204,557+34*(1-g),65,'#fff1ce',230,900);
    type('−0.8%',516,557+34*(1-k),65,'#fff1ce',230,900);
    type(tr('GDP','实际GDP'),204,654,35,'#fff1ce',220);
    type('KLCI',516,654,35,'#fff1ce',220);
    type(tr('Year on year','同比'),204,705,26,'#fff1ce',220);
    type(tr('Quarter on quarter','环比'),516,705,26,'#fff1ce',220);
    note=tr('Malaysia  ·  Q3 2026','马来西亚  ·  2026年第三季');
    credit='DOSM · Bank Negara Malaysia';
  }else if(scene===2){
    head('Where did |the','money |go?','外资|去了','哪个|市场？');
    const f=20*Math.sin(dt*2)*Math.exp(-dt/8);
    tile(70,446,268,331,'#9c391e','#e0a68b',25);tile(382,446,268,331,ink,'#8aa67b',25);
    type(tr('Stocks','股票'),204,502,47,'#fff1ce');type(tr('Bonds','债券'),516,502,47,'#fff1ce');
    const arrow=(x,y,dir)=>poly([[x-19,y-dir*49],[x+19,y-dir*49],[x+19,y+dir*10],[x+47,y+dir*10],[x,y+dir*58],[x-47,y+dir*10],[x-19,y+dir*10]],gold);
    arrow(204,617+f,1);arrow(516,617-f,-1);
    type(tr('Net outflow','净流出'),204,733,30,'#fff1ce');type(tr('Net buying','净买入'),516,733,30,'#fff1ce');
    note=tr('Foreign flows  ·  Q3 2026','外资流向  ·  2026年第三季');credit='Bank Negara Malaysia';
  }else if(scene===3){
    head('New |listings.','Same |returns?','新股|上市','回报|会一样？');
    const f=ease(dt/1.1);
    tile(94,445,310,303,'#ce754b','#ffbe99',34);
    tile(320+(1-f)*85,559,310,270,ink,'#8aa67b',34);
    type(tr('Offer price','招股价'),249,522,42,'#fff1ce',290);
    type(tr('Later price','之后的股价'),475+(1-f)*85,686,42,'#fff1ce',272);
    note=tr('Listing count is not investor return','上市数量不等于投资回报');
  }else if(scene===4){
    head('The |KLCI','gets |bigger','富时|综指','扩大|阵容');
    for(let k=0;k<50;k++){
      const first=k<30,f=first?1:ease((dt-.35-(k-30)*.044)/.65);
      if(!f)continue;
      ctx.globalAlpha=f;
      seat(63+(k%10)*57,381+Math.floor(k/10)*69,!first,38*(1-f));
    }
    ctx.globalAlpha=1;
    type('30  →  50',360,803,72,ink,568,900);
    note=tr('Constituents  ·  21 Dec 2026','成分股数量  ·  2026年12月21日');credit='FTSE Russell · Bursa Malaysia';
  }else{
    head('What |to','watch |next','二零二七|年','接着|看什么？');
    tile(83,432,554,214,ink,'#8aa67b',34);
    type('4.2%–5.2%',360,515,79,'#fff1ce',472,900);
    type(tr('2027 GDP projection','2027年经济增长预测'),360,601,34,'#fff1ce');
    ['Earnings','Flows','Weights'].forEach((s,j)=>{
      tile(68+199*j,721,185,88,j===1?ink:gold,j===1?'#8aa67b':'#ffdda0',15);
      type(tr(s,['盈利','资金','权重'][j]),160+199*j,766,31,j===1?'#fff1ce':ink,164,900);
    });
    note=tr('GDP projection, not a stock forecast','经济增长预测，不是股市回报预测');credit=tr('Malaysia Ministry of Finance','马来西亚财政部');
  }
  if(note)type(note,360,895,27,ink,635,750);
  caption(cues[i][1],zh,credit,note?904:887);
  return i;
}
