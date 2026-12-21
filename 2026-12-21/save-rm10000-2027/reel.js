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
const pictures='pig envelope coin bill checklist instagram';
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

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const depositCue = [7,8,9,11,11,11,19,19,19,20,20,21];
const extraCue = [33,34,36,37];

function frame(t,zh=false){
  family=zh?chinese:english;
  let i=0;
  while(i+1<cues.length && t>=cues[i+1][0]) i++;
  const tr=(en,cn)=>zh?cn:en;
  const since=n=>t-cues[n][0];
  const month=k=>tr(months[k].toUpperCase(),(k+1)+'月');
  const example=tr('Worked example  ·  2027','储蓄示例  ·  2027年');
  const scale=tr('Each envelope holds RM800','每封存入 800 令吉');
  let bottom;
  function title(a,b,note){
    headline(a,b,zh);
    type(note,360,900,24,ink,635,750);
    bottom=900+ctx.measureText(note).actualBoundingBoxDescent;
  }
  function slot(x,y,r){
    ctx.save();
    ctx.strokeStyle=rust;
    ctx.setLineDash([9,8]);
    ctx.lineWidth=4;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.stroke();
    ctx.restore();
  }
  function drop(name,x,y,w,elapsed){
    const p=ease(elapsed/.46);
    if(p>0)image(name,x,y-48*(1-p),w*p,4);
  }
  // Each row is a quarter. Keep the bonus in a separate column.
  function year(bonus=false){
    const shift=bonus?ease(since(30)/.7):0;
    for(let k=0;k<12;k++){
      const row=Math.floor(k/3);
      const x=166+190*(k%3)-shift*(56+36*(k%3)),y=390+128*row;
      const delay=[11,19,20].includes(depositCue[k])?(k%3)*.46:0;
      const age=since(depositCue[k])-delay;
      ctx.save();
      if(age<0)ctx.globalAlpha=.13;
      if(age<0)image('envelope',x,y,103);
      else drop('envelope',x,y,103,age);
      ctx.restore();
      type(month(k),x,y+58,22,age<0?'#796f57':ink);

    }
    if(bonus && shift>0){
      for(let r=0;r<4;r++){
        const y=390+r*128;
        const age=since(extraCue[r]);
        if(age<0){
          ctx.save();ctx.globalAlpha=shift;
          slot(596,y,43);
          ctx.restore();
        }else drop('coin',596,y,94,age);
      }
    }
  }

  ctx.fillStyle=cream;
  ctx.fillRect(0,0,720,1280);
  if(i<4){
    title(tr('Can you |save','你能|存到'),tr('RM|10,000?','一万|令吉吗？'),tr('By the end of 2027','到 2027 年年底'));
    image('pig',360,615,608,11);
    drop('coin',135,403,102,since(0));
    drop('coin',560,390,85,since(0)-.32);
  }else if(i<8 || (i>=42 && i<46)){
    const end=i>=42;
    title(end?tr('Check |your','先看|你的'):tr('One |payday.','每次|发薪，'),
          end?tr('monthly |budget','每月|预算'):tr('One |envelope.','存一|封。'),example);
    image(end?'checklist':'bill',196,568,end?243:274,8);
    type(tr('Essentials','必要开销'),196,765,35);
    if(i>=6){
      drop('envelope',506,567,302,since(end?42:6));
      if(i===45)drop('coin',586,640,131,since(45));
      type(i===45?'RM900':'RM800',506,765,44,teal);
    }
  }else if(i<14 || (i>=18 && i<24)){
    title(tr('One |row.','每一|行'),tr('Three |months.','代表|三个月。'),scale);
    year();
  }else if(i<18){
    title(tr('Half |a year.','过了|半年，'),tr('Half |saved?','存到|一半了吗？'),scale);
    for(let k=0;k<6;k++)image('envelope',181+179*(k%3),439+161*Math.floor(k/3),156,5);
    if(i>=15)type('RM4,800',360,734,52,teal);
    if(i===16)type(tr('Halfway goal  ·  RM5,000','半年目标  ·  RM5,000'),360,822,36);
    if(i===17){
      slot(247,814,37);slot(473,814,37);
      type(tr('RM200 short','差 RM200'),360,816,31,rust,138);
    }
  }else if(i<30){
    const single=i>=28;
    title(single?tr('All |in','全部|留到'):tr('What’s |still','还差|多少'),
          single?tr('one |month?','十二月|补齐？'):tr('left |to save?','才能|达标？'),
          tr('Each circle represents RM100','每个圆圈代表 100 令吉'));
    image(single?'envelope':'pig',360,520,single?340:461,8);
    for(let k=0;k<4;k++){
      const x=144+144*k;
      slot(x,757,53);
      if(single)drop('coin',x,757,121,since(28)-k*.32);
    }
    type(i===24?tr('RM9,600 saved','已存 RM9,600'):single?
      tr('December deposit  ·  RM1,200','十二月存 RM1,200'):tr('RM400 short','还差 RM400'),360,850,38,rust);
  }else if(i<42){
    title(i<38?tr('One |extra','每个|季度'):tr('Four |rows.','四行|存满，'),
          i<38?tr('per |quarter','多存|一枚。'):tr('Goal |reached!','目标|达成！'),
          i===35?tr('June  ·  RM5,000 saved','六月  ·  已存 RM5,000'):
          i===40?tr('Each row holds RM2,500','每行合计 RM2,500'):
          i===41?tr('December  ·  RM10,000 saved','十二月  ·  已存 RM10,000'):
          tr('Envelope  ·  RM800      Extra coin  ·  RM100','信封  ·  RM800      额外金币  ·  RM100'));
    year(true);
  }else{
    title(tr('Circle |these','圈出|这'),tr('four |months','四个|月份'),example);
    image('pig',360,510,407,8);
    for(let k=0;k<4;k++){
      const x=139+147*k;
      type(month(3*k+2),x,779,35);
      ctx.strokeStyle=rust;ctx.lineWidth=6;
      ctx.beginPath();
      ctx.ellipse(x,777,64,46,-.16,0,2*Math.PI*clamp((since(47)-k*.48)/.45));
      ctx.stroke();
    }
  }
  caption(cues[i][zh?2:1],zh,'',bottom);
  return i;
}
