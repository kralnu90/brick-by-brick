#!/usr/bin/env python3
"""Builds fonts/brick-pixel.woff2 from the glyph table in js/font.js.
Needs: pip install fonttools skia-pathops brotli"""
import re, pathlib
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
import pathops
root = pathlib.Path(__file__).resolve().parent.parent
src = (root/'js/font.js').read_text()
src = src[src.index('GLYPHS = {'):src.index('};')]
table = {k.replace('\\"','"'): v for k, v in re.findall(r'"((?:\\.|[^"\\])+)":"([0-9a-v]+)"', src)}
U = 100
order, cmap, glyphs, adv = ['.notdef', 'space'], {32: 'space', 160: 'space'}, {}, {'.notdef': (600, 0), 'space': (400, 0)}
for n in order: glyphs[n] = TTGlyphPen(None).glyph()
for ch, rows in table.items():
    name = 'u%04X' % ord(ch); rows = [int(c, 32) for c in rows]
    cols = [x for x in range(5) if any(r >> (4-x) & 1 for r in rows)]; l = min(cols)
    path = pathops.Path(); pen = path.getPen()
    for y, r in enumerate(rows):
        for x in cols:
            if r >> (4-x) & 1:
                x0, y0 = (x-l)*U, (6-y)*U
                pen.moveTo((x0, y0)); pen.lineTo((x0, y0+U)); pen.lineTo((x0+U, y0+U)); pen.lineTo((x0+U, y0)); pen.closePath()
    path.simplify(fix_winding=True); gp = TTGlyphPen(None); path.draw(gp)
    glyphs[name] = gp.glyph(); order.append(name); cmap[ord(ch)] = name; adv[name] = ((max(cols)-l+2)*U, 0)
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (a, getattr(glyphs[n], 'xMin', 0) or 0) for n, (a, _) in adv.items()})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({'familyName': 'Brick Pixel', 'styleName': 'Regular', 'copyright': 'Kralnu Games'})
fb.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200, sCapHeight=700, sxHeight=500)
fb.setupPost(); fb.font.flavor = 'woff2'; fb.save(root/'fonts/brick-pixel.woff2'); print(len(table), 'glyphs')
