"""Generate the original, person-free cherry blossom scene used by the letter."""
from pathlib import Path
import math
import random

r = random.Random(132)
out = []
def add(s): out.append(s)
def use(name, x, y, scale=1, angle=0, opacity=1):
    add(f'<use href="#{name}" transform="translate({x:.1f} {y:.1f}) rotate({angle:.1f}) scale({scale:.3f})" opacity="{opacity:.2f}"/>')

add('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1600" preserveAspectRatio="xMidYMid slice">
<defs>
  <linearGradient id="sky" x2=".16" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#c7bfdc"/><stop offset=".32" stop-color="#f5d6df"/><stop offset=".61" stop-color="#ffe9db"/><stop offset="1" stop-color="#e8c9c6"/></linearGradient>
  <linearGradient id="ground" x2=".25" y2="1"><stop stop-color="#d9c1cb"/><stop offset=".5" stop-color="#e9d4cf"/><stop offset="1" stop-color="#bca8b5"/></linearGradient>
  <linearGradient id="path" x2=".16" y2="1"><stop stop-color="#f9e0d6"/><stop offset="1" stop-color="#d1b5b6"/></linearGradient>
  <linearGradient id="bark" x2="1" y2=".3"><stop stop-color="#574659"/><stop offset=".52" stop-color="#755367"/><stop offset="1" stop-color="#ab7880"/></linearGradient>
  <radialGradient id="light"><stop stop-color="#fff7df" stop-opacity=".9"/><stop offset="1" stop-color="#ffe6e4" stop-opacity="0"/></radialGradient>
  <radialGradient id="petal"><stop stop-color="#fff3f0"/><stop offset=".68" stop-color="#f5c6d4"/><stop offset="1" stop-color="#d995b0"/></radialGradient>
  <filter id="blur"><feGaussianBlur stdDeviation="13"/></filter>
  <g id="flower">
    <g fill="url(#petal)" stroke="#e7aec2" stroke-width=".45">
      <path d="M0 0 C-7 -4 -11 -14 -5 -18 Q-2 -20 0 -16 Q3 -20 6 -17 C12 -12 6 -4 0 0Z"/>
      <path transform="rotate(72)" d="M0 0 C-7 -4 -11 -14 -5 -18 Q-2 -20 0 -16 Q3 -20 6 -17 C12 -12 6 -4 0 0Z"/>
      <path transform="rotate(144)" d="M0 0 C-7 -4 -11 -14 -5 -18 Q-2 -20 0 -16 Q3 -20 6 -17 C12 -12 6 -4 0 0Z"/>
      <path transform="rotate(216)" d="M0 0 C-7 -4 -11 -14 -5 -18 Q-2 -20 0 -16 Q3 -20 6 -17 C12 -12 6 -4 0 0Z"/>
      <path transform="rotate(288)" d="M0 0 C-7 -4 -11 -14 -5 -18 Q-2 -20 0 -16 Q3 -20 6 -17 C12 -12 6 -4 0 0Z"/>
    </g>
    <circle r="2.8" fill="#c07794"/>
    <path d="M-1 0L-5 -5 M0 0L3 -6 M1 1L6 0 M0 1L-3 5" stroke="#bc8194" stroke-width=".8"/>
    <g fill="#f4d08c"><circle cx="-5" cy="-5" r="1"/><circle cx="3" cy="-6" r="1"/><circle cx="6" r="1"/><circle cx="-3" cy="5" r="1"/></g>
  </g>
</defs>
<path fill="url(#sky)" d="M0 0H900V1600H0Z"/>
<ellipse cx="475" cy="540" rx="440" ry="440" fill="url(#light)"/>
<g opacity=".43" filter="url(#blur)" fill="#fff3e9">
  <ellipse cx="410" cy="220" rx="215" ry="30"/><ellipse cx="660" cy="370" rx="185" ry="27"/>
</g>
<path d="M0 763 Q110 660 224 720 Q338 592 475 697 Q594 598 710 677 Q818 625 900 684 V1020H0Z" fill="#c7b5cb" opacity=".65"/>
<path d="M0 811 Q120 716 260 767 Q367 700 479 752 Q625 681 740 751 Q820 714 900 743 V1040H0Z" fill="#c7a8bc"/>
<path d="M0 920 Q220 839 450 893 Q680 843 900 907 V1600H0Z" fill="url(#ground)"/>
<path d="M425 889 Q442 1010 313 1160 Q198 1340 40 1600H900 Q723 1320 574 1130 Q477 1000 473 889Z" fill="url(#path)"/>
<g fill="none" stroke="#aa919c" opacity=".28" stroke-width="2">
 <path d="M423 905 Q425 1110 110 1600 M475 905 Q516 1130 839 1600"/>
 <path d="M370 1080 Q460 1094 534 1080 M300 1180 Q455 1205 602 1183 M224 1300 Q464 1337 698 1305 M122 1450 Q465 1500 810 1455"/>
</g>''')

# Distant flowering grove, softened by the atmospheric perspective.
for i in range(190):
    x = r.uniform(-30, 930)
    y = r.uniform(775, 909)
    if 380 < x < 520 and y > 858: continue
    rad = r.uniform(7, 25)
    add(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rad:.1f}" ry="{rad*.62:.1f}" fill="{r.choice(["#e6b8c9","#efc6d1","#f6d4d9","#d4a9bf"])}" opacity=".72"/>')
for i in range(180):
    x, y = r.uniform(0, 900), r.uniform(920, 1600)
    add(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r.uniform(1,5):.1f}" ry="{r.uniform(.6,2):.1f}" fill="#f8dce2" opacity=".65"/>')

def cluster(x, y, size, count):
    # Small blossoms layered over a soft mass of distant pink buds.
    for _ in range(max(2, count//4)):
        xx, yy = x+r.gauss(0,size*.48), y+r.gauss(0,size*.32)
        add(f'<ellipse cx="{xx:.1f}" cy="{yy:.1f}" rx="{size*.31:.1f}" ry="{size*.20:.1f}" fill="{r.choice(["#d99eb9","#e9b5c8","#f5cad4"])}" opacity=".72"/>')
    for _ in range(count):
        xx, yy = x+r.gauss(0,size*.5), y+r.gauss(0,size*.34)
        use('flower', xx, yy, r.uniform(.35,.87)*size/65, r.uniform(0,360), r.uniform(.76,1))

def branch(x, y, angle, length, width, depth):
    a = math.radians(angle)
    ex, ey = x+math.cos(a)*length, y+math.sin(a)*length
    bend = r.uniform(-.22,.22)*length
    nx, ny = -math.sin(a), math.cos(a)
    c1x, c1y = x+math.cos(a)*length*.34+nx*bend, y+math.sin(a)*length*.34+ny*bend
    c2x, c2y = x+math.cos(a)*length*.74+nx*bend, y+math.sin(a)*length*.74+ny*bend
    add(f'<path d="M{x+nx*width/2:.1f} {y+ny*width/2:.1f} C{c1x+nx*width*.4:.1f} {c1y+ny*width*.4:.1f} {c2x+nx*width*.32:.1f} {c2y+ny*width*.32:.1f} {ex+nx*width*.22:.1f} {ey+ny*width*.22:.1f} L{ex-nx*width*.22:.1f} {ey-ny*width*.22:.1f} C{c2x-nx*width*.32:.1f} {c2y-ny*width*.32:.1f} {c1x-nx*width*.4:.1f} {c1y-ny*width*.4:.1f} {x-nx*width/2:.1f} {y-ny*width/2:.1f}Z" fill="url(#bark)"/>')
    if width > 15:
        add(f'<path d="M{x:.1f} {y:.1f} Q{c1x:.1f} {c1y:.1f} {c2x:.1f} {c2y:.1f}" fill="none" stroke="#d3a0a1" stroke-width="{width*.065:.1f}" opacity=".55"/>')
    if depth <= 1:
        cluster(ex, ey, r.uniform(38,68), 16 if depth == 0 else 12)
    if depth:
        for offset in (-r.uniform(17,32), r.uniform(15,32)):
            branch(ex, ey, angle+offset, length*r.uniform(.64,.82), width*.61, depth-1)

branch(-32, 1150, -73, 380, 78, 4)
branch(954, 1110, -111, 365, 70, 4)
branch(-65, 450, -24, 250, 38, 3)
branch(945, 430, -158, 235, 35, 3)
add('<ellipse cx="460" cy="570" rx="215" ry="310" fill="url(#light)" opacity=".23"/>')
add('</svg>')
target = Path(__file__).resolve().parents[1] / 'public/letter-cherry-scene.svg'
target.write_text(''.join(out), encoding='utf-8')
print(target, target.stat().st_size)
