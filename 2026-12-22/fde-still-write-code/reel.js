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


const scenes=[
 ['Will I still |write','code as |an FDE?','做FDE|以后','还能|写代码吗？'],
 ['Build closer |to','the |customer','贴近|用户','做|工程'],
 ['How far |do','you take |the work?','不只是|坐在哪','还得|做到哪一步'],
 ['The demo |gets','the |order right','演示|成功','找对|物流单号'],
 ['Now take |it','to a real |shop','把演示|搬进','一家|真实小店','Example workflow · Malaysian shop','情景：大马小店的订单流程'],
 ['Orders |repeat.','Refunds |happen.','有人|重复下单','也有人|退款'],
 ['One sheet |becomes','many |systems','一张|干净表格','变成|多个系统'],
 ['Live data,|','not open |access','可以|接入数据','不能|乱开权限'],
 ['Different |roles.','Different |access.','岗位|不同','权限|也不同'],
 ['Wire up |the systems.','Plan for |mismatches.','写代码|接系统','认不出|有预案'],
 ['Test more |than','the happy |path','不要|只测','最顺|的流程'],
 ['Not sure? |Send','it to a |person.','没有|把握？','交回|人工处理'],
 ['Can the team |ship','without three |screens?','打包员|能不能','少切|几个页面？'],
 ['Not just |support.','You help |build.','不只是|技术支援','还要|动手开发'],
 ['Some teams |split','code and |delivery','有的团队|把开发','和交付|分开'],
 ['What the |listing','actually |says','招聘|写的是','和客户|一起做软件','OpenAI · San Francisco','OpenAI · 旧金山','OpenAI Careers · checked 22 Dec 2026'],
 ['Will there |be','meetings or |travel?','开多少|会？','要不要|出差？'],
 ['Who gets |called','if launch |breaks?','上线|出事','到底|谁接电话？'],
 ['Read the |whole','salary |listing','别只看|薪资标题','看完整|招聘帖','US$185k–325k · San Francisco posting','18.5万–32.5万美元 · 旧金山岗位','OpenAI Careers · checked 22 Dec 2026'],
 ['One US |posting.','Not a |local benchmark.','一个|美国岗位','不是|大马行情','Listing also offers equity','该招聘还列有股权','OpenAI Careers · checked 22 Dec 2026'],
 ['Read the |verbs,','not just |the title','别只看|岗位名称','看实际|要做什么'],
 ['What did |the last','engineer |ship?','上一位|工程师','交付了|什么？'],
 ['Who owns |testing','and |handover?','谁负责|测试','和|交接？'],
 ['Ship one |workflow','someone will |use','先交付|一个','有人|愿意用的流程']
];
function frame(t,zh=false){
 family=zh?chinese:english;
 const cues=timelines[+zh];let i=0;
 while(i+1<cues.length&&t>=cues[i+1][0])i++;
 const id=cues[i][2],dt=t-cues.find(c=>c[2]===id)[0];
 const [a,b,c,d,enNote,zhNote,credit]=scenes[id];
 ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
 headline(zh?c:a,zh?d:b,zh);
 image('shot-'+String(id).padStart(2,'0'),360,583+(1-ease(dt/.55))*30,582,0,455);
 const note=zh?zhNote:enNote;
 if(note)type(note,360,877,28,ink,635,750);
 caption(cues[i][1],zh,credit,note?891:834);
 return i;
}
