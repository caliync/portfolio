"""Poster-style project covers (991x1300). Writes one HTML page per cover into out/;
shoot.js then screenshots them into public/images/covers/. Run: npm run covers

Real screenshot behind a colour wash, the project's own fonts, and the logo tile
standing on the real screen laid flat like a print on a table."""
import sys, os, base64
import logos as art

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(os.path.dirname(os.path.dirname(HERE)), "public")  # images live in public/
OUT = os.path.join(HERE, "out")   # scratch folder, not committed
os.makedirs(OUT, exist_ok=True)

def uri(path):
    ext = path.rsplit(".", 1)[1].replace("jpg", "jpeg").replace("svg", "svg+xml")
    return f"data:image/{ext};base64," + base64.b64encode(open(path, "rb").read()).decode()

def tile_uri(slug):
    return "data:image/svg+xml;base64," + base64.b64encode(art.logo_svg(slug).encode()).decode()

P = [
    dict(slug="lakbaywise", logo="assets/logos/lakbaywise.png", bg="images/projects/lakbaywise-home.webp", floor="images/projects/lakbaywise-plan.webp",
         fonts="family=Plus+Jakarta+Sans:wght@600;700;800",
         title="LakbayWise", sub="AI-powered trip itineraries, starting in Calamba, Laguna"),
    dict(slug="mosswork", moss=True, laptop="tools/covers/in/mosswork-laptop.webp", contours="tools/covers/in/mosswork-contours.svg",
         fonts="family=Inter+Tight:wght@400;800&family=Instrument+Serif:ital@1&family=IBM+Plex+Mono:wght@500",
         label="A SAMPLE LAPTOP STORE", sub='A laptop store with a <i>live 3D</i> configurator'),
]

TPL_MOSS = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?{fonts}&display=block" rel="stylesheet">
<style>
html,body{{margin:0;width:991px;height:1300px;overflow:hidden;background:#121417}}
.glow{{position:absolute;inset:0;background:radial-gradient(62% 40% at 58% 66%,rgba(234,99,45,.42),rgba(234,99,45,0) 70%)}}
.contours{{position:absolute;inset:0;background:url({contours}) center/cover;opacity:.16}}
.label{{position:absolute;top:84px;left:64px;font:500 22px/1 "IBM Plex Mono";letter-spacing:.14em;color:#b9b8b4}}
.label:before{{content:"";display:inline-block;width:12px;height:12px;border-radius:50%;background:#ea632d;margin-right:14px}}
.word{{position:absolute;top:130px;left:58px;font:800 168px/1 "Inter Tight";letter-spacing:-.045em;color:#fff}}
.word span{{color:#ea632d}}
.sub{{position:absolute;top:340px;left:64px;right:64px;font:400 40px/1.25 "Inter Tight";color:#d4d3cf;letter-spacing:-.01em}}
.sub i{{font:italic 400 48px/1 "Instrument Serif";color:#ea632d;letter-spacing:0}}
.laptop{{position:absolute;left:-150px;bottom:40px;width:1290px;filter:drop-shadow(0 40px 50px rgba(0,0,0,.55))}}
.chips{{position:absolute;left:64px;bottom:64px;display:flex;gap:12px;font:500 19px/1 "IBM Plex Mono";letter-spacing:.08em;color:#d4d3cf}}
.chips b{{font-weight:500;padding:11px 16px;border:1px solid rgba(255,255,255,.22);border-radius:999px;background:rgba(18,20,23,.55)}}
</style></head><body>
<div class="contours"></div><div class="glow"></div>
<div class="label">{label}</div>
<div class="word">Mosswork<span>.</span></div>
<div class="sub">{sub}</div>
<img class="laptop" src="{laptop}">
<div class="chips"><b>NEXT.JS</b><b>POSTGRESQL</b><b>STRIPE</b></div>
</body></html>"""

TPL = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?{fonts}&display=block" rel="stylesheet">
<style>
html,body{{margin:0;width:991px;height:1300px;overflow:hidden;background:{base}}}
.bg{{position:absolute;inset:-40px;background:url({bg}) center/cover;filter:blur(10px) saturate(1.05);}}
.wash{{position:absolute;inset:0;background:{wash}}}
.grain{{position:absolute;inset:0;opacity:.07;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")}}
.mark{{position:absolute;top:40px;right:44px;width:92px;height:92px;border-radius:22px;box-shadow:0 10px 24px -10px rgba(0,0,0,.5)}}
.word{{position:absolute;top:270px;left:0;right:0;text-align:center;font-size:{wsize}px;line-height:1;white-space:nowrap;
  filter:drop-shadow(0 0 1px {glow}) drop-shadow(0 0 2px {glow}) drop-shadow(0 0 3px {glow}) drop-shadow(0 10px 18px rgba(0,0,0,.18))}}
.sub{{position:absolute;top:{subtop}px;left:60px;right:60px;text-align:center;font:800 27px/1.32 "{sub_font}";letter-spacing:.04em;text-transform:uppercase;color:{sub_color}}}
.stage{{position:absolute;left:0;right:0;bottom:0;height:560px;perspective:1100px;perspective-origin:50% 0%}}
.floor{{position:absolute;left:50%;bottom:-120px;width:1180px;height:740px;margin-left:-590px;border-radius:26px;overflow:hidden;
  transform:rotateX(64deg);transform-origin:50% 100%;background:url({floor}) center/cover;
  box-shadow:0 -2px 0 rgba(255,255,255,.35) inset, 0 40px 80px rgba(0,0,0,.6)}}
.floor:after{{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35),{floor_tint} 45%,rgba(0,0,0,.05))}}
.fade{{position:absolute;left:0;right:0;bottom:0;height:560px;background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,0) 70%,rgba(0,0,0,.28) 100%)}}
.shadow{{position:absolute;left:50%;bottom:150px;width:360px;height:70px;margin-left:-180px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(0,0,0,.62),rgba(0,0,0,.28) 55%,rgba(0,0,0,0));filter:blur(6px)}}
.photo{{position:absolute;left:50%;bottom:330px;width:400px;height:250px;margin-left:-200px;border:8px solid #F4EAE0;border-radius:16px;
  background:center/cover;transform:perspective(1200px) rotateX(9deg) rotateY(-7deg) rotateZ(-2deg);transform-origin:50% 100%;
  box-shadow:0 2px 0 #CBBFA9, 0 34px 50px -18px rgba(0,0,0,.75), 0 8px 18px rgba(0,0,0,.35)}}
.photo:after{{content:"";position:absolute;inset:0;border-radius:6px;background:linear-gradient(120deg,rgba(255,255,255,.22),rgba(255,255,255,0) 35%,rgba(0,0,0,0) 70%,rgba(0,0,0,.2))}}
.pshadow{{position:absolute;left:50%;bottom:306px;width:440px;height:46px;margin-left:-220px;border-radius:50%;
  background:radial-gradient(closest-side,rgba(0,0,0,.6),rgba(0,0,0,.25) 55%,rgba(0,0,0,0));filter:blur(8px)}}
.tile{{position:absolute;left:50%;bottom:178px;width:300px;height:300px;margin-left:-150px;transform:perspective(900px) rotateY(-14deg) rotateX(4deg);
  border-radius:68px;box-shadow:16px 0 0 -2px rgba(0,0,0,.22), 0 30px 50px -20px rgba(0,0,0,.55)}}
.tile img{{width:100%;height:100%;display:block;border-radius:68px}}
.tile:after{{content:"";position:absolute;inset:0;border-radius:68px;background:linear-gradient(115deg,rgba(255,255,255,.28),rgba(255,255,255,0) 40%,rgba(0,0,0,0) 70%,rgba(0,0,0,.18))}}
</style></head><body>
<div class="bg"></div><div class="wash"></div>
<img class="mark" src="{tile}">
<div class="word">{word}</div>
<div class="sub">{sub}</div>
<div class="stage"><div class="floor"></div><div class="fade"></div></div>
{hero_html}
<div class="grain"></div>
</body></html>"""

TPL_LOGO = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?{fonts}&display=block" rel="stylesheet">
<style>
html,body{{margin:0;width:991px;height:1300px;overflow:hidden;background:#EAF2FC}}
.bg{{position:absolute;inset:-40px;background:url({bg}) center/cover;filter:blur(14px) saturate(1.1)}}
.wash{{position:absolute;inset:0;background:linear-gradient(180deg,rgba(246,250,255,.97) 0%,rgba(238,246,255,.93) 52%,rgba(18,60,124,.38) 100%)}}
.logo{{position:absolute;top:118px;left:50%;width:680px;margin-left:-340px;display:block;filter:drop-shadow(0 18px 26px rgba(18,60,124,.22))}}
.title{{position:absolute;top:690px;left:0;right:0;text-align:center;font:800 31px/1.1 "Plus Jakarta Sans";letter-spacing:.14em;text-transform:uppercase;color:#12326B}}
.rule{{position:absolute;top:748px;left:50%;width:84px;height:5px;margin-left:-42px;border-radius:3px;background:linear-gradient(90deg,#2A6FCC,#E0921F)}}
.sub{{position:absolute;top:780px;left:60px;right:60px;text-align:center;font:600 30px/1.3 "Plus Jakarta Sans";color:#3C5A8C}}
.stage{{position:absolute;left:0;right:0;bottom:0;height:470px;perspective:1100px;perspective-origin:50% 0%}}
.floor{{position:absolute;left:50%;bottom:-130px;width:1100px;height:700px;margin-left:-550px;border-radius:26px;overflow:hidden;
  transform:rotateX(62deg);transform-origin:50% 100%;background:url({floor}) center/cover;
  box-shadow:0 -2px 0 rgba(255,255,255,.5) inset, 0 40px 80px rgba(8,30,70,.55)}}
.floor:after{{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,60,124,.28),rgba(18,60,124,.04) 45%,rgba(0,0,0,.05))}}
.pin{{position:absolute;right:46px;top:44px;width:96px;height:96px;border-radius:24px;background:#fff;box-shadow:0 10px 24px -10px rgba(8,30,70,.5);display:grid;place-items:center}}
.pin img{{width:78px}}
</style></head><body>
<div class="bg"></div><div class="wash"></div>
<img class="logo" src="{logo}">
<div class="title">{title}</div><div class="rule"></div><div class="sub">{sub}</div>
<div class="stage"><div class="floor"></div></div>
</body></html>"""

for p in P:
    if p.get("moss"):
        base = os.path.dirname(os.path.dirname(HERE))
        html = TPL_MOSS.format(fonts=p["fonts"], laptop=uri(os.path.join(base, p["laptop"])),
                               contours=uri(os.path.join(base, p["contours"])), label=p["label"], sub=p["sub"])
        open(os.path.join(OUT, p["slug"] + ".html"), "w").write(html)
        continue
    if p.get("logo"):
        html = TPL_LOGO.format(fonts=p["fonts"], bg=uri(os.path.join(ROOT, p["bg"])), floor=uri(os.path.join(ROOT, p["floor"])),
                               logo=uri(os.path.join(ROOT, p["logo"])), title=p["title"], sub=p["sub"])
        open(os.path.join(OUT, p["slug"] + ".html"), "w").write(html)
        continue
    if p.get("hero"):
        hero_html = f'<div class="pshadow"></div><div class="photo" style="background-image:url({uri(os.path.join(ROOT, p["hero"]))})"></div>'
    else:
        hero_html = '<div class="shadow"></div><div class="tile"><img src="' + tile_uri(p["slug"]) + '"></div>'
    html = TPL.format(hero_html=hero_html, bg=uri(os.path.join(ROOT, p["bg"])), floor=uri(os.path.join(ROOT, p["floor"])),
                      tile=tile_uri(p["slug"]), subtop=270 + p["wsize"] + 44, **{k: v for k, v in p.items() if k not in ("bg", "floor", "hero", "cover")})
    open(os.path.join(OUT, p.get("cover", p["slug"]) + ".html"), "w").write(html)
print("ok")
