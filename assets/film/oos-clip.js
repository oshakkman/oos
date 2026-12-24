/* Made by _src/film/v4/live.py from clip.html. Do not edit by hand.
   oosClip(host, wide, logo) draws the clip into host and returns R(t), which shows second t. R.glow is 0 to 1. */
window.oosClip=function(host,W,logo){
const root=host.shadowRoot||host.attachShadow({mode:"open"});
root.innerHTML=`<style>
:host{--ink:#111214;--soft:#F4F2ED;--gold:#E2A811;--ocean:#1A7AA3}
*{box-sizing:border-box;margin:0;padding:0}
#s{position:absolute;left:0;top:0;transform-origin:0 0;color:var(--soft);font-family:"Readex Pro",sans-serif}
.wide #s{width:1920px;height:1080px}.tall #s{width:1080px;height:1920px}
[lang=ar]{font-family:Alexandria,sans-serif;direction:rtl}
#s>*,.scr>*{position:absolute}
#glow{border-radius:50%;background:radial-gradient(closest-side,rgba(226,168,17,.5),rgba(226,168,17,.16) 52%,rgba(226,168,17,0))}
.tall #glow{width:1500px;height:1500px;left:-210px;top:760px}.wide #glow{width:1500px;height:1500px;left:620px;top:-120px}
/* one headline, one line of Arabic */
.h{display:grid;gap:22px}.wide .h{left:120px;top:0;height:1080px;width:960px;align-content:center;gap:26px}
.tall .h{left:60px;right:60px;top:150px;justify-items:center;text-align:center}
.h b{font:700 108px/1.06 Unbounded;letter-spacing:-.035em}.tall .h b{font-size:84px}
.h [lang=ar]{font:500 52px/1.5 Alexandria;color:rgba(244,242,237,.78);justify-self:start}.tall .h [lang=ar]{justify-self:center;font-size:46px}
.h em{font:600 25px/1 Unbounded;color:var(--gold);border:2.5px solid var(--gold);border-radius:99px;padding:12px 22px;justify-self:start}.tall .h em{justify-self:center}
/* device */
#dv{width:360px;height:760px;transform-origin:50% 0;perspective:none}
.wide #dv{left:1290px;top:110px}.tall #dv{left:360px;top:640px}
.bz{position:absolute;inset:0;border-radius:54px;background:#050506;border:3px solid #3b3d41;box-shadow:0 0 0 1px #000,0 40px 90px rgba(0,0,0,.6)}
.scr{position:absolute;inset:11px;border-radius:43px;overflow:hidden;background:#0b0c0d}
.sb{left:26px;right:26px;top:14px;display:flex;justify-content:space-between;font:600 13px "Readex Pro"}.sb i{width:22px;height:11px;border-radius:3px;background:var(--soft);align-self:center}
.pg{inset:0;padding:54px 18px 0}
.ti{font:700 23px/1.2 Unbounded;letter-spacing:-.03em;display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
.bg{font:600 14px "Readex Pro";background:var(--gold);color:var(--ink);border-radius:99px;padding:4px 11px;letter-spacing:0}
.bb{width:max-content;max-width:240px;padding:11px 16px;border-radius:20px;font:500 18px/1.35 "Readex Pro";background:#232529;margin-bottom:9px;transform-origin:0 100%}
.bb.r{margin-left:auto;background:var(--ocean);transform-origin:100% 100%}.bb[lang=ar]{font-family:Alexandria}
.row{height:66px;border-radius:18px;background:#1b1d20;margin-bottom:10px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;font:500 19px "Readex Pro"}
.row u{width:28px;height:28px;border-radius:50%;border:2.5px solid rgba(244,242,237,.3);display:grid;place-items:center;text-decoration:none}
.row u svg{width:17px}
/* loose messages around the device */
.fl{font:500 30px/1.3 "Readex Pro";padding:20px 28px;border-radius:26px;background:#26282c;white-space:nowrap;box-shadow:0 20px 50px rgba(0,0,0,.5)}.fl[lang=ar]{font-family:Alexandria}.fl.g{background:var(--gold);color:var(--ink)}.fl.o{background:var(--ocean)}
.sh{left:0;right:0;bottom:0;height:470px;border-radius:32px 32px 0 0;background:#1d1f23;padding:26px 24px}
.sh p{font:500 21px/1.35 "Readex Pro"}.sh small{display:block;margin-top:14px;font:400 14px "Readex Pro";color:rgba(244,242,237,.6)}
.big{font:700 104px/1 Unbounded;letter-spacing:-.06em;color:var(--gold);margin:4px 0 12px}
.nd{left:18px;right:18px;height:72px;border-radius:20px;background:#1b1d20;border:2px solid #2d3034;display:flex;align-items:center;gap:15px;padding:0 18px;font:600 19px "Readex Pro"}
.nd i{width:15px;height:15px;border-radius:50%;background:var(--gold);flex:none}
.ln{left:33px;width:4px;background:var(--gold);transform-origin:0 0}
.dot{border-radius:50%;background:var(--gold)}
.ring{width:76px;height:76px;margin:-38px;border-radius:50%;border:4px solid var(--gold);z-index:9}
.zero{background:#1b1d20;border-radius:24px;padding:14px 20px 12px;margin-bottom:10px}.zero p{font:500 17px "Readex Pro";color:rgba(244,242,237,.7)}.zero b{display:block;font:700 66px/1.05 Unbounded;letter-spacing:-.05em}
.c{left:0;right:0;text-align:center}
#k{top:50%;display:grid;justify-items:center}#k b{font:700 116px/1.06 Unbounded;letter-spacing:-.04em}.tall #k b{font-size:104px}#k [lang=ar]{font:500 54px/1.5 Alexandria;color:rgba(244,242,237,.78);margin-top:26px}
.w{display:inline-block;overflow:hidden;padding:.05em .06em .16em;margin:-.05em -.06em -.16em;vertical-align:top}.w>span{display:inline-block}
#e{top:0;height:100%;display:grid;align-content:center;justify-items:center}.wide #e{padding-bottom:150px}.tall #e{padding-bottom:220px}
#e img{width:520px}#e b{font:700 62px/1.1 Unbounded;letter-spacing:-.03em;margin-top:54px}#e [lang=ar]{font:500 44px/1.5 Alexandria;margin-top:14px;color:rgba(244,242,237,.8)}
#dv,.fl,#glow{will-change:transform}</style><div class="${W?"wide":"tall"}"><div id="s">
<div id="glow"></div>
<div id="dv"><div class="bz"></div><div class="scr">
  <div class="pg" id="p1"><div class="ti"><span>Work group</span><span class="bg" id="bdg">3</span></div>
    <div class="bb">Where’s the file?</div><div class="bb r" lang="ar">أي نسخة؟</div><div class="bb">Who approved this?</div><div class="bb r" lang="ar">مين المسؤول؟</div><div class="bb">Final_v7.xlsx</div><div class="bb r" lang="ar">بتهون.</div><div class="bb">Any update?</div></div>
  <div class="pg" id="p2"><div class="ti"><span>Risk check</span></div>
    <div class="row">Approvals<u></u></div><div class="row">Stock<u></u></div><div class="row" id="cash">Cash<u></u></div><div class="row">Contracts<u></u></div><div class="row">Payroll<u></u></div></div>
  <div id="scan" style="left:0;right:0;height:3px;background:var(--gold);box-shadow:0 0 26px 6px rgba(226,168,17,.45)"></div>
  <div class="sh" id="sh"><div class="big" id="pc">5%</div><p>of revenue is lost to fraud, every year.</p><small>Expert estimate, ACFE 2026</small></div>
  <div class="pg" id="p3"><div class="ti"><span>The system</span></div></div>
  <div class="pg" id="p4"><div class="ti"><span>Today</span></div><div class="zero"><p>Waiting on you</p><b id="z">12</b></div>
    <div class="row">Approvals<u></u></div><div class="row">Stock<u></u></div><div class="row">Cash<u></u></div><div class="row">Contracts<u></u></div></div>
  <div class="ring" id="tap"></div>
  <div class="sb"><span>9:41</span><i></i></div>
</div></div>
<div id="fls"></div>
<div class="c" id="k"><b><span class="w"><span>We</span></span> <span class="w"><span>bring</span></span> <span class="w"><span>order</span></span><br><span class="w"><span>to</span></span> <span class="w"><span>work.</span></span></b><span lang="ar">منرتّب الشغل.</span></div>
<div class="dot" id="dt" style="width:44px;height:44px;margin:-22px"></div>
<div class="c" id="e"><img src="${logo}" alt=""><b>engineering change.</b><span lang="ar">ترتيب الأنظمة.</span></div>
</div></div>`;


const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const p=(t,a,d)=>cl((t-a)/d),out=x=>1-Math.pow(1-x,4),io=x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,inn=x=>x**3,
 sp=x=>x<=0?0:x>=1?1:1-Math.exp(-6.5*x)*Math.cos(9.5*x);           /* a spring: lands a little past, then settles */
const S=(e,o)=>{for(const k in o)e.style[k]=o[k]},vis=(e,o)=>S(e,{opacity:o,visibility:o<=.002?'hidden':'visible'});
/* headlines */
const HS=[[0,2,'','Your business<br>grew.','شغلكم كبر.'],[2,4,'','So did the<br>complexity.','والتعقيد كبر معه.'],[6,10,'1/3','Find<br>the risk.','منلاقي الخطر.'],[10,14,'2/3','Build<br>the system.','منبني النظام.'],[14,18,'3/3','Your team<br>runs it.','وفريقكم بيمشّيه.']]
 .map(([a,b,n,en,ar])=>{const h=document.createElement('div');h.className='h';h.innerHTML=(n?`<em>${n}</em>`:'')+'<b>'+en.split('<br>').map(l=>l.split(' ').map(w=>`<span class="w"><span>${w}</span></span>`).join(' ')).join('<br>')+`</b><span lang="ar">${ar}</span>`;$('#s').append(h);return{a,b,h,w:[...h.querySelectorAll('.w>span')],ar:h.lastChild,n:n&&h.firstChild}});
/* loose messages: [text, class, wide x,y, tall x,y, turn] */
const FL=[['Who has the password?','',820,90,40,560,-7],['وين الملف؟','o',1640,190,770,610,8],['Urgent!!','g',1010,330,60,860,-10],['Final_v8.xlsx','',1590,430,700,880,6],['مشّيها هالمرة.','o',860,800,30,1190,7],['Did we pay this?','',1500,690,640,1180,-6],['Copy of copy (2)','',1010,930,40,1500,-5],['بكرا بنشوف.','g',1580,900,650,1470,9],['Who approved it?','',120,120,330,1690,4],['من وين هالرقم؟','',250,880,560,700,-8]]
 .map(([x,c,wx,wy,tx,ty,r],i)=>{const e=document.createElement('div');e.className='fl '+c;e.textContent=x;if(/[؀-ۿ]/.test(x))e.lang='ar';e.style.position='absolute';$('#fls').append(e);return{e,x:W?wx:tx,y:W?wy:ty,r,t:2.0+i*.17}});
/* the flow, screen 2/3 */
const ND=['Request','AI checks it','A person decides','Done'].map((x,i)=>{const e=document.createElement('div');e.className='nd';e.innerHTML='<i></i>'+x;const l=document.createElement('div');l.className='ln';if(i<3)$('#p3').append(l);$('#p3').append(e);e.style.position=l.style.position='absolute';return{e,l,y:106+i*98,fx:[-70,90,-110,60][i],fy:[60,-40,30,-90][i],r:[-13,10,8,-12][i],t:10.25+i*.25}});
const pk=document.createElement('div');pk.className='dot';S(pk,{position:'absolute',width:'22px',height:'22px',margin:'-11px',boxShadow:'0 0 26px rgba(226,168,17,.9)'});$('#p3').append(pk);
$$('.row u').forEach(u=>u.innerHTML='<svg viewBox="0 0 16 16"><path d="M3 8.5l3.4 3.4L13 4.8" fill="none" stroke="#111214" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/></svg>');
const bb=$$('#p1 .bb'),r2=$$('#p2 .row'),r4=$$('#p4 .row'),kw=$$('#k .w>span'),CX=W?960:540,CY=W?540:960,DS=W?1.85:2.35;
function tick(r,k){const u=r.lastChild;S(u,{background:`rgba(226,168,17,${k})`,borderColor:k?'#E2A811':'rgba(244,242,237,.3)',transform:`scale(${1+.35*Math.sin(Math.PI*k)})`});u.firstChild.firstChild.style.strokeDashoffset=1-k}
function R(t){
 /* headlines rise word by word and leave upward */
 for(const o of HS){const on=t>=o.a-.01&&t<o.b+.02;vis(o.h,on?1:0);if(!on)continue;const x=inn(p(t,o.b-.2,.2));
  o.w.forEach((w,i)=>w.style.transform=`translateY(${(1-out(p(t,o.a+.04+i*.07,.5)))*115-x*115}%)`);
  S(o.ar,{opacity:out(p(t,o.a+.32,.4))*(1-x),transform:`translateY(${(1-out(p(t,o.a+.32,.5)))*26-x*20}px)`});if(o.n)S(o.n,{opacity:(1-x)*p(t,o.a,.15),transform:`scale(${.5+.5*sp(p(t,o.a,.6))})`})}
 /* device: springs in, shakes under the mess, is swallowed at 4 s, returns at 6 s, kicks on every step */
 const inA=sp(p(t,.05,1)),inB=sp(p(t,5.8,1)),gone=t<5?inn(p(t,3.72,.26)):0,end=inn(p(t,17.75,.3));
 const shake=t>2.2&&t<4?(t-2.2)/1.8:0,kick=[10,14].reduce((a,b)=>a+Math.sin(Math.PI*p(t,b-.12,.5)),0);
 const up=t<4.5?1-inA:1-inB,rise=up*(W?1050:1300)+end*1500;
 vis($('#dv'),t<4?1-gone:t<5.7?0:1);
 $('#dv').style.transform=`perspective(1700px) translate(${Math.sin(t*61)*7*shake}px,${rise+Math.sin(t*1.7)*6}px) scale(${DS*(1-.75*gone)*(1-.045*kick)*(1+.012*Math.sin(t*.9))}) rotateY(${(W?-9:0)+kick*15+up*14+Math.sin(t*.8)*2.2}deg) rotateX(${up*12}deg) rotate(${Math.sin(t*47)*1.3*shake}deg)`;
 vis($('#glow'),R.glow*(t<4?.35*p(t,0,.8)+.25*p(t,2,2)-.6*gone:p(t,4,.12)*(1-.22*p(t,4.1,.9))));$('#glow').style.transform=(t>4&&t<5.9)||t>18?`translate(${W?-410:0}px,${W?-90:-550}px) scale(${1+.1*Math.sin(t*1.5)})`:`scale(${1+.05*Math.sin(t*1.5)})`;
 /* screens slide like an app */
 const pg=(id,a,b)=>{const e=$(id),i=io(p(t,a-.18,.36)),o=io(p(t,b-.18,.36));vis(e,t>a-.2&&t<b+.2?1:0);e.style.transform=`translateX(${(1-i)*338-o*338}px)`};
 vis($('#p1'),t<4.2?1:0);pg('#p2',5,10);pg('#p3',10,14);pg('#p4',14,99);
 bb.forEach((b,i)=>{const s=i<4?.45+i*.4:2+(i-4)*.3;S(b,{transform:`scale(${sp(p(t,s,.55))})`,opacity:p(t,s,.08)})});
 const n=t<2?3+Math.floor(p(t,.45,1.5)*5):8+Math.floor(inn(p(t,2,1.6))*91);$('#bdg').textContent=n>98?'99+':n;
 for(const f of FL){const s=sp(p(t,f.t,.6)),g=io(p(t,3.6,.4)),x=f.x+(CX-150-f.x)*g,y=f.y+(CY-40-f.y)*g;vis(f.e,t<4?p(t,f.t,.06):0);f.e.style.transform=`translate(${x}px,${y+Math.sin(t*5+f.x)*5}px) rotate(${f.r*(1+g*8)}deg) scale(${s*(1-.96*g)})`}
 /* everything collapses into one point, and the point opens into the line */
 const d=$('#dt'),dk=t<4.9?sp(p(t,3.85,.35)):0;vis(d,t>3.85&&t<4.3?1:0);d.style.transform=`translate(${CX}px,${CY}px) scale(${dk*(1-out(p(t,4,.28)))*1.5})`;d.style.left=d.style.top=0;
 const kx=inn(p(t,5.75,.22));vis($('#k'),t>4&&t<6?1:0);$('#k').style.transform=`translateY(-50%) scale(${1.0+.035*p(t,4,2)})`;
 kw.forEach((w,i)=>w.style.transform=`translateY(${(1-out(p(t,4.02+i*.11,.5)))*115-kx*115}%)`);S($('#k [lang=ar]'),{opacity:out(p(t,4.7,.4))*(1-kx)});
 /* 1/3 the scan stops at Cash, then the number */
 const sc=io(p(t,6.45,.85));vis($('#scan'),t>6.45&&t<7.6?1-p(t,7.2,.1):0);$('#scan').style.top=(100+sc*180)+'px';
 r2.forEach((r,i)=>{const hit=6.62+i*.2;if(i<2)tick(r,out(p(t,hit,.25)));else tick(r,0)});const c=out(p(t,7.28,.25));S($('#cash'),{background:c>0?`rgb(${27+199*c},${29+139*c},${32-15*c})`:'',color:c>.5?'#111214':'',transform:`scale(${1+.05*Math.sin(Math.PI*p(t,7.28,.45))})`});$('#cash u').style.borderColor=c>.5?'#111214':'rgba(244,242,237,.3)';
 const sh=sp(p(t,7.95,.7));$('#sh').style.transform=`translateY(${(1-sh)*480}px) translateX(${-io(p(t,9.82,.36))*338}px)`;vis($('#sh'),t>7.95&&t<10.2?1:0);$('#pc').textContent=Math.round(5*p(t,8.05,.5))+'%';
 r2.forEach((r,i)=>r.style.opacity=i===2?1:1-.55*p(t,7.4,.3));
 /* 2/3 scattered parts snap into one line, then work runs through it */
 ND.forEach((o,i)=>{const k=sp(p(t,o.t+.35,.6)),v=out(p(t,o.t-.25,.3));S(o.e,{top:o.y+'px',opacity:v,transform:`translate(${o.fx*(1-k)}px,${o.fy*(1-k)}px) rotate(${o.r*(1-k)}deg)`});const pass=p(t,12+i*.33,.2);o.e.style.borderColor=pass>0?'#E2A811':'#2d3034';if(i===3){S(o.e,{background:pass>0?'#E2A811':'',color:pass>0?'#111214':''});o.e.firstChild.style.background=pass>0?'#111214':''}
  if(i<3)S(o.l,{top:o.y+72+'px',height:'26px',transform:`scaleY(${out(p(t,11.35+i*.12,.25))})`})});
 const run=io(p(t,11.95,1.1));vis(pk,t>11.9&&t<13.05?1:0);S(pk,{left:'35px',top:(142+run*294)+'px'});
 /* 3/3 ticks land on the beat while the counter falls to zero */
 r4.forEach((r,i)=>tick(r,out(p(t,14.75+i*.5,.25))));const left=12-Math.round(12*io(p(t,14.7,1.8)));$('#z').textContent=left;S($('#z'),{color:left?'':'#E2A811',transform:`scale(${1+.16*Math.sin(Math.PI*p(t,16.0,.4))})`,transformOrigin:'0 60%'});
 /* taps */
 const T=[[7.7,140,293],[13.4,169,436]].find(([a])=>t>=a-.05&&t<a+.45),tp=$('#tap');vis(tp,T?1-p(t,T[0]+.15,.3):0);if(T)S(tp,{left:T[1]+'px',top:T[2]+'px',transform:`scale(${.35+.85*out(p(t,T[0],.45))})`});
 /* end card */
 const E=[$('#e img'),$('#e b'),$('#e [lang=ar]')];vis($('#e'),t>18?1:0);E.forEach((e,i)=>{const a=18.02+i*.22;S(e,{opacity:out(p(t,a,.3)),transform:i?`translateY(${(1-out(p(t,a,.6)))*50}px)`:`scale(${.6+.4*sp(p(t,a,.8))})`})})}

R.glow=1;return R};
