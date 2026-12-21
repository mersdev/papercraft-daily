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
const pictures=[...Array.from({length:30},(_,i)=>'shot-'+String(i).padStart(2,'0')),'instagram'].join(' ');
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


const order=[24,25,6,19,5,26,2,3,4,18,7,8,9,16,27,1,17,11,28,10,21,14,15,29];
const conf='Anwar’s briefing · 21 Dec 2026';
const pm='安华记者会 · 2026年12月21日';
const q=[
 ['Did Zahid |defy','the |King?','扎希|有违抗','国家|元首吗？'],
 ['Consent |doesn’t','prove an |order.','元首|同意','不等于|直接下令'],
 ['Zahid’s |resignation','was |accepted','扎希辞去|副首相','获元首|接受','','',conf,pm],
 ['Khaled |approved','as |successor','卡立|接任','获元首|同意','','',conf,pm],
 ['Other ministers |to','stay, |Anwar said','安华称|其他','正副部长|获准留任','','',conf,pm],
 ['What did |Anwar','actually |announce?','安华|宣布的','具体|是什么？','','',conf,pm],
 ['Zahid’s |evening','press |conference','扎希|召开','晚间|记者会','21 December 2026','2026年12月21日','Pocketimes · 0:10'],
 ['An internal |party','meeting, |not a vote','这是|党内会议','不是|国会表决','','','Pocketimes · 0:10–0:26'],
 ['UMNO and |BN','pull |support','巫统与国阵|不再','支持|安华','','','Pocketimes · 1:37–2:02'],
 ['Zahid says |they','resigned |together','扎希称|正副部长','当天早上|已总辞','','','Pocketimes · 2:15–2:38'],
 ['Zahid: no |Cabinet','posts for |UMNO','扎希说|巫统','不接受|内阁职务','','','Pocketimes · 3:57–4:12'],
 ['He cited |the','coalition |agreement','扎希引用|团结政府','协议|条款','Clauses 5 and 9','第5与第9条','Pocketimes · 4:54–6:29'],
 ['A party |dispute.','Not a royal |instruction.','政党协议|之争','不是|元首下令的证据'],
 ['The King |generally','acts on |advice','一般按|建议行事','宪法|另有规定除外','','','Federal Constitution · Art. 40','联邦宪法第40条'],
 ['A minister |may','resign |from office','部长可以|辞职','首相适用|不同规则','','','Federal Constitution · Art. 43(5)','联邦宪法第43条第5款'],
 ['Resigning |isn’t proof','of royal |defiance','有人|辞职','不等于|违抗元首'],
 ['Royal |approval','as reported |by Anwar','元首批准|什么','这是|安华的说法','','',conf,pm],
 ['A direct |order?','Every resignation |accepted?','是否|直接下令？','辞呈是否|都获接受？'],
 ['Check the |palace','text or |formal record','要确认|就看','王宫原文|或正式文件'],
 ['Cabinet job |isn’t','your |MP seat','内阁|职务','不是|国会议席'],
 ['Coalition exit |isn’t','an |election','退出|执政联盟','不等于|马上大选','','','Federal Constitution · Arts. 43 & 55','联邦宪法第43及55条'],
 ['Defy the |King?','Not |established.','是否|违抗元首？','公开说法|证据不足'],
 ['One |announced it.','One |rejected it.','安华|宣布改组','扎希|表明不接受'],
 ['Read the |actual words.','Consent, advice, |or order?','先看|原文','同意、建议|还是指示？']
];
function frame(t,zh=false){
 family=zh?chinese:english;
 const cues=timelines[+zh];let i=0;
 while(i+1<cues.length&&t>=cues[i+1][0])i++;
 const id=cues[i][2],dt=t-cues.find(c=>c[2]===id)[0];
 const [a,b,c,d,enNote,zhNote,credit,zhCredit]=q[id];
 ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
 headline(zh?c:a,zh?d:b,zh);
 image('shot-'+String(order[id]).padStart(2,'0'),360,583+(1-ease(dt/.55))*30,582,0,455);
 const note=zh?zhNote:enNote;
 if(note)type(note,360,877,28,ink,635,750);
 caption(cues[i][1],zh,zh?(zhCredit??credit):credit,note?891:834);
 return i;
}
