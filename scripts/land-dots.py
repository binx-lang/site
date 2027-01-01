"""
Makes src/lib/land.json, the dots that the map of the page /places is drawn with, from
land-110m.json of the npm package world-atlas 2.0.2 (Natural Earth, public domain):

    python3 -I scripts/land-dots.py land-110m.json src/lib/land.json

The same projection as src/lib/places.ts: WIDTH, NORTH, PER_LAT.
"""
import json, sys

WIDTH, NORTH, SOUTH, PER_LAT, STEP = 1000, 84, -57, 3.3, 8

world = json.load(open(sys.argv[1]))
sx, sy = world["transform"]["scale"]
tx, ty = world["transform"]["translate"]
arcs = []
for arc in world["arcs"]:
    x = y = 0
    line = []
    for dx, dy in arc:
        x += dx
        y += dy
        line.append((x * sx + tx, y * sy + ty))
    arcs.append(line)

rings = []
for shape in world["objects"]["land"]["geometries"]:
    for polygon in shape["arcs"] if shape["type"] == "MultiPolygon" else [shape["arcs"]]:
        for ring in polygon:
            points = []
            for i in ring:
                points += (arcs[i] if i >= 0 else arcs[~i][::-1])[1 if points else 0:]
            # Land on both sides of the map's edge (Fiji): one piece, and not a band around the world.
            whole = points[:1]
            for lon, lat in points[1:]:
                before = whole[-1][0]
                whole.append((lon + 360 * round((before - lon) / 360), lat))
            rings.append(whole)


def on_land(lon, lat):
    inside = {-360: False, 0: False, 360: False}
    for ring in rings:
        for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
            if (y1 > lat) != (y2 > lat):
                edge = (x2 - x1) * (lat - y1) / (y2 - y1) + x1
                # The same point again, one turn to the left and one to the right.
                for turn in (-360, 0, 360):
                    inside[turn] ^= lon + turn < edge
    return any(inside.values())


rows = []
y = STEP / 2
while y < (NORTH - SOUTH) * PER_LAT:
    lat = NORTH - y / PER_LAT
    row = [c for c in range(WIDTH // STEP) if on_land((c + 0.5) * STEP * 360 / WIDTH - 180, lat)]
    rows.append(row)
    y += STEP
json.dump({"step": STEP, "rows": rows}, open(sys.argv[2], "w"), separators=(",", ":"))
print(sum(map(len, rows)), "dots")
