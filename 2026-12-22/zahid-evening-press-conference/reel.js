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
["Do I |have to","vote |again?","我们|又要","投票|了吗？"],
["Two |seats.","Two |different roles.","两张|椅子","两个|职务"],
["Zahid’s |evening","press |conference","扎希|晚间","记者会|说了什么？","21 Dec 2026 · Malaysia","2026年12月21日 · 马来西亚","Pocketimes · 0:10"],
["Full |attendance.","Seven joined |online.","最高理事|全到","七人|线上出席","","","Pocketimes · 0:10–0:26"],
["UMNO and |BN","pull |support","巫统与国阵|宣布","不再|支持首相","","","Pocketimes · 1:37–2:02"],
["Zahid says:|","Ministers |resigned","扎希|说","正副部长|总辞","He gave the morning as the effective timing","扎希说，辞职自当天早上起","Pocketimes · 2:15–2:38"],
["Anwar’s |earlier","Khaled |announcement","安华|较早宣布","卡立|接任副揆","","","Anwar press conference · 21 Dec"],
["Zahid: |no","Cabinet |appointments","扎希|说","不接受|内阁职务","","","Pocketimes · 3:57–4:12"],
["The |coalition","agreement |dispute","团结政府|协议","引发|任命之争","Clauses 5 and 9 · Zahid’s allegation","第5和第9条 · 扎希的指控","Pocketimes · 4:54–6:29"],
["A |party’s claim.","Not a |House finding.","政党的|说法","不是|国会结论"],
["Chair |one:","the |Cabinet","第一张|椅子","内阁|职务"],
["Chair |two:","your |constituency","第二张|椅子","选区|议席"],
["You elected |an MP.","Not a |minister.","你投票选|议员","不是|选部长","","","Parliament of Malaysia"],
["Can the |prime minister","still command |confidence?","首相是否|仍获","多数议员|信任？","","","Federal Constitution · Art. 43"],
["A |headcount.","Not a |vote.","这是|估算","不是|表决","About 126 supporters · Reuters estimate","约126名议员支持 · 路透社当时估算","Reuters · 21 Dec 2026"],
["Anwar |said","he had a |majority","安华|说","仍有|多数支持","","","Anwar press conference · 21 Dec"],
["If majority |confidence","is actually |lost","如果真的|失去","多数议员|信任","","","Federal Constitution · Art. 43(4)"],
["The PM can |ask","the King can |refuse","首相可|请求解散","元首可|不批准","","","Federal Constitution · Arts. 40 & 43"],
["No |dissolution?","Cabinet |resigns.","若不|解散国会","内阁必须|呈辞","After loss of majority confidence","失去多数议员信任之后","Federal Constitution · Art. 43(4)"],
["Another PM,|","without a |general election","也可能|换首相","未必|先大选","","","Federal Constitution · Art. 43(2)(a)"],
["If Parliament |dissolves","the election |clock starts","国会若|解散","大选才|开始倒数","General election within 60 days","60天内必须举行全国大选","Federal Constitution · Art. 55(4)"],
["Zahid |called for","a fresh |mandate","扎希|促请解散","让选民|重新授权","A call, not an election announcement","这是呼吁，不是大选公告","Pocketimes · 8:10–8:45"],
["One |headline.","Which seat |changed?","看到|政局新闻","先问|哪张椅子变了？"],
["Check |official","dates |before planning","准备|投票之前","先看|官方日期"]
];
function frame(t,zh=false){
 family=zh?chinese:english;
 const cues=timelines[+zh];
 let i=0;
 while(i+1<cues.length&&t>=cues[i+1][0])i++;
 const id=cues[i][2],dt=t-cues.find(c=>c[2]===id)[0];
 const [a,b,c,d,enNote,zhNote,credit]=shots[id];
 ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
 headline(zh?c:a,zh?d:b,zh);
 image('shot-'+String(id).padStart(2,'0'),360,583+(1-ease(dt/.55))*30,582,0,455);
 const note=zh?zhNote:enNote;
 if(note)type(note,360,877,28,ink,635,750);
 caption(cues[i][1],zh,credit,note?891:834);
 return i;
}
