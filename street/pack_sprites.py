# Packs street/out/frames/*.png (from render_neo.py) into one-row WebP sprite sheets in public/img/.
# Run: python street/pack_sprites.py
from PIL import Image; import glob, os
D = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(D, 'out', 'frames'); dst = os.path.join(D, '..', 'public', 'img')
for name in os.environ.get('ONLY', 'front back side idle swim cling leap').split():
    frames = [Image.open(f) for f in sorted(glob.glob(os.path.join(src, f'{name}_*.png')), key=lambda f: int(f.rsplit('_', 1)[1][:-4]))]
    w, h = frames[0].size
    sheet = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames): sheet.paste(f, (i * w, 0))
    out = os.path.join(dst, f'neo-{name}.webp'); sheet.save(out, quality=int(os.environ.get('Q', 72)), method=6)
    print(f'{name}: {len(frames)} frames of {w}x{h}, {os.path.getsize(out) // 1024} KB')
