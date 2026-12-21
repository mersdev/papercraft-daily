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
 ['AI runs my |calendar.','Am I |next?','AI都能|排日程了','下一个|是我吗？'],
 ['One |task.','Not the |whole job.','其中一项|任务','不等于|整份工作'],
 ['The |assistant','example','助理|真的','会被|取代吗？','','','Eight · 钱包好'],
 ['First, find |an','empty |half hour','第一步|找一个','半小时|空档'],
 ['Draft. |Invite.','Move |a slot.','起草|邀约','建议|改时间'],
 ['Two |requests.','One time |slot.','两件事|撞在','同一个|时间'],
 ['A |delivery','is at |stake','客户|明天','就要|收货'],
 ['Who do you |call','first|?','应该先|打给','哪一个|？'],
 ['Check what |you','already |promised','先确认|答应了','别人|什么'],
 ['Automate a |step.','Keep the |decision.','交出去|一个步骤','不是|整项决定'],
 ['One in |four','workers |exposed','全球约|四分之一','劳动者|可能受影响','Potential exposure, not forecast layoffs','潜在影响，不是裁员预测','ILO–NASK · 2025 worldwide estimate'],
 ['Exposure |isn’t','a layoff |forecast','可能|受影响','不等于|会失业','','','ILO–NASK · 2025'],
 ['Jobs can |change','without |vanishing','工作内容|会变','岗位不一定|消失','','','ILO–NASK · 2025'],
 ['But there is |no','job-security |guarantee','但并不能|保证','不会|被裁员'],
 ['Time saved |doesn’t','settle your |pay','时间省了','不等于|会加薪'],
 ['What should |I','own |next?','接下来|由我','负责|哪一部分？'],
 ['Pick one |weekly','task |to test','选一件|每周','都做的|事'],
 ['Use approved |tools.','Keep data |private.','只用|获准工具','保护|客户资料'],
 ['Time the |draft','and the |checks','起草|加核对','一起|计时'],
 ['Check the |original','dates and |promises','回去|核对','日期和|承诺'],
 ['What needed |a','person to |decide?','哪一个|决定','还是|需要你？'],
 ['Agree who |owns','what |next','先说清楚|以后','哪一部分|谁负责'],
 ['Am I |next?','A demo can’t |tell.','下一个|是我吗？','一次演示|回答不了'],
 ['Start with |one','task this |week','这个星期|先试','一件|日常工作']
];
scenes[2][1]='example|';
scenes[14][2]='时间|省了';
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
