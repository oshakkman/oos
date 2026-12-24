"""Turns clip.html into assets/film/oos-clip.js, so the home page can play the clip live inside its own background.
The clip then has no picture frame and no ground of its own: the page's 3D space runs behind it. Same scenes, same timing.
Usage: python3 live.py   (run it after any change to clip.html)"""
import re,json,pathlib
here=pathlib.Path(__file__).parent
s=(here/'clip.html').read_text()
css=re.search(r'<style>(.*?)</style>',s,re.S).group(1)
html=re.search(r'<body>(.*?)<script>',s,re.S).group(1)
js=re.search(r'<script>(.*?)</script>\s*$',s,re.S).group(1)
def sub(a,b,t,n=1):
    assert t.count(a)>=1,a
    return t.replace(a,b) if n==0 else t.replace(a,b,n)
css=sub(':root{',':host{',css)
css=sub('body{background:var(--ink);overflow:hidden}\n','',css)
css=sub('#s{position:relative;overflow:hidden;background:var(--ink);','#s{position:absolute;left:0;top:0;transform-origin:0 0;',css)
css+='#dv,.fl,#glow{will-change:transform}'
html=sub('src="/logo-white.png"','src="${logo}"',html)
js=js[:js.index('R(0);window.R=R;')]
js=sub("const Q=new URLSearchParams(location.search),W=Q.get('s')!=='tall';document.body.className=W?'wide':'tall';",'',js)
js=sub("const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]","const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)]",js)
js=sub("vis($('#glow'),(","vis($('#glow'),R.glow*(",js)
out='/* Made by _src/film/v4/live.py from clip.html. Do not edit by hand.\n   oosClip(host, wide, logo) draws the clip into host and returns R(t), which shows second t. R.glow is 0 to 1. */\nwindow.oosClip=function(host,W,logo){\nconst root=host.shadowRoot||host.attachShadow({mode:"open"});\nroot.innerHTML=`<style>'+css+'</style><div class="${W?"wide":"tall"}">'+html.strip()+'</div>`;\n'+js+'\nR.glow=1;return R};\n'
(here/'../../../assets/film/oos-clip.js').resolve().write_text(out)
