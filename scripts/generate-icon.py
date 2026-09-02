#!/usr/bin/env python3
"""Render src/icons/icon128.png using only the standard library (no Pillow)."""

import pathlib
import struct
import zlib

SIZE = 128
SUPERSAMPLE = 4

BACKGROUND = (59, 91, 219)
SHEET = (255, 255, 255)

OUTPUT = pathlib.Path(__file__).resolve().parent.parent / "src" / "icons" / "icon128.png"


def rounded_rect(x0, y0, x1, y1, radius):
    def contains(x, y):
        if not (x0 <= x <= x1 and y0 <= y <= y1):
            return False
        cx = x0 + radius if x < x0 + radius else x1 - radius if x > x1 - radius else None
        cy = y0 + radius if y < y0 + radius else y1 - radius if y > y1 - radius else None
        if cx is None or cy is None:
            return True
        return (x - cx) ** 2 + (y - cy) ** 2 <= radius**2

    return contains


# (shape, color, opacity) painted back to front: tile, back sheet, front sheet, text lines.
LAYERS = [
    (rounded_rect(6, 6, 122, 122, 26), BACKGROUND, 1.0),
    (rounded_rect(34, 26, 82, 86, 7), SHEET, 0.5),
    (rounded_rect(46, 42, 94, 102, 7), SHEET, 1.0),
    (rounded_rect(56, 56, 84, 61, 2.5), BACKGROUND, 1.0),
    (rounded_rect(56, 69, 84, 74, 2.5), BACKGROUND, 1.0),
    (rounded_rect(56, 82, 76, 87, 2.5), BACKGROUND, 1.0),
]


def coverage(px, py, contains):
    hits = 0
    for i in range(SUPERSAMPLE):
        for j in range(SUPERSAMPLE):
            if contains(px + (i + 0.5) / SUPERSAMPLE, py + (j + 0.5) / SUPERSAMPLE):
                hits += 1
    return hits / SUPERSAMPLE**2


def render_pixel(px, py):
    # Premultiplied source-over compositing, un-premultiplied at the end.
    r = g = b = a = 0.0
    for contains, color, opacity in LAYERS:
        alpha = coverage(px, py, contains) * opacity
        if alpha == 0:
            continue
        r = color[0] * alpha + r * (1 - alpha)
        g = color[1] * alpha + g * (1 - alpha)
        b = color[2] * alpha + b * (1 - alpha)
        a = alpha + a * (1 - alpha)
    if a == 0:
        return (0, 0, 0, 0)
    return (round(r / a), round(g / a), round(b / a), round(a * 255))


def render_rows():
    rows = []
    for py in range(SIZE):
        row = bytearray([0])
        for px in range(SIZE):
            row.extend(render_pixel(px, py))
        rows.append(bytes(row))
    return b"".join(rows)


def chunk(tag, data):
    body = tag + data
    return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)


def write_png(path, rows):
    ihdr = struct.pack(">IIBBBBB", SIZE, SIZE, 8, 6, 0, 0, 0)
    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", zlib.compress(rows, 9))
        + chunk(b"IEND", b"")
    )
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(png)


if __name__ == "__main__":
    write_png(OUTPUT, render_rows())
    print(f"Wrote {OUTPUT}")
