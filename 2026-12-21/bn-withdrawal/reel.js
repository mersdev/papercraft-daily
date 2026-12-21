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
const pictures='chair bill checklist instagram';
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


function frame(t,zh=false){
  family=zh?chinese:english;
  const cues=timelines[+zh];
  let i=0;
  while(i+1<cues.length && t>=cues[i+1][0])i++;
  const active=i;
  i=cues[active][2];
  const start=id=>cues.find(c=>c[2]===id)[0];
  const tr=(a,b)=>zh?b:a;
  const p=(n,d=1)=>ease((t-start(n))/d);
  ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
  const head=(a,b,c,d)=>headline(tr(a,c),tr(b,d),zh);
  let credit='AP · 21 Dec 2026',note=tr('Malaysia  ·  21 December 2026','马来西亚  ·  2026年12月21日');
  function pair(a,b,x,y){
    image(a,194,563,269,9);image(b,526,563,269,9);
    type(x,194,781,36,teal,302);type(y,526,781,36,rust,302);
  }
  if(i<3){
    head('New |PM.','No |vote?','没|投票','能换|首相？');
    image('chair',360-138*p(0,1.6),590,444-105*p(0,1.6),10);
    if(t>.3)image('bill',520,590,270*ease((t-.3)/1.5),8);
  }else if(i<8){
    head('Zahid |pulls','BN |support','扎希|宣布','国阵|撤回支持');
    image('chair',360-123*p(5),576,380,9);
    if(i>=5)image('bill',523,572,256*p(5),9);
    type(tr('Ministers to resign','部长将辞职'),360,828,43,rust);
  }else if(i===42||i>=46){
    head('New |PM.','No |vote?','没|投票','能换|首相？');
    image('chair',360,558,398,10);
    type(i===42?tr('Majority confidence','多数议员信任'):tr('Yes, without an election','可以，无须先举行大选'),360,821,44,teal,636);
    credit=tr('Federal Constitution · Art. 43(2)(a)','联邦宪法第43条第2款(a)');
  }else if(i<18||i>=43){
    head('Two |roles.','One |MP.','一位|议员','两个|身份');
    pair('bill','chair',tr('Cabinet job','内阁职务'),tr('Parliament seat','国会议席'));
    if(i>=11&&i<15)type(tr('Resigns','辞职'),194,397,42,rust);
    credit=i>=15&&i<18?tr('Federal Constitution · Art. 43','联邦宪法第43条'):'';
  }else if(i<32){
    const small=i>=27;
    head(i<22?'Who |backs':'How |many',i<22?'Anwar|?':'for a |majority?',i<22?'谁还|支持':'多少|议席',i<22?'安华|？':'才算|过半？');
    const n=i<22?126:small?110:112;
    for(let k=0;k<n;k++){
      const f=ease((t-start(i<22?18:small?27:22)-k*.012)/.32);
      if(f)image('chair',63+(k%18)*35,383+Math.floor(k/18)*51,34*f);
    }
    if(i!==31)type(i<22?tr('126 MPs · estimate','估算 126 人'):small?'110 / 218':'112 / 222',360,793,58,teal);
    note=tr('One chair per MP  ·  Illustration','示意图  ·  每张椅子代表一人');
    credit=small?'The Vibes · 17 Dec 2026':'8TV · 21 Dec 2026';
    if(i===31){type('126 > 112 > 110',360,796,53,ink);credit='8TV · The Vibes';}
  }else if(i<38){
    head('What |could','change |next?','接下来|可能','发生|什么？');
    if(i<35)pair('checklist','bill',tr('Appointments','人事任命'),tr('Portfolios','部门分工'));
    else pair('chair','chair',tr('Sabah · GRS','沙巴 · 沙盟'),tr('Sarawak · GPS','砂拉越 · 砂盟'));
    note=tr('Political analysis','政局分析');credit=i<35?'':'The Vibes · 17 Dec 2026';
  }else{
    head('If |confidence','is |lost','若失去|多数','议员的|信任');
    image(i<41?'chair':'bill',360,565,383,10);
    type(i<41?tr('Dissolution request','请求解散国会'):i===41?tr('Cabinet resignation','内阁总辞'):tr('No automatic election','不会自动大选'),360,824,43,rust);
    credit=tr('Federal Constitution · Art. 43(4)','联邦宪法第43条第4款');
  }
  type(note,360,900,24,ink,630,750);
  caption(cues[active][1],zh,credit,906);
  return active;
}
