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
def page(n,dim,bright,sub=None,bg=None,bgtop=0,extra='',size=100,top=200,subgap=48,right=None,stop=False,label='3 free websites'):
    b=f'<img class="bg" src="{H}{bg}" alt="" style="top:{bgtop}px">' if bg else ''
    r=f'<div class="a mono" style="right:86px;bottom:74px;font-size:22px;color:#BDBDB8">{right or f"{n:02d} / 08"}</div>'
    s=f'<p class="sub" style="margin-top:{subgap}px;max-width:820px">{sub}</p>' if sub else ''
    return head.format(n=n)+b+f'''
<div class="a mono" style="left:86px;top:86px;font-size:26px"><span class="sq"></span>{label}</div>
<div class="a" style="left:82px;top:{top}px;width:910px"><h1 style="font-size:{size}px"><span class="dim">{dim}</span>{bright}{'<i>.</i>' if stop else ''}</h1>{s}</div>{extra}
<div class="a" style="left:86px;bottom:62px;width:165px">{wm}</div>{r}</body></html>'''
def win(f,u,a,h):return f'<div class="win"><div class="bar"><b></b><b></b><b></b><span>{u}</span></div><img src="shots/{f}.png" alt="{a}" style="height:{h}px"></div>'
S={}
S[1]=page(1,'Free websites','for 3 small businesses.','Here’s why, and what’s included.',bg='4-pass-bg.png',top=190,size=108,right='No card · No monthly fee')
S[2]=page(2,'Why free?','We need 3 real examples.','We’re launching a new service. In return: honest feedback, and a short review only if you’re happy.',size=108)
proof=f'<div class="a" style="left:86px;top:430px;width:908px">{win("belcanto","belcanto.co.nz","Belcanto website",330)}<div style="display:flex;gap:22px;margin-top:22px"><div style="flex:1">{win("deskspace","deskspace.com.au","Deskspace website",200)}</div><div style="flex:1">{win("fishingchaos","fishingchaos.com","Fishing Chaos website",200)}</div></div></div>'
S[3]=page(3,'Not sure who we are?','Sites our team has built.',extra=proof,top=180,size=80)
S[4]=page(4,'A customer looked you up.','Then they called someone else.',size=108)
gaps=''.join(f'<div class="row"><span style="font-size:44px;letter-spacing:-.02em">{t}</span><span class="mono" style="font-size:22px;color:#77777C">0{k}</span></div>' for k,t in enumerate(['What you do','Who you are','What it costs','How to reach you'],1))
S[5]=page(5,'Why?','They couldn’t find:',extra=f'<div class="a" style="left:86px;top:520px;width:908px">{gaps}</div>',size=108)
S[6]=page(6,'One clear page','answers all four.','You look trusted, and easy to call.',size=108)
rows=[('Free · normally $500','Logo, website, social pages and all the words.'),('You pay','Your own domain and hosting. We tell you the cost first.'),('Monthly','Nothing for these 3.')]
card='<div class="a" style="left:86px;top:430px;width:908px;background:#F3F0E8;color:#1D1D1F;border-radius:28px;overflow:hidden"><div class="mono" style="background:#F2580F;color:#0E0E10;display:flex;justify-content:space-between;padding:24px 40px;font-size:24px"><span>MuzMesh</span><span>3 free websites</span></div><div style="padding:8px 40px 34px">'+''.join(f'<div style="padding:28px 0;border-bottom:2px solid #D9D4C7"><div class="mono" style="font-size:22px;color:#595857">{k}</div><div style="margin-top:10px;font-size:40px;line-height:1.25;letter-spacing:-.02em;text-wrap:balance">{v}</div></div>' for k,v in rows)+'<div class="mono" style="margin-top:28px;font-size:22px;color:#595857">Ready in 5 working days · All in writing</div></div></div>'
S[7]=page(7,'The deal,','in plain words.',extra=card,top=180,size=96)
S[8]=page(8,'Want one?','Tell us what your business does',sub='Comment by [date]. We’ll pick 3 and reply here. No card needed.',bg='3-thread-bg.png',bgtop=420,size=100,stop=True,
 extra='<div class="a mono" style="left:86px;top:690px;font-size:22px;color:#BDBDB8">[Your name] · MuzMesh Creative · AI-assisted, built on brand</div>')
for n,s in S.items(): open(f'slide-{n}.html','w').write(s)
