# .cache/out/*.png -> web sizes. python3 tools/images.py
from PIL import Image
import glob,os
for f in glob.glob('.cache/out/*.png'):
    k=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGB')
    if k.startswith('hero'): im.save(f'assets/{k}.webp',quality=74,method=6); continue
    im.save(f'assets/work/{k}-{im.width}.webp',quality=76,method=6); w=800 if k.startswith('cmp') else 760
    im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(f'assets/work/{k}-{w}.webp',quality=74,method=6)
print(sum(os.path.getsize(f) for f in glob.glob('assets/work/*'))//1024,'KB work;',[(f,os.path.getsize(f)//1024) for f in glob.glob('assets/hero*')])
