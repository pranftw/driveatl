"""Refresh the bundled contour data after changing a roadside SVG or Geist.

From the repository root with npm dependencies present:
  python3 -m pip install 'fonttools[woff]' skia-pathops
  python3 scripts/sign-outlines.py

Only needed when editing artwork. The browser receives no font parser, SVG
loader or bitmap sign textures. Live board wording uses the same glyph set.
"""
import json
import math
import re
import subprocess
from pathlib import Path
from xml.etree import ElementTree
import pathops
from fontTools.misc.transform import Transform
from fontTools.pens.basePen import BasePen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.varLib.instancer import instantiateVariableFont

SIGN_IDS = """speed25 stop allWay yield noTurnRed keepRight school pedestrian
    railroad crossbuck roadWork roundabout laneEnds slower curveRight""".split()
FONT = 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'
CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/ '


def rgb(css):
    digits = css[1:]
    return int(''.join(c*2 for c in digits) if len(digits)==3 else digits, 16)


class Outline(BasePen):
    """Geist uses quadratic curves. Keep the original control points."""
    def __init__(self, glyphset):
        super().__init__(glyphset)
        self.rings = []

    def _moveTo(self, pt):
        self.rings.append([])
        self._lineTo(pt)

    def _lineTo(self, pt):
        self.rings[-1].extend(map(round, pt))

    def _qCurveToOne(self, cp, end):
        self.rings[-1].append(-1000)
        self._lineTo(cp)
        self._lineTo(end)


def lettering():
    font = instantiateVariableFont(TTFont(FONT), {'wght': 725}, inplace=True)
    names = [font.getBestCmap()[ord(char)] for char in CHARS]
    removeOverlaps(font, names)
    glyphs = font.getGlyphSet()
    for char, name in zip(CHARS, names):
        pen = Outline(glyphs)
        glyphs[name].draw(pen)
        yield char, [round(glyphs[name].width), *pen.rings]


class Flatten(BasePen):
    """Resolve curves before color clipping to keep the shared edges identical."""
    def __init__(self):
        super().__init__(None)
        self.path = pathops.Path()

    def _moveTo(self, pt):
        self.path.moveTo(*pt)

    def _lineTo(self, pt):
        self.path.lineTo(*pt)

    def _closePath(self):
        self.path.close()

    def _qCurveToOne(self, cp, end):
        a, b, c = (complex(*p) for p in (self._getCurrentPoint(), cp, end))
        count = max(1, math.ceil(math.sqrt(abs(a - 2*b + c) / .25)))
        for n in range(1, count+1):
            t = n/count
            v = (1-t)**2 * a + 2*t*(1-t)*b + t*t*c
            self._lineTo((v.real, v.imag))

    def _curveToOne(self, cp1, cp2, end):
        a, b, c, d = (complex(*p) for p in (self._getCurrentPoint(), cp1, cp2, end))
        for n in range(1, 21):
            t = n/20
            v = (1-t)**3*a + 3*t*(1-t)**2*b + 3*t*t*(1-t)*c + t**3*d
            self._lineTo((v.real, v.imag))


def shape(tag, attrs):
    if tag == 'path':
        data = attrs['d']
    elif tag == 'circle':
        cx, cy, r = (float(attrs[k]) for k in ('cx', 'cy', 'r'))
        data = f'M{cx-r} {cy}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z'
    else:
        assert tag == 'rect'
        x, y, w, h, r = (float(attrs[k]) for k in ('x', 'y', 'width', 'height', 'rx'))
        data = (f'M{x+r} {y}H{x+w-r} Q{x+w} {y} {x+w} {y+r}V{y+h-r} Q{x+w} {y+h} {x+w-r} {y+h}'
                f'H{x+r} Q{x} {y+h} {x} {y+h-r}V{y+r} Q{x} {y} {x+r} {y}Z')
    path = pathops.Path()
    parse_path(data, path.getPen())
    return path


def paint(xml):
    # Keep each color as a disjoint set, so lettering and fields can share edges.
    colors, labels = {}, []
    def draw(node, matrix, angle):
        tag, attrs = node.tag.split('}')[-1], node.attrib
        if tag in ('svg', 'g'):
            for op, values in re.findall(r'(\w+)\(([^)]+)\)', attrs.get('transform', '')):
                args = list(map(float, values.split()))
                if op == 'rotate':
                    a, x, y = args
                    angle += a
                    matrix = matrix.translate(x, y).rotate(math.radians(a)).translate(-x, -y)
                else:
                    assert op in ('translate', 'scale')
                    matrix = getattr(matrix, op)(*args)
            for child in node:
                draw(child, matrix, angle)
        elif tag == 'text':
            x, y, size, width = (float(attrs[k]) for k in ('x','y','font-size','textLength'))
            color = rgb(attrs['fill'])
            center = matrix.transformPoint((x, y-size*.35))
            labels.append((center, node.text, *matrix.transformPoint((x,y)), size, width, color, angle))
        else:
            for mode in ('fill', 'stroke'):
                if attrs[mode] == 'none':
                    continue
                c = rgb(attrs[mode])
                p = shape(tag, attrs)
                if mode == 'stroke':
                    p.stroke(float(attrs['stroke-width']), pathops.LineCap.BUTT_CAP, pathops.LineJoin.MITER_JOIN, 4)
                p.convertConicsToQuads(.025)
                flat = Flatten()
                p.transform(*matrix).draw(flat)
                path = flat.path
                path.simplify()
                for old in colors:
                    if old != c:
                        colors[old] = pathops.op(colors[old], path, pathops.PathOp.DIFFERENCE)
                colors[c] = pathops.op(colors[c], path, pathops.PathOp.UNION) if c in colors else path
    draw(ElementTree.fromstring(xml), Transform(), 0)
    return colors, labels


def encode(xml):
    colors, labels = paint(xml)
    rings, faces, text = [], [], []

    def ring(path):
        # Reuse each contour for both sides of an edge.
        points = []
        for pt in path.points:
            pair = tuple(round(a*100) for a in pt)
            if not points or points[-1] != pair:
                points.append(pair)
        if points[0] == points[-1]:
            points.pop()
        if path.clockwise:
            points.reverse()
        n = points.index(min(points))
        flat = [v for pair in points[n:] + points[:n] for v in pair]
        if flat not in rings:
            rings.append(flat)
        return rings.index(flat)

    reverse = pathops.Path()
    for color, path in colors.items():
        reverse = pathops.op(reverse, path, pathops.PathOp.UNION)
        outer = sorted((p for p in path.contours if not p.clockwise), key=lambda p: p.area)
        holes = [[] for _ in outer]
        for p in path.contours:
            if p.clockwise:
                i = next(i for i, q in enumerate(outer) if q.contains(p.points[0]))
                holes[i].append(p)
        for p, inner in zip(outer, holes):
            for pt, name, x, y, size, width, ink, angle in labels:
                if p.contains(pt) and not any(h.contains(pt) for h in inner):
                    text.append([len(faces), name, round(x,3), round(y,3), size, width, ink, angle])
            faces.append([color, ring(p), *map(ring, inner)])
    assert len(text) == len(labels)
    back, = reverse.contours
    return [rings, faces, text, ring(back)]


def compact(data):
    return json.dumps(data, separators=(',',':'))


if __name__ == '__main__':
    src = """import {signSVG} from './src/signs.js'
    console.log(JSON.stringify(process.argv.slice(1).map(id=>signSVG(id))))"""
    svg = subprocess.check_output(['node','--input-type=module','-e',src,*SIGN_IDS])
    with Path('src/signData.js').open('w') as data:
        print('// Generated by scripts/sign-outlines.py from the game’s own sign drawings.', file=data)
        print('// Geist © 2024 The Geist Project Authors, SIL OFL 1.1, see Notices.', file=data)
        print('export const glyphs={', file=data)
        for ch, glyph in lettering():
            print(f'  {compact(ch)}:{compact(glyph)},', file=data)
        print('}\nexport const plates={', file=data)
        for name, art in zip(SIGN_IDS, json.loads(svg)):
            print(f'  {name}:{compact(encode(art))},', file=data)
        print('}', file=data)
