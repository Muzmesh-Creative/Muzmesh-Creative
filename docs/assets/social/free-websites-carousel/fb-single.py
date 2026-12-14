# Facebook single-image version of the 3 free websites carousel (brand v2).
# Grid: margin 86 · label 86 · headline 200 (2 lines, 100px) · card · join · footer row; equal gaps between blocks.
src=open('build.py').read().split('S={}')[0]; exec(src)
rows=[('Free · normally $500','Logo, website, social pages and all the words.'),('You pay','Your own domain and hosting. We tell you the cost first.'),('Monthly','Nothing for these 3.')]
card=('<div class="a" id="card" style="left:86px;top:469px;width:908px;background:#F3F0E8;color:#1D1D1F;border-radius:24px;overflow:hidden">'
 '<div class="mono" style="background:#F2580F;color:#0E0E10;display:flex;justify-content:space-between;align-items:center;height:72px;padding:0 40px;font-size:22px"><span>What you get</span><span>Ready in 5 working days</span></div>'
 '<div style="padding:0 40px">'+''.join(f'<div style="padding:26px 0;{"border-bottom:2px solid #D9D4C7" if i<2 else ""}"><div class="mono" style="font-size:22px;color:#595857">{k}</div><div style="margin-top:10px;font-size:34px;line-height:1.25;letter-spacing:-.02em">{v}</div></div>' for i,(k,v) in enumerate(rows))+'</div></div>')
join='<div class="a" id="join" style="left:86px;top:1010px;width:908px"><p class="mono" style="font-size:22px;color:#F4F4F1"><span class="sq"></span>How to join</p><p style="margin-top:18px;font-size:40px;line-height:1.3;letter-spacing:-.02em;color:#F4F4F1">Comment what your business does by Sunday&nbsp;21&nbsp;December. We’ll pick 3 and reply.</p></div>'
h=page(1,'Free websites','for 3 businesses',extra=card+join,stop=True,label='Why free? We need 3 examples')
# Footer: one flex row so wordmark and text share a centre line
old_r='<div class="a mono" style="right:86px;bottom:74px;font-size:22px;color:#BDBDB8">01 / 08</div>'
assert old_r in h; h=h.replace(old_r,'')
import re
h=re.sub(r'<div class="a" style="left:86px;bottom:62px;width:165px">(<svg.*?</svg>)</div>',lambda m:f'<div class="a" id="foot" style="left:86px;right:86px;bottom:64px;display:flex;justify-content:space-between;align-items:center;padding-top:28px;border-top:2px solid #2C2C35"><div style="width:165px">{m.group(1)}</div><div class="mono" style="font-size:22px;color:#BDBDB8">muzmeshcreative.com · Free to enter</div></div>',h,flags=re.S)
h=h.replace('slide 1 of 8','Facebook single image')
open('fb-single.html','w').write(h)
