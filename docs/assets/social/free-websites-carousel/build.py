# Generates slide-1..8.html for the 3 free websites carousel (brand v2).
import re
wm=re.search(r'(<svg class="wm".*?</svg>)',open('../../brand/horizon/4-pass.html').read(),re.S).group(1)
H='../../brand/horizon/'
head='''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Free websites carousel, slide {n} of 8</title>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1080px;height:1350px;overflow:hidden;background:#000000}}
body{{font-family:"Inter Tight",sans-serif;color:#F4F4F1;-webkit-font-smoothing:antialiased;position:relative;font-feature-settings:"kern" 1,"liga" 1,"calt" 1}}
.bg{{position:absolute;left:0;top:0;width:100%;height:100%}}.a{{position:absolute}}
.mono{{font-family:"JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.06em;white-space:nowrap}}
.sq{{display:inline-block;width:.46em;height:.46em;background:#F2580F;margin-right:.62em;vertical-align:.1em}}
h1{{font-weight:500;letter-spacing:-.045em;line-height:1.02;text-wrap:balance}}.dim{{color:#77777C;display:block}}i{{font-style:normal;color:#F2580F}}
.sub{{font-size:40px;line-height:1.4;letter-spacing:-.01em;color:#BDBDB8;text-wrap:pretty}}
.wm{{display:block;width:100%;height:auto}}
.win{{background:#141418;border:1px solid #2C2C35;border-radius:12px;overflow:hidden}}.bar{{display:flex;align-items:center;gap:10px;height:44px;padding:0 18px;border-bottom:1px solid #2C2C35}}
.bar b{{width:11px;height:11px;border-radius:50%;background:#2C2C35;display:block}}.bar span{{margin-left:12px;font-family:"JetBrains Mono",monospace;font-size:22px;color:#BDBDB8}}
.win img{{display:block;width:100%;object-fit:cover;object-position:top}}
.row{{display:flex;justify-content:space-between;align-items:baseline;padding:30px 0;border-top:2px solid #2C2C35}}</style></head><body>'''
# Grid: label y=86 · headline y=200 at 100px · content y=560 · footer y=1288
SIZE,TOP,CONTENT=100,200,560
def page(n,dim,bright,sub=None,bg=None,bgtop=0,extra='',stop=False,label='3 free websites',note=None):
    b=f'<img class="bg" src="{H}{bg}" alt="" style="top:{bgtop}px">' if bg else ''
    r=f'<div class="a mono" style="right:86px;bottom:74px;font-size:22px;color:#BDBDB8">{n:02d} / 08</div>'
    s=f'<p class="sub" style="max-width:820px">{sub}</p>' if sub else ''
    nt=f'<p class="mono" style="margin-top:36px;font-size:22px;color:#BDBDB8">{note}</p>' if note else ''
    if s or nt: extra=f'<div class="a" data-content style="left:86px;top:{CONTENT}px;width:908px">{s}{nt}</div>'+extra
    return head.format(n=n)+b+f'''
<div class="a mono" style="left:86px;top:86px;font-size:26px"><span class="sq"></span>{label}</div>
<div class="a" data-head style="left:82px;top:{TOP}px;width:910px"><h1 style="font-size:{SIZE}px"><span class="dim">{dim}</span>{bright}{'<i>.</i>' if stop else ''}</h1></div>{extra}
<div class="a" style="left:86px;bottom:62px;width:165px">{wm}</div>{r}</body></html>'''
def win(f,u,a,h,pos='top'):return f'<div class="win"><div class="bar"><b></b><b></b><b></b><span>{u}</span></div><img src="shots/{f}.png" alt="{a}" style="height:{h}px;object-position:{pos}"></div>'
DOTS='<div class="a" aria-hidden="true" style="left:86px;top:770px;width:908px;height:420px;background-image:radial-gradient(#2C2C35 3.5px,transparent 3.5px);background-size:30px 30px;-webkit-mask-image:linear-gradient(to bottom,transparent,#000000 35%,#000000 55%,transparent)"></div>'
S={}
def ph(f,w,h,r=34):return f'<div style="width:{w}px;background:#141418;border:2px solid #2C2C35;border-radius:{r+8}px;padding:8px"><img src="shots/{f}-mobile.png" alt="{f} website on a phone" style="display:block;width:100%;height:{h}px;object-fit:cover;object-position:top center;border-radius:{r}px"></div>'
def cap(u,d,x):return f'<div class="a" style="left:{x}px;top:1092px;width:300px;text-align:center"><div class="mono" style="font-size:22px;color:#F4F4F1">{u}</div><div style="margin-top:6px;font-size:22px;letter-spacing:-.015em;color:#77777C">{d}</div></div>'
# Hero phone (Belcanto) taller in the centre; side phones share its bottom edge; one caption baseline.
proof=(f'<div class="a" data-content style="left:86px;top:604px;filter:brightness(.9)">{ph("deskspace",272,436,30)}</div>'
 f'<div class="a" style="left:722px;top:604px;filter:brightness(.9)">{ph("fishingchaos",272,436,30)}</div>'
 f'<div class="a" style="left:390px;top:516px">{ph("belcanto",300,524,32)}</div>'
 +cap("deskspace.com.au","Coworking, Australia",72)+cap("belcanto.co.nz","Facade maker, NZ",390)+cap("fishingchaos.com","Fishing app",708))
gaps=''.join(f'<div class="row"><span style="font-size:44px;letter-spacing:-.02em">{t}</span><span class="mono" style="font-size:22px;color:#77777C">0{k}</span></div>' for k,t in enumerate(['What you do','Who you are','What it costs','How to reach you'],1))
rows=[('Free · normally $500','Logo, website, social pages and all the words.'),('You pay','Your own domain and hosting. We tell you the cost first.'),('Monthly','Nothing for these 3.')]
card=f'<div class="a" data-content style="left:86px;top:{CONTENT}px;width:908px;background:#F3F0E8;color:#1D1D1F;border-radius:28px;overflow:hidden"><div class="mono" style="background:#F2580F;color:#0E0E10;display:flex;justify-content:space-between;padding:24px 40px;font-size:24px"><span>MuzMesh</span><span>3 free websites</span></div><div style="padding:4px 40px 32px">'+''.join(f'<div style="padding:24px 0;border-bottom:2px solid #D9D4C7"><div class="mono" style="font-size:22px;color:#595857">{k}</div><div style="margin-top:8px;font-size:36px;line-height:1.25;letter-spacing:-.02em;text-wrap:balance">{v}</div></div>' for k,v in rows)+'<div class="mono" style="margin-top:26px;font-size:22px;color:#595857">Ready in 5 working days · All in writing</div></div></div>'
S[1]=page(1,'Free websites','for 3 businesses.','Customers look you up before they call.<br>Here’s what goes wrong, and the fix.',bg='4-pass-bg.png',note='Free to enter · No monthly fee')
S[2]=page(2,'They looked you up.','Then went elsewhere.','It happens every day.<br>And you never hear about it.',extra=DOTS,label='The problem')
S[3]=page(3,'Why?','They couldn’t find:',extra=f'<div class="a" data-content style="left:86px;top:{CONTENT}px;width:908px">{gaps}<div style="border-top:2px solid #2C2C35"></div></div>',label='The problem')
fixwin='<div class="win" style="margin-top:40px"><div class="bar"><b></b><b></b><b></b><span>yourbusiness.com</span></div><div style="padding:4px 36px">'+''.join(f'<div style="padding:17px 0;{"border-top:2px solid #2C2C35" if k else ""}"><div class="mono" style="font-size:22px;color:#77777C">0{k+1} · {t}</div><div style="margin-top:6px;font-size:32px;letter-spacing:-.02em">{v}</div></div>' for k,(t,v) in enumerate([('What you do', 'Kitchens and bathrooms, fitted'), ('Who you are', 'Family-run, 12 years local'), ('What it costs', 'From £4,500, free quote'), ('How to reach you', 'Call or book online')]))+'</div></div>'
S[4]=page(4,'One clear page','answers all four.','You look trusted, and easy to call.',label='The fix').replace('</p></div>','</p>'+fixwin+'</div>',1)
S[5]=page(5,'Who builds it?','Our team. Real work.',extra=proof,label='Who we are')
S[6]=page(6,'Why free?','We need 3 examples.','Our new 5-day service needs its first 3&nbsp;examples. In return: honest feedback, and a review only if you’re happy.',extra=DOTS,label='The offer')
S[7]=page(7,'The deal,','in plain words.',extra=card,label='The offer')
S[8]=page(8,'Want one?','Tell us below',sub='Comment what your business does by Sunday&nbsp;21&nbsp;December. We’ll pick 3 and reply here. That’s all it takes.',bg='3-thread-bg.png',bgtop=430,stop=True,label='How to join',note='muzmeshcreative.com · AI-assisted, built on brand')
for n,s in S.items(): open(f'slide-{n}.html','w').write(s)
