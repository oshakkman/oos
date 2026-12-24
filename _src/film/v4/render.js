// Films clip.html. Usage: node render.js wide|tall [stills: 1,2.5,...]   Needs the repo served on :8100, Playwright and ffmpeg.
const {chromium}=require(process.env.PW||'playwright'),{spawn}=require('child_process'),fs=require('fs');
const [,,shape,stills]=process.argv,W=shape==='wide',FPS=30,LEN=22,OUT=process.env.OUT||'/tmp/oosclip';
(async()=>{fs.mkdirSync(OUT,{recursive:true});
 const b=await chromium.launch({executablePath:process.env.CHROME,proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost'}:undefined});
 const open=async()=>{const p=await b.newPage({viewport:W?{width:1920,height:1080}:{width:1080,height:1920},ignoreHTTPSErrors:true});p.on('pageerror',e=>{console.error(e.message);process.exit(1)});await p.goto(`http://localhost:8100/_src/film/v4/clip.html?film&s=${shape}`,{waitUntil:'networkidle'});
  await p.evaluate(()=>Promise.all(['700 90px Unbounded','500 18px "Readex Pro"','600 18px "Readex Pro"','400 14px "Readex Pro"'].map(f=>document.fonts.load(f)).concat(document.fonts.load('500 40px Alexandria','ترتيب'))));return p};
 const shot=async(p,t,q)=>{await p.evaluate(t=>new Promise(r=>{R(t);requestAnimationFrame(()=>r())}),t);return p.screenshot({type:'jpeg',quality:q})};
 if(stills){const p=await open();for(const t of stills.split(','))fs.writeFileSync(`${OUT}/${shape}-${(+t).toFixed(1).padStart(4,'0')}.jpg`,await shot(p,+t,85));return b.close()}
 const N=FPS*LEN,K=+process.env.TABS||3,buf=[],ps=await Promise.all([...Array(K)].map(open));let next=0,out=0;
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf','20','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',`${OUT}/${shape}.mp4`],{stdio:['pipe','inherit','inherit']});
 const flush=()=>{while(buf[out]){ff.stdin.write(buf[out]);buf[out++]=null}};
 await Promise.all(ps.map(async p=>{while(next<N){const i=next++;buf[i]=await shot(p,i/FPS,95);flush()}}));ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()})();
