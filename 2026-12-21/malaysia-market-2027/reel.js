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
const pictures=[...Array.from({length:24},(_,i)=>'shot-'+String(i).padStart(2,'0')),'instagram'].join(' ');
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

function image(name,x,y,w,shadow=0,maxH=Infinity){
  const im=art[name]; w=Math.min(w,maxH*im.width/im.height); const h=w*im.height/im.width;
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


const shots=[
 ['Buy |now?','Or |wait?','现在|买马股？','还是|再等等？','Malaysia stocks · 2027','2027年 · 大马股市'],
 ['What if it |falls','after you |buy?','一买|就跌','怎么办|？'],
 ['GDP |up.','Market |down.','经济|增长','马股|却跌','Malaysia · Q3 2026','大马 · 2026年第三季','DOSM · Bank Negara Malaysia'],
 ['Real GDP |rose','year on |year','实际产出|增加','比|去年同期','+5.5% · Real GDP, year on year','+5.5% · 实际GDP同比','DOSM · Q3 2026'],
 ['KLCI |fell','from last |quarter','富时综指|走低','比|上一季','−0.8% · KLCI, quarter on quarter','−0.8% · 富时综指环比','Bank Negara Malaysia · Q3 2026'],
 ['Different |things.','Different |clocks.','不同的|指标','不同的|时段'],
 ['More |sales.','Not a higher |price.','生意|更好了','价格|未必更高'],
 ['Follow |the','actual |money','别只|看标题','看钱|去了哪里'],
 ['Foreigners |sold','Malaysian |shares','外资|净卖出','大马|股票','Q3 2026 · Foreign net equity selling','2026年第三季 · 外资股票净卖出','Bank Negara Malaysia'],
 ['They |bought','Malaysian |debt','外资|净买入','大马|债券','Q3 2026 · Foreign net debt purchases','2026年第三季 · 外资债券净买入','Bank Negara Malaysia'],
 ['Which |market','got the |money?','资金|流向','哪个|市场？'],
 ['Missing out |on','the next |IPO?','下一只|新股','会不会|错过？'],
 ['More |IPOs.','More |returns?','上市公司|多了','就比较|好赚？'],
 ['Offer |price.','First |close.','招股|价格','首日|收盘'],
 ['Compare |the','same |period','持有|时间','要用|同一段'],
 ['What actually |changed','in |December?','十二月|到底','变了|什么？'],
 ['Thirty |becomes','fifty |stocks','三十只|变成','五十只|成分股','30 → 50 · 21 December 2026','30 → 50 · 2026年12月21日','FTSE Russell · Bursa Malaysia'],
 ['Half |now.','Half in |June.','先纳入|一半','另一半|在六月','New additions’ final index weights','占新增成分股最终权重','FTSE Russell · Bursa Malaysia'],
 ['A |wider index.','Not higher |prices.','综指范围|变广','不代表|股价上涨','About 58.8% → 70.5% Main Market coverage','主板市值覆盖约58.8% → 70.5%','FTSE Russell · Bursa Malaysia'],
 ['The |best year?','Nobody |knows yet.','会是|最好的一年？','现在|没人知道'],
 ['2027 |GDP','growth |forecast','二零二七年|大马','经济增长|预测','4.2%–5.2% · Real GDP growth projection','4.2%–5.2% · 实际GDP增长预测','Malaysia Ministry of Finance'],
 ['A |forecast','isn’t a |return','经济|预测','不是|投资回报'],
 ['What |changed?','Check the |driver.','究竟|变了什么？','先看|是哪一项','Earnings · Flows · Index membership','盈利 · 资金 · 成分股'],
 ['If it |falls,','when do you |need it?','如果一买|就跌','你几时|要用这笔钱？']
];
function frame(t,zh=false){
 family=zh?chinese:english;
 const cues=timelines[+zh];
 let i=0;
 while(i+1<cues.length&&t>=cues[i+1][0])i++;
 const s=cues[i][2], dt=t-cues.find(c=>c[2]===s)[0];
 const [a,b,c,d,enNote,zhNote,credit]=shots[s];
 ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
 headline(zh?c:a,zh?d:b,zh);
 const motion=(1-ease(dt/.55))*26;
 image('shot-'+String(s).padStart(2,'0'),360,583+motion,586,0,462);
 const note=zh?zhNote:enNote;
 if(note)type(note,360,877,29,ink,625,750);
 caption(cues[i][1],zh,credit,note?890:835);
 return i;
}
