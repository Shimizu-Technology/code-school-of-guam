"""Draw public/images/night.svg: the same stars as Home's lesson, seen straight up at Polaris.

python3 -I scripts/make_night.py <stars.txt> <night.svg>
Polaris is the middle, so turning the picture 15 degrees moves the sky on by one hour. Pages do that in CSS.
"""
import math
import sys

TRAIL = 2.2 * 15          # how long each trail is, in degrees
SCALE = 760 / 90          # pixels per degree away from Polaris
TINTS = ["#b9ccff", "#dfe8ff", "#fff6e6", "#ffdcae", "#ffbd8a"]
# brightest first: up to this magnitude, line width, opacity
STEPS = [(1.6, 2.6, 0.95), (2.6, 1.9, 0.8), (3.6, 1.35, 0.6), (4.7, 1, 0.38)]

groups = {}
for line in open(sys.argv[1]):
    turn, height, bright, tint = line.split()
    away, bright = 90 - float(height), float(bright)
    step = next((i for i, s in enumerate(STEPS) if bright <= s[0]), None)
    if step is None or away > 108:
        continue
    r = away * SCALE
    # the sky turns counterclockwise around Polaris, seen from the ground
    end = math.radians(-float(turn) - 90)
    begin = end + math.radians(TRAIL)
    at = lambda a: f"{r * math.cos(a):.0f} {r * math.sin(a):.0f}"
    dot = f"M{at(end)}h0"
    trail = f"M{at(begin)}A{r:.0f} {r:.0f} 0 0 0 {at(end)}"
    groups.setdefault((step, int(tint)), []).append((trail, dot))

size = 1840
out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-size // 2} {-size // 2} {size} {size}" fill="none" stroke-linecap="round">']
count = 0
for (step, tint), paths in sorted(groups.items()):
    _, width, alpha = STEPS[step]
    count += len(paths)
    out.append(f'<g stroke="{TINTS[tint]}"><path stroke-width="{width}" opacity="{alpha}" d="{"".join(p[0] for p in paths)}"/>'
               f'<path stroke-width="{width * 2.1:.1f}" opacity="{min(1, alpha + 0.25):.2f}" d="{"".join(p[1] for p in paths)}"/></g>')
out.append("</svg>")
open(sys.argv[2], "w").write("\n".join(out) + "\n")
print(count, "stars")
