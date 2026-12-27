"""Downsample frames from capture.mjs to the playbill's actual in-game stills."""
from pathlib import Path
from PIL import Image
import numpy as np

base=Path(__file__).resolve().parent.parent
captures=base/'.private'/'shoot'
media=base/'docs'/'media'
grain=np.random.default_rng(1936).normal(128,58,(144,144))
Image.fromarray(np.uint8(np.clip(grain,0,255))).save(media/'grain.png')
shots={
    'door':'0-1_0402',
    'masque':'2-1_0330',
    'slate':'7-1_0700',
    'archive':'8-3_0418',
    'stage':'stage-door-game',
    'cutting-room':'cut_0096'
}
for name,file in shots.items():
    image=Image.open(captures/(file+'.jpg'))
    if name in ('stage','cutting-room'):
        image.thumbnail((1800,1080),Image.Resampling.LANCZOS)
    else:
        image=image.resize((1600,800),Image.Resampling.LANCZOS)
    image.save(media/(name+'.webp'),quality=89,method=6)
