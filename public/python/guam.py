# The sky looking north from Guam, and one star's path across it.
from array import array
from math import atan2, cos, degrees, pi, radians, sin, tan

LATITUDE = radians(13.44)   # Guam. Polaris sits this high above the sea.
stars = []                  # filled from stars.txt: turn, height and the star's own color
trails = array("f")
PAINTS = {"gold": 5, "green": 6}   # 0 to 4 are the real colors of stars


def paint(color, own, away):
    """Turn a color word into a paint number for one star."""
    if color == "starlight":
        return own
    if color == "rainbow":
        return 7 + int(degrees(away) / 4) % 10   # ten bands, counting out from Polaris
    return PAINTS[color]


def place(turn, height):
    """Where a star stands on the flat picture. (0, 0) is north, on the horizon."""
    east = -cos(height) * sin(turn)
    north = sin(height) * cos(LATITUDE) - cos(height) * sin(LATITUDE) * cos(turn)
    up = sin(height) * sin(LATITUDE) + cos(height) * cos(LATITUDE) * cos(turn)
    flat = 2 / (1 + north)
    return east * flat, up * flat


def draw(star, hours, color="starlight"):
    """Every star runs on a circle. Find it, then where the trail starts and ends."""
    turn = hours * 15   # the sky turns 15 degrees an hour
    first, height, own = star
    away = pi / 2 - height
    top = 2 * tan((LATITUDE + away) / 2)
    bottom = 2 * tan((LATITUDE - away) / 2)
    middle = (top + bottom) / 2
    x, y = place(first, height)
    start = atan2(y - middle, x)
    x, y = place(first + radians(turn), height)
    end = atan2(y - middle, x)
    while end < start:
        end += 2 * pi
    trails.extend((middle, (top - bottom) / 2, start, end, paint(color, own, away)))


with open("stars.txt") as file:
    for line in file:
        turn, height, _, own = line.split()
        stars.append((radians(float(turn)), radians(float(height)), int(own)))
