// Photographs the portfolio pictures from cards.html into assets/work. Serve the repo on :8100 first. Needs Playwright and ffmpeg.
const {chromium}=require(process.env.PW||'playwright'),{execFileSync}=require('child_process'),path=require('path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME,proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY,bypass:'localhost'}:undefined});
 const p=await b.newPage({viewport:{width:700,height:900},deviceScaleFactor:2,ignoreHTTPSErrors:true});await p.goto('http://localhost:8100/_src/3d/cards.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
 for(const k of ['rafiq','osama','space','trasana']){const t='/tmp/card-'+k+'.png';await p.locator('#'+k).screenshot({path:t});execFileSync('ffmpeg',['-v','error','-y','-i',t,'-q:v','3',path.join(__dirname,'../../assets/work',k+'.jpg')])}await b.close()})();
