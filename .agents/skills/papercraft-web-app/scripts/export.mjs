// Run from the repository root. Only the topic and shared brand files are served.
import { createServer } from 'node:http';
import { readFile, rename, rm, access } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { spawn, execFile } from 'node:child_process';
import { once } from 'node:events';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';

const [folder, language] = process.argv.slice(2);
if (!folder || (language && !['en','zh'].includes(language))) throw Error('Usage: export.mjs YYYY-MM-DD/topic [en|zh]');
const topic = resolve(folder);
await access(resolve(topic,'index.html'));

const session = 'reel-'+process.pid;
async function browser(...args) {
  const {stdout} = await promisify(execFile)('rtk',['opencli','browser',...args,'--session',session],{timeout:45000});
  const response = JSON.parse(stdout.trim().split('\n')[0]);
  if (!response.ok) throw Error(response.error.message);
  return response.data;
}

// Runs in the real player. Render by timestamp so encoding speed cannot shift captions.
async function render(language, seconds) {
  async function send(path, body) {
    const res = await fetch('/'+path,{method:'POST',body});
    if (!res.ok) throw Error('Export failed at '+path);
  }
  try {
    await ready;
    await document.fonts.ready;
    if (canvas.width!==1080 || canvas.height!==1920 || !(duration>=45 && duration<=60))
      throw Error('Expected 1080 × 1920, 45–60 seconds');
    if (Math.abs(duration-seconds)>1/25) throw Error('Cue duration does not match '+language+' narration');
    const cues = timelines[Number(language==='zh')];
    const scenes = cues.filter((cue,i)=>i===0 || cue[2]!==cues[i-1][2]);
    for (const [i,[start,,id]] of scenes.entries()) {
      const end = scenes[i+1]?.[0] ?? duration;
      if (Math.round((end-start)*1000)>10000)
        throw Error(language+' scene '+id+' at '+start+'s exceeds 10 seconds');
    }

    // Track each artwork once per frame, including across changes of scene.
    const visible = new Set(), runs = new Map();
    const drawImage = ctx.drawImage.bind(ctx);
    ctx.drawImage = (img,...args)=>{
      if (img!==art.instagram) visible.add(img.src || img);
      drawImage(img,...args);
    };
    const total = Math.round(duration*25);
    for (let i=0; i<total;) {
      const batch=[];
      while (batch.length<10 && i<total) {
        visible.clear();
        frame(i/25,language==='zh');
        for (const img of runs.keys()) if (!visible.has(img)) runs.delete(img);
        for (const img of visible) {
          if (!runs.has(img)) runs.set(img,i);
          if (i-runs.get(img)>=250)
            throw Error(language+' image '+img+' exceeds 10 seconds at '+i/25+'s');
        }
        i++;
        const jpg = await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.97));
        if (!jpg) throw Error('Empty canvas export');
        batch.push(jpg);
      }
      await send('frames',new Blob(batch));
    }
    await send('done',String(total));
  } catch (err) {
    await send('error',String(err));
  }
}

const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml',
  '.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg'};

async function exportReel(lang) {
  const audio = resolve(topic, 'audio/reel-'+lang+'.mp3');
  const output = resolve(topic, 'reel-'+lang+'.mp4');
  const temp = output+'.'+process.pid+'.partial.mp4';
  await access(audio);
  const {stdout: seconds} = await promisify(execFile)('ffprobe',[
    '-v','error','-show_entries','format=duration','-of','csv=p=0',audio
  ]);
  const audioSeconds = Number(seconds.trim());
  if (!Number.isFinite(audioSeconds) || audioSeconds < 45 || audioSeconds > 60)
    throw Error(lang+' narration must be 45–60 seconds; edit the script, not the playback rate');
  const fade = Math.max(0,audioSeconds-2);
  const mix = '[1:a]aresample=48000,asplit=2[v][sc];[2:a]volume=-14dB,afade=t=in:d=0.6,afade=t=out:st='+fade+':d=2[m];[m][sc]sidechaincompress=threshold=0.075:ratio=2:attack=25:release=420[bed];[v][bed]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.81:level=false:latency=true[out]';
  let origin, encoder, timer, finish, fail;
  const complete = new Promise((resolve,reject)=>{finish=resolve;fail=reject});
  function deadline(){
    clearTimeout(timer);
    timer=setTimeout(()=>fail(Error('No frames received for 90 seconds')),90000);
  }
  const server = createServer(async(req,res)=>{
    try {
      const path = new URL(req.url,origin).pathname;
      if (req.method==='GET') {
        const file = path==='/'?'/index.html':path;
        const root = file.startsWith('/brand/')?resolve('brand'):topic;
        const name = resolve(root,'.'+(root===topic?file:file.slice(6)));
        const type = types[extname(name)];
        if (!name.startsWith(root+'/') || !type) return res.writeHead(404).end();
        const bytes = await readFile(name);
        return res.writeHead(200,{'Content-Type':type+'; charset=utf-8'}).end(bytes);
      }
      if (req.method!=='POST' || req.headers.origin!==origin) return res.writeHead(403).end();
      deadline();
      if (path==='/frames') {
        for await (const chunk of req)
          if (!encoder.stdin.write(chunk)) await once(encoder.stdin,'drain');
      } else {
        let value='';
        for await (const chunk of req) value+=chunk;
        if (path!=='/done') throw Error(value);
        console.log(value+' frames rendered');
        encoder.stdin.end();
      }
      res.writeHead(204).end();
    } catch(err) {
      res.writeHead(500).end();
      fail(err);
    }
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  origin='http://127.0.0.1:'+server.address().port;
  try {
    await browser('open',origin+'/?lang='+lang,'--window','background');
    encoder=spawn('ffmpeg',['-nostdin','-loglevel','error','-f','image2pipe','-framerate','25',
      '-c:v','mjpeg','-i','pipe:0','-i',audio,'-stream_loop','-1','-i','brand/paper-keys.flac',
      '-filter_complex',mix,'-map','0:v','-map','[out]','-c:v','libx264',
      '-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k',
      '-movflags','+faststart','-shortest',temp],{stdio:['pipe','ignore','inherit']});
    encoder.on('error',fail);
    encoder.stdin.on('error',fail);
    encoder.on('close',code=>code===0?finish():fail(Error('FFmpeg exited '+code)));
    deadline();
    await Promise.all([complete,browser('eval','void ('+render.toString()+')("'+lang+'",'+Number(seconds)+')')]);
    const {stdout: exported} = await promisify(execFile)('ffprobe',[
      '-v','error','-show_entries','format=duration','-of','csv=p=0',temp
    ]);
    const renderedSeconds = Number(exported.trim());
    if (!Number.isFinite(renderedSeconds) || renderedSeconds < 45 || renderedSeconds > 60)
      throw Error(lang+' MP4 '+renderedSeconds+'s outside 45–60 seconds');
    await rename(temp,output);
    console.log(lang, pathToFileURL(resolve(topic,'index.html')).href+'?lang='+lang, pathToFileURL(output).href);
  } finally {
    clearTimeout(timer);
    if (encoder?.exitCode===null) encoder.kill();
    server.close();
    await browser('close').catch(()=>{});
    await rm(temp,{force:true});
  }
}

for (const lang of language ? [language] : ['en','zh']) await exportReel(lang);
