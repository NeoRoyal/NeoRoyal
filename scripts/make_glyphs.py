"""Yazı tiplerinden harf çizimlerini scripts/glyphs.json'a çıkarır (bir kez çalışır; build.mjs bunu kullanır).

    pip install fonttools && python scripts/make_glyphs.py

Yazı tipleri SIL Open Font License ile: Instrument Serif, IBM Plex Mono (scripts/fonts/*OFL.txt).
Harfler çizgiye çevrildiği için görseller her işletim sisteminde aynı görünür.
"""
import json
import os

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = {
    'serif': 'IS-InstrumentSerif-Regular.ttf',
    'serifItalic': 'IS-InstrumentSerif-Italic.ttf',
    'mono': 'PM-IBMPlexMono-Regular.ttf',
    'monoMedium': 'PM-IBMPlexMono-Medium.ttf',
}
CHARS = ''.join(chr(c) for c in range(32, 127)) + 'ÇçĞğİıÖöŞşÜüƏəÄä·—–→←↗°’‘“”…×'


def kerning(font, cmap):
    """GPOS çift kerning'i (yalnızca format 1, tek tek çiftler) — büyük yazıda harf aralıkları düzgün dursun."""
    out = {}
    if 'GPOS' not in font:
        return out
    inv = {}
    for ch in CHARS:
        g = cmap.get(ord(ch))
        if g:
            inv.setdefault(g, []).append(ch)
    for lookup in font['GPOS'].table.LookupList.Lookup:
        for st in lookup.SubTable:
            if lookup.LookupType == 9:
                st = st.ExtSubTable
            if getattr(st, 'LookupType', lookup.LookupType) != 2:
                continue
            if st.Format == 1:
                firsts = st.Coverage.glyphs
                for i, ps in enumerate(st.PairSet):
                    for pvr in ps.PairValueRecord:
                        v = getattr(pvr.Value1, 'XAdvance', 0) if pvr.Value1 else 0
                        if v:
                            for a in inv.get(firsts[i], []):
                                for b in inv.get(pvr.SecondGlyph, []):
                                    out.setdefault(a + b, v)
            elif st.Format == 2:
                cls1 = st.ClassDef1.classDefs
                cls2 = st.ClassDef2.classDefs
                for g1 in st.Coverage.glyphs:
                    for g2, c2 in list(cls2.items()) + []:
                        rec = st.Class1Record[cls1.get(g1, 0)].Class2Record[c2]
                        v = getattr(rec.Value1, 'XAdvance', 0) if rec.Value1 else 0
                        if v:
                            for a in inv.get(g1, []):
                                for b in inv.get(g2, []):
                                    out.setdefault(a + b, v)
    return out


def main():
    data = {}
    for key, fn in FONTS.items():
        font = TTFont(os.path.join(HERE, 'fonts', fn))
        cmap = font.getBestCmap()
        gs = font.getGlyphSet()
        glyphs = {}
        for ch in CHARS:
            name = cmap.get(ord(ch))
            if not name:
                continue
            pen = SVGPathPen(gs, lambda v: str(round(v)))
            gs[name].draw(pen)
            glyphs[ch] = {'d': pen.getCommands(), 'w': gs[name].width}
        data[key] = {'upm': font['head'].unitsPerEm, 'asc': font['hhea'].ascent, 'desc': font['hhea'].descent,
                     'cap': getattr(font['OS/2'], 'sCapHeight', 0), 'glyphs': glyphs, 'kern': kerning(font, cmap)}
        print(f'{key}: {len(glyphs)} harf, {len(data[key]["kern"])} kerning çifti')
    with open(os.path.join(HERE, 'glyphs.json'), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print('glyphs.json', os.path.getsize(os.path.join(HERE, 'glyphs.json')) // 1024, 'KB')


if __name__ == '__main__':
    main()
