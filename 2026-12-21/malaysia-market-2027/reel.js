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
const cuts=[
['GDP |up.','Market |down?','经济|增长','股市|却跌？'],
['A |busy','paper |port','繁忙的|港口','货物|上岸'],
['What’s a |slice','of it |worth?','一小份|船','值|多少钱？'],
['Same |quarter.','Two |measures.','同一个|季度','两把|尺'],
['GDP |rose','year on |year','实际产出|增加','比|去年同期'],
['KLCI |fell','quarter on |quarter','富时综指|走低','比|上一季'],
['Output |isn’t','a share |price','经济|产出','不是|股价'],
['Don’t |subtract','the two |rates','两种|变化率','不能|直接相减'],
['Foreign |money','left |stocks','外资|净卖出','大马|股票'],
['Foreign |money','bought |bonds','外资|净买入','大马|债券'],
['Two |holds.','Two |directions.','两个|货舱','两个|方向'],
['Where did |it','actually |go?','资金|流向','哪个|市场？'],
['More |IPOs.','More |returns?','新股|多了','回报|也多？'],
['Offer |price.','First |close.','招股|价格','首日|收盘'],
['Compare |the','same |period','持有|时间','要用|同一段'],
['First day |isn’t','the first |months','首日|表现','不等于|几个月'],
['December |review:','open the |index','十二月|检讨','打开|综指'],
['Thirty |becomes','fifty |stocks','三十只|变成','五十只|成分股'],
['Half |now.','Half in |June.','先纳入|一半','另一半|在六月'],
['A |wider','market |lens','综指|覆盖','更广的|市场'],
['A |wider net.','Not a |price call.','范围|扩大','不代表|会上涨'],
['The 2027 |GDP','growth |outlook','二零二七年|大马','经济增长|预测'],
['A |forecast','for |what?','这项|预测','说的|是什么？'],
['What actually |changed?','Check the |driver.','究竟|变了什么？','先看|是哪一项']
];
function frame(t,zh=false){
  family=zh?chinese:english;
  const cues=timelines[+zh];
  let i=0;
  while(i+1<cues.length&&t>=cues[i+1][0])i++;
  const s=cues[i][2], dt=t-cues.find(c=>c[2]===s)[0];
  const tr=(a,b)=>zh?b:a;
  ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
  const [a,b,c,d]=cuts[s];
  headline(tr(a,c),tr(b,d),zh);
  const ivory='#fff1ce', pale='#f5e6c8', coral='#d47751', leaf='#8aa67b';
  const txt=(v,x,y,size,fg=ink,max=500)=>type(v,x,y,size,fg,max,900);
  const paper=(x,y,w,h,color=ivory,light='#dbba79')=>tile(x,y,w,h,color,light,Math.min(24,h*.19));
  const labels=(a,b)=>tr(a,b);
  const p=ease(dt/.78), shift=(1-p)*25;
  const line=(points,color=ink,width=12)=>{ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()};
  const circle=(x,y,r,c)=>{ctx.beginPath();ctx.fillStyle=c;ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()};
  const arrow=(x,y,dir,col)=>{
    ctx.save();ctx.translate(x,y);ctx.rotate(dir*Math.PI/180);
    poly([[-100,-25],[6,-25],[6,-64],[99,0],[6,64],[6,25],[-100,25]],col);
    poly([[-100,16],[6,16],[6,25],[-100,25]],'#5d452045');
    ctx.restore();
  };
  const note = [
    tr('Malaysia · Q3 2026','马来西亚 · 2026年第三季'),'', '',tr('Malaysia · Q3 2026','马来西亚 · 2026年第三季'),
    tr('Q3 2026 vs Q3 2025','2026年第三季 对比 2025年第三季'),tr('Q3 2026 vs Q2 2026','2026年第三季 对比 2026年第二季'),'','',
    tr('Foreign equity flows · Q3 2026','外资股票流向 · 2026年第三季'),tr('Foreign debt flows · Q3 2026','外资债券流向 · 2026年第三季'),'','','','','','',
    tr('21 December 2026','2026年12月21日'),tr('One tile per constituent','每张纸卡代表一只成分股'),
    tr('Share of the additions’ final weights','占新增成分股最终权重的比例'),
    tr('Main Market capitalisation covered','占主板总市值的比例'),'',
    tr('Ministry of Finance projection','财政部预测'),'',''
  ][s];
  const credit = s===3?'DOSM · Bank Negara Malaysia':s===4?'DOSM':(s===5||s===8||s===9)?'Bank Negara Malaysia':s>=16&&s<=19?'FTSE Russell · Bursa Malaysia':s===21?tr('Malaysia Ministry of Finance','马来西亚财政部'):'';
  switch(s){
    case 0:
      image('boat',360,583+6*Math.sin(dt*2.3),488,7);
      break;
    case 1: // Port crane and goods, not the previous frame's boat.
      line([[101,754],[620,754]],ink,16);
      line([[181,738],[181,464],[495,464]],ink,18);
      line([[187,585],[314,464]],leaf,12);
      line([[454,470],[454,543+shift]],ink,8);
      for(let j=0;j<3;j++)paper(235+112*j,673,99,67,[teal,coral,gold][j],ivory);
      paper(397,545+shift,114,79,gold,'#ffdf8a');
      break;
    case 2: // Folded ownership certificate and detachable piece.
      paper(90,438,468,322,ink,leaf);
      for(let j=0;j<3;j++)line([[127,540+37*j],[400,540+37*j]],leaf,7);
      txt(tr('Share','股份'),254,493,46,ivory);
      paper(436+shift,581,182,134,gold,ivory);
      txt('?',526+shift,644,74);
      break;
    case 3: // Two tick-mark rulers in opposite directions.
      for(let j=0;j<2;j++){
        ctx.save();ctx.translate(360,516+j*135);ctx.rotate((j?-1:1)*.11);
        paper(-237,-43,474,82,j?teal:gold,ivory);
        for(let k=0;k<11;k++)line([[-207+k*39,16],[-207+k*39,k%2?3:-12]],j?ivory:ink,4);
        ctx.restore();
      }
      break;
    case 4: // Measured GDP on a stamped green parcel.
      paper(121,478+shift,478,255,ink,leaf);
      txt('+5.5%',360,581+shift,105,ivory,426);
      txt(tr('Real GDP','实际GDP'),360,682+shift,42,ivory);
      break;
    case 5: // Falling folded arrow, no invented price series.
      arrow(349,571+shift,28,rust);
      txt('−0.8%',360,737,92,rust);
      break;
    case 6: // Factory output on left, tags on right.
      poly([[89,701],[89,507],[180,552],[180,498],[270,548],[270,601],[312,601],[312,701]],teal);
      for(let k=0;k<3;k++)paper(108+k*60,624,39,39,pale);
      for(let k=0;k<2;k++){
        paper(438,493+111*k,168,81,k?ink:coral,leaf);
        circle(456,531+111*k,8,pale);
      }
      txt(tr('Output','产出'),197,762,37);
      txt(tr('Share prices','股价'),523,762,37);
      break;
    case 7: // Crossed operations, plain typography as paper placards.
      paper(77,523,221,120,pale);
      paper(422,523,221,120,pale);
      txt('+5.5%',187,585,64);
      txt('−0.8%',532,585,64,rust);
      circle(360,582,50,rust);txt('×',360,579,80,ivory);
      break;
    case 8: // Stock ticket leaves exchange envelope.
      paper(108,569,285,158,rust,'#df9779');
      poly([[108,572],[252,662],[393,572],[393,707],[108,707]],'#ab4a2c');
      paper(307+shift,492,246,95,pale);
      txt(tr('Shares','股票'),427+shift,541,45);
      arrow(479,690,0,rust);
      break;
    case 9: // Folded bonds are stacked under an inward arrow.
      for(let k=0;k<4;k++)paper(199+22*k,679-k*36,281,96,teal,k%2?leaf:ivory);
      txt(tr('Bonds','债券'),408,612,41,ivory);
      arrow(360,442+shift,90,ink);
      break;
    case 10: // Two cargo chutes load and unload.
      poly([[118,533],[615,533],[563,733],[172,733]],ink);
      poly([[144,555],[347,555],[347,704],[183,704]],pale);
      poly([[374,555],[591,555],[545,704],[374,704]],pale);
      arrow(241,622,-90,rust);arrow(469,622,90,teal);
      break;
    case 11: // Folded wayfinding signposts.
      line([[360,467],[360,747]],ink,22);
      paper(105,481,251,75,coral,ivory);
      paper(364,585,252,75,teal,leaf);
      txt(tr('Stocks','股票'),223,520,35,ivory,215);
      txt(tr('Bonds','债券'),486,623,35,ivory,215);
      break;
    case 12: // Listing calendar with paper appointment tabs.
      paper(138,438+shift,445,321,pale);
      paper(138,438+shift,445,65,ink,leaf);
      for(let k=0;k<12;k++)paper(178+(k%4)*93,539+Math.floor(k/4)*61+shift,56,38,k%3?gold:coral,ivory);
      break;
    case 13: // Two swing tags and live labels.
      for(let j=0;j<2;j++){
        const x=101+290*j;
        circle(x+110,471,13,ink);line([[x+110,478],[x+110,523]],ink,7);
        paper(x,518+shift,229,193,j?ink:coral,ivory);
        txt(j?tr('First-day close','首日收盘'):tr('Offer price','招股价'),x+114,618+shift,39,ivory,201);
      }
      break;
    case 14: // Equal comparison windows with independently marked ends.
      for(let j=0;j<2;j++){
        txt(j?'B':'A',115,541+j*114,44);
        line([[168,541+j*114],[595,541+j*114]],j?teal:coral,13);
        circle(174,541+j*114,18,ink);circle(587,541+j*114,18,ink);
      }
      line([[174,731],[587,731]],ink,4);
      txt(tr('Same holding period','相同持有期'),381,777,33);
      break;
    case 15: // Different time windows, not different performance values.
      paper(93,526,225,140,gold,ivory);
      txt(tr('Day one','第一天'),206,593,44);
      paper(365,474,249,245,ink,leaf);
      for(let k=0;k<3;k++)paper(390+68*k,508,48,41,leaf,ivory);
      txt(tr('Months','几个月'),491,634,47,ivory);
      break;
    case 16: // Benchmark dossier opens.
      paper(137,461,459,276,gold,ivory);paper(159,443,342,228-shift,ink,leaf);
      txt('KLCI',330,548,79,ivory);
      break;
    case 17: // Count paper constituents, distinguish the 20 additions.
      for(let k=0;k<50;k++){
        const f=k<30?1:ease((dt-.22-(k-30)*.033)/.31);
        if(!f)continue;
        ctx.globalAlpha=f;
        seat(74+(k%10)*57,384+Math.floor(k/10)*67,k>=30,18*(1-f));
      }
      ctx.globalAlpha=1;
      txt('30  →  50',360,795,75);
      break;
    case 18: // Two folded pieces of each new weight, arriving in phases.
      paper(130,517,219,186,gold,ivory);paper(370,517,219,186,teal,leaf);
      txt('50%',238,610,61);txt('50%',480,610,61,ivory);
      txt(tr('Dec 2026','2026年12月'),238,753,31);
      txt(tr('Jun 2027','2027年6月'),480,753,31);
      break;
    case 19: // Coverage bars, not index returns.
      for(const [j,n] of [58.8,70.5].entries()){
        paper(78,495+j*128,536,56,'#d4bd8e',pale);
        paper(78,495+j*128,536*n/100,56,j?teal:ink,leaf);
        txt(n+'%',554,523+j*128,37);
      }
      break;
    case 20: // Compass with no predetermined up/down direction.
      circle(360,612,162,'#b19a6c');circle(360,599,161,ink);circle(360,599,129,pale);
      poly([[245,675],[361,468],[388,574],[474,526],[360,713],[329,620]],gold);
      circle(360,599,19,ink);
      break;
    case 21: // Forecast range in its own focal plate.
      paper(86,478,548,219,ink,leaf);
      txt('4.2%–5.2%',360,576,79,ivory,484);
      txt(tr('2027 GDP forecast','2027年GDP预测'),360,653,35,ivory,456);
      break;
    case 22: // Two types of forecast, only the GDP is supplied.
      paper(91,508,238,206,teal,leaf);
      paper(389,508,238,206,'#e2c58d',pale);
      txt('GDP',210,570,51,ivory);txt('✓',210,644,61,ivory);
      txt(tr('Stock return','股市回报'),508,570,35);txt('?',508,644,66,rust);
      break;
    case 23: // Three questions on a folded checklist.
      for(const [k,v] of [tr('Company earnings','企业盈利'),tr('Money flows','资金流向'),tr('Index membership','成分股名单')].entries()){
        paper(112,432+k*117,499,91,k===1?ink:gold,k===1?leaf:ivory);
        circle(159,473+k*117,14,k===1?ivory:ink);
        txt(v,378,479+k*117,39,k===1?ivory:ink,396);
      }
      break;
  }
  if(note)type(note,360,895,27,ink,635,750);
  caption(cues[i][1],zh,credit,note?904:870);
  return i;
}
