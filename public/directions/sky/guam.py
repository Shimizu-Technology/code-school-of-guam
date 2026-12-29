# The sky looking north from Guam, and one star's path across it.
from array import array
from math import atan2, cos, pi, radians, sin, tan

LATITUDE = radians(13.44)   # Guam. Polaris sits this high above the sea.
stars = []                  # filled from stars.txt: turn, height, brightness, color
trails = array("f")


def place(turn, height):
    """Where a star stands on the flat picture. (0, 0) is north, on the horizon."""
    east = -cos(height) * sin(turn)
    north = sin(height) * cos(LATITUDE) - cos(height) * sin(LATITUDE) * cos(turn)
    up = sin(height) * sin(LATITUDE) + cos(height) * cos(LATITUDE) * cos(turn)
    flat = 2 / (1 + north)
    return east * flat, up * flat


def draw(star, turn):
    """Every star runs on a circle. Find it, then where the trail starts and ends."""
    first, height = star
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
    trails.extend((middle, (top - bottom) / 2, start, end))


with open("stars.txt") as file:
    for line in file:
        turn, height = line.split()[:2]
        stars.append((radians(float(turn)), radians(float(height))))
