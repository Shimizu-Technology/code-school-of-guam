"""Make public/directions/sky/{stars.txt,first.json} from the d3-celestial star list.

python3 -I make_sky.py stars.6.json <repo>/public/directions/sky
Stars: d3-celestial stars.6.json, (c) 2015 Olaf Frohn, BSD-3-Clause.
"""
import json, math, sys
from datetime import datetime, timezone
from pathlib import Path

WHEN = datetime(2027, 2, 6, 10, 0, tzinfo=timezone.utc)  # 8 p.m. in Guam on the planned Python opening
LAT, LON, HOURS = 13.44, 144.79, 3

days = (WHEN - datetime(2000, 1, 1, 12, tzinfo=timezone.utc)).total_seconds() / 86400
sidereal = (280.46061837 + 360.98564736629 * days + LON) % 360
rows = []
for f in json.loads(Path(sys.argv[1]).read_text())["features"]:
    ra, dec = f["geometry"]["coordinates"]
    mag, bv = f["properties"]["mag"], float(f["properties"]["bv"] or 0.4)
    if mag > 5.2 or dec < -45:
        continue
    # J2000 -> 2027 precession, enough to put Polaris in the right spot
    t = 27.1
    a, d = math.radians(ra), math.radians(dec)
    if dec < 88:
        ra += t * (3.075 + 1.336 * math.sin(a) * math.tan(d)) / 240
        dec += t * 20.04 * math.cos(a) / 3600
    else:
        ra, dec = 47.0, 89.37  # Polaris, February 2027
    tint = 0 if bv < 0 else 1 if bv < 0.35 else 2 if bv < 0.8 else 3 if bv < 1.25 else 4
    turn = (sidereal - ra) % 360
    # Leave out stars that stay behind the viewer or below the sea all night.
    seen = False
    for h in range(0, 10):
        H, D, P = math.radians(turn + h * 15), math.radians(dec), math.radians(LAT)
        up = math.sin(D) * math.sin(P) + math.cos(D) * math.cos(P) * math.cos(H)
        north = math.sin(D) * math.cos(P) - math.cos(D) * math.sin(P) * math.cos(H)
        seen |= up > 0 and north > -0.35
    if seen:
        rows.append((mag, f"{turn:.2f} {dec:.2f} {mag:.1f} {tint}"))
rows.sort()
out = Path(sys.argv[2])
(out / "stars.txt").write_text("\n".join(r for _, r in rows) + "\n")
print(len(rows), "stars, sidereal", round(sidereal, 2))
