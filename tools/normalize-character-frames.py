"""Audit/clean the shipped character atlas (Pillow required).

python tools/normalize-character-frames.py --output /tmp/characters.png
Review the output before replacing public/game-assets/survival-characters.png.
Only character frames are supported: disconnected UI/terrain pieces are intentional.
No scaling: pixel-art resolution and 128px frame coordinates stay unchanged.
"""
import argparse
import json
from pathlib import Path
from PIL import Image


def restore_full_frames(atlas, source):
    """Recover sprites crossing the original generated sheet's nominal grid.

    Measured on the original 1254x1254 sheet, not on the already cropped atlas.
    These boxes include the eye's upper stalks and the demon's complete wings.
    """
    if source.size != (1254, 1254):
        raise ValueError('Restoration requires the original 1254x1254 character sheet')
    result = atlas.copy()
    for index, box in {23: (760, 960, 975, 1220),
                       24: (980, 955, 1254, 1225)}.items():
        sprite = source.crop(box).convert('RGBA')
        sprite.putalpha(sprite.getchannel('A').point(lambda a: a if a > 16 else 0))
        sprite = sprite.crop(sprite.getchannel('A').getbbox())
        scale = min(112 / sprite.width, 112 / sprite.height)
        sprite = sprite.resize((round(sprite.width * scale), round(sprite.height * scale)),
                               Image.Resampling.NEAREST)
        frame = Image.new('RGBA', (128, 128))
        frame.alpha_composite(sprite, ((128 - sprite.width) // 2, (128 - sprite.height) // 2))
        result.paste(frame, (index % 5 * 128, index // 5 * 128))
    return result


def components(image):
    alpha = image.getchannel('A')
    remaining = {(x, y) for y in range(image.height) for x in range(image.width)
                 if alpha.getpixel((x, y)) > 16}
    groups = []
    while remaining:
        seed = min(remaining, key=lambda p: (p[1], p[0]))
        remaining.remove(seed)
        group, pending = {seed}, [seed]
        while pending:
            x, y = pending.pop()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                point = x + dx, y + dy
                if point in remaining:
                    remaining.remove(point)
                    group.add(point)
                    pending.append(point)
        groups.append(group)
    return sorted(groups, key=len, reverse=True)


def bounds(points):
    return (min(x for x, y in points), min(y for x, y in points),
            max(x for x, y in points) + 1, max(y for x, y in points) + 1)


def normalize(image):
    if image.size != (640, 640):
        raise ValueError('Expected the 5x5, 128px character atlas')
    output = Image.new('RGBA', image.size)
    report = []
    for index in range(25):
        x, y = index % 5 * 128, index // 5 * 128
        cell = image.crop((x, y, x + 128, y + 128))
        groups = components(cell)
        if not groups:
            raise ValueError(f'Empty character frame {index}')
        body = groups[0]
        left, top, right, bottom = bounds(body)
        kept = set(body)
        for group in groups[1:]:
            a, b, c, d = bounds(group)
            gap_x = max(left - c, a - right, 0)
            gap_y = max(top - d, b - bottom, 0)
            # Keep nearby equipment and detached feet; discard remote fragments
            # above a character (the original generated sheet contains these).
            nearby = gap_x <= 20 and gap_y <= 6
            feet = b >= bottom and gap_y <= 20 and a < right and c > left
            if len(group) >= 16 and (nearby or feet):
                kept.update(group)
        clean = Image.new('RGBA', cell.size)
        for point in kept:
            clean.putpixel(point, cell.getpixel(point))
        box = bounds(kept)
        sprite = clean.crop(box)
        offset = ((128 - sprite.width) // 2, (128 - sprite.height) // 2)
        if min(offset) < 8:
            raise ValueError(f'Frame {index} needs manual review: insufficient padding')
        output.alpha_composite(sprite, (x + offset[0], y + offset[1]))
        report.append({'frame': index, 'before': cell.getchannel('A').getbbox(),
                       'after': [*offset, offset[0] + sprite.width, offset[1] + sprite.height],
                       'removedPixels': sum(map(len, groups)) - len(kept)})
    return output, report


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=Path(__file__).resolve().parents[1]
                        / 'public/game-assets/survival-characters.png')
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--restore-source', type=Path,
                        help='Original generated sheet; recover the full eye and demon')
    args = parser.parse_args()
    result, report = normalize(Image.open(args.source).convert('RGBA'))
    if args.restore_source:
        result = restore_full_frames(result, Image.open(args.restore_source).convert('RGBA'))
    result.save(args.output)
    print(json.dumps(report, indent=2))
