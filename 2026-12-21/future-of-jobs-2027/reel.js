
const get=id=>document.getElementById(id), ctx=document.querySelector('canvas').getContext('2d',{alpha:false}), cream='#EADCBD', ink='#2E4E33', gold='#EEBD50', coral='#A64933', jade='#3B7E6C', paper='#FFF1D2';
const frames=[
[0,'Would you ship twenty boxes?','有二十盒，你就敢出货吗？'],
[3,'The AI says there are twenty.','AI 说库存有二十盒。'],
[6,'It looks like a confident answer.','答案看起来很有把握。'],
[9,'But confidence isn’t an inventory check.','但有把握不等于核对过库存。'],
[12,'Hold that thought for a moment.','先把这个问题记下来。'],
[16,'The global jobs picture is shifting.','全球就业正在经历变化。'],
[20,'By 2032, across several major trends,','到 2032 年，多种趋势共同作用，'],
[24,'217 million jobs could be created.','预计将新增 2.17 亿个岗位。'],
[29,'128 million jobs could be displaced.','也预计有 1.28 亿个岗位被取代。'],
[34,'That’s a projected net gain of','两者相减，预计净增加'],
[38,'89 million jobs in the dataset.','8900 万个岗位。'],
[43,'That isn’t a count of AI jobs.','这并不是 AI 岗位的数量。'],
[47,'So what matters closer to home?','那马来西亚的情况呢？'],
[51,'In Malaysia, among employers surveyed,','在马来西亚，受访雇主当中，'],
[55,'69 percent identified AI literacy','69% 将 AI 素养'],
[59,'as a core skill for work.','列为工作所需的核心技能。'],
[63,'Analytical and systems thinking ranked third.','分析与系统思维也排在第三。'],
[67,'You can practise both right now.','这两项能力，现在就能一起练。'],
[72,'Let’s go back to the shop.','回到刚才那间小店。'],
[76,'The shelf started with twelve boxes.','货架上原本有十二盒。'],
[80,'Eight more came in that morning.','早上又到货八盒。'],
[84,'The AI stopped counting at twenty.','AI 算到二十盒就停了。'],
[88,'But five boxes had already sold.','可是已经卖出了五盒。'],
[92,'The answer should have been fifteen.','正确的库存应该是十五盒。'],
[96,'The worker opens the original sheet,','店员打开原始记录，'],
[100,'checks the missing row, and fixes it.','找到漏掉的一行，再修正答案。'],
[105,'Next time, the workflow checks sales.','下一次，流程会先核对销售记录。'],
[110,'Using AI got the first pass.','AI 帮你完成第一稿。'],
[114,'Judgment made the result worth using.','判断力让结果真正可用。'],
[119,'Put the check into your portfolio.','把这次核对写进作品集。'],
[123,'Show what you built and checked.','展示你做了什么、核对了什么。'],
[127,'This week, try one real task.','这周，选一项真实任务。'],
[131,'Use AI, then document one check.','先用 AI，再记录一次核对。']
];
const types={robot:'assets/robot.webp',boxes:'assets/boxes.webp',shop:'assets/shop.webp',check:'assets/check.webp',instagram:'assets/instagram.svg'};
const images={};const ready=Promise.all([document.fonts.load('900 60px Raleway'),...Object.entries(types).map(([k,v])=>new Promise(resolve=>{const im=new Image();im.onload=()=>{images[k]=im;resolve()};im.onerror=resolve;im.src=v;}))]);
function txt(s,x,y,z=32,col=ink,max=620,w=850,align='center'){ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=w+' '+z+'px Raleway,"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';ctx.fillStyle=col;ctx.fillText(s,x,y,max);}
function rect(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function line(x,y,w,c='#BAAA86'){ctx.fillStyle=c;ctx.fillRect(x,y,w,2);}
function shape(points,c){ctx.fillStyle=c;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function box(x,y,s=75,c=gold){let h=s*.6;ctx.save();ctx.translate(x,y);shape([[-s/2,0],[-s/6,-h*.44],[s*.51,-h*.4],[s*.35,0]],'#f7d892');shape([[-s/2,0],[s*.35,0],[s*.35,h],[-s/2,h]],c);shape([[s*.35,0],[s*.51,-h*.4],[s*.51,h*.58],[s*.35,h]],'#b27a36');ctx.fillStyle='#f7dfab';ctx.fillRect(-s*.15,3,s*.18,h*.52);ctx.restore();}
function art(k,x,y,w,maxh=500){const m=images[k];if(!m)return false;const h=Math.min(maxh,w*m.height/m.width);w=h*m.width/m.height;ctx.drawImage(m,x-w/2,y-h/2,w,h);return true;}
const limit=(v)=>Math.min(1,Math.max(0,v));const ease=v=>1-(1-limit(v))**3;
function title(a,b){[[a,163,77],[b,248,79]].forEach(([v,y,size],i)=>{const pos=v.indexOf(' ');const cut=pos>0?pos+1:Math.ceil(v.length/2);const x1=v.slice(0,cut),x2=v.slice(cut);let font=z=>'900 '+z+'px Raleway, Noto Sans CJK SC, sans-serif';ctx.font=font(size);const w=ctx.measureText(v).width;size*=Math.min(1,600/w);ctx.font=font(size);let left=(720-ctx.measureText(v).width)/2;const w1=ctx.measureText(x1).width;txt(x1,left,y,size,i?ink:gold,610,900,'left');txt(x2,left+w1,y,size,i?gold:ink,610,900,'left');});}
function tag(s,x,y){rect(x-154,y-21,308,42,8,ink);txt(s,x,y,19,paper,285,800);}
function job(t,zh){
 title(zh?'工作岗位':'THE JOB',zh?'正在变化':'SHIFT');
 const vals=[['+217M',zh?'预计新增':'PROJECTED CREATED',jade],['−128M',zh?'预计被取代':'PROJECTED DISPLACED',coral],['+89M',zh?'预计净增长':'PROJECTED NET GAIN',ink]];
 vals.forEach(([val,label,color],i)=>{let p=ease((t-[15,24,33][i])/.7);ctx.globalAlpha=p;let y=411+i*177+18*(1-p);rect(66,y-49,588,104,10,i===2?'#f4d891':paper);txt(val,96,y,59,color,230,900,'left');txt(label,380,y,22,ink,224,850,'left');ctx.globalAlpha=1;});
 txt(zh?'全球预测 · 多种趋势共同作用 · 截至 2032 年':'GLOBAL PROJECTION · MULTIPLE TRENDS · BY 2032',360,915,18,ink,615,850);
}
function malaysia(t,zh){
 title(zh?'马来西亚':'IN MALAYSIA',zh?'雇主看重什么？':'WHAT COUNTS?');
 rect(72,388,576,436,16,paper);txt('69%',360,509,150,ink,490,900);txt(zh?'将 AI 素养列为核心技能':'IDENTIFIED AI LITERACY AS CORE',360,621,26,ink,522,900);
 const p=ease((t-47)/1.1);rect(125,688,470,32,7,'#dccbab');if(p>.02)rect(125,688,470*.69*p,32,7,gold);
 txt(zh?'马来西亚受访雇主 · 2026 年调查':'EMPLOYERS IN MALAYSIA · 2026 SURVEY',360,777,20,ink,513,800);
 if(t>61){ctx.globalAlpha=ease((t-61)/.5);txt(zh?'分析与系统思维也位列前三':'ANALYTICAL THINKING ALSO MADE THE TOP 3',360,915,23,ink,595,850);ctx.globalAlpha=1;}
}
function ledger(t,zh){
 title(zh?'回到小店':'BACK AT',zh?'核对库存':'THE SHOP');
 art('shop',530,468,249,197);
 const old=t<88,next=t>=92; const data=[[zh?'原有库存':'STARTING STOCK','12',73],[zh?'到货':'DELIVERY','+ 8',79],[zh?'已卖出':'SOLD','− 5',87]];
 rect(88,552,544,330,13,paper);
 data.forEach(([label,n,when],i)=>{let y=594+i*58;ctx.globalAlpha=.20+.80*ease((t-when)/.55);txt(label,125,y,29,ink,350,850,'left');txt(n,592,y,36,i===2?coral:ink,120,900,'right');line(123,y+27,474);ctx.globalAlpha=1;});
 txt(zh?'剩余':'ON HAND',124,813,31,ink,280,900,'left');
 txt(next?'15':old?'20':'?',589,814,53,next?jade:coral,125,900,'right');
 if(t>=96){art('check',168,943,119,115);txt(zh?'核对来源。补上漏掉的一行。':'CHECK THE SOURCE. FIX THE MISSING ROW.',410,952,21,ink,405,850);}
 else {const total=t>=88?20:t>=79?20:12;const n=ease((t-(t>=88?88:t>=79?79:72))/.5);for(let i=0;i<total;i++){const sold=i>=15&&t>=88;ctx.globalAlpha=sold?1-ease((t-88-(i-15)*.1)/.6)*.8:1;box(124+i%10*48,914+Math.floor(i/10)*38+(sold?18*n:0),36,sold?'#c06b50':i>=12?'#8eac85':gold);}ctx.globalAlpha=1;}
}
function opener(t,zh){
 title(zh?'AI 说有 20 盒':'AI SAYS 20',zh?'你敢出货吗？':'WOULD YOU SHIP IT?');
 if(!art('robot',360,552+12*Math.sin(t*2.2),493,448)){rect(200,400,320,282,29,ink);rect(232,438,256,93,15,'#5c8165');txt(zh?'库存系统':'STOCK AI',360,485,34,paper);}
 let progress=ease((t-.25)/.42);ctx.save();ctx.translate(475,684);ctx.rotate(-.08);ctx.scale(1.5-.5*progress,1.5-.5*progress);ctx.globalAlpha=progress;rect(-85,-63,170,126,11,coral);txt('20',0,4,100,paper,139,900);ctx.restore();
 for(let i=0;i<5;i++){let p=ease((t-i*.1-1.0)/.8);box(280+i*64+42*p,812+38*p,58,i%2?'#ce9b56':gold);}
 
}
function end(t,zh){
 title(zh?'用 AI 开始':'USE AI.',zh?'用判断收尾':'THEN CHECK.');
 rect(79,421,562,493,15,'#c6af80');rect(69,406,562,493,15,paper);
 const labels=zh?['做了什么','核对了什么','修正了什么']:['WHAT I BUILT','WHAT I CHECKED','WHAT I FIXED'];
 labels.forEach((s,i)=>{let p=ease((t-109-i*3)/.6);ctx.globalAlpha=.16+.84*p;let y=505+i*123;rect(107,y-22,44,43,8,i===2?jade:ink);txt('✓',129,y,31,paper,34,900);txt(s,171,y,34,ink,395,900,'left');line(108,y+47,473);ctx.globalAlpha=1;});
 txt(zh?'一项任务。一次核对。':'ONE TASK. ONE CHECK.',360,965,31,ink,580,900);
}
function render(t,zh=false){
 ctx.setTransform(1.5,0,0,1.5,0,0);ctx.fillStyle=cream;ctx.fillRect(0,0,720,1280);
 
 if(t<15)opener(t,zh);else if(t<47)job(t,zh);else if(t<72)malaysia(t,zh);else if(t<109)ledger(t,zh);else end(t,zh);
 const row=frames.findLast(x=>x[0]<=t)||frames[0];txt(row[zh?2:1],360,1091,32,ink,622,800);
 if(t>=15&&t<72)txt(t<47?(zh?'来源：世界经济论坛 · 就业展望':'SOURCE: WEF FUTURE OF JOBS 2027 · JOBS OUTLOOK'):(zh?'来源：世界经济论坛 · 马来西亚，第 174 页':'SOURCE: WEF FUTURE OF JOBS 2027 · MALAYSIA, P. 174'),360,1131,16,ink,620,800);
 art('instagram',222,1234,27,27);txt('PAPERCRAFT BY YING',375,1235,22,ink,291,760);
}
