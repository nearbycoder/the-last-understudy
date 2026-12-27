"""Edit the local gameplay rushes and original recordings into the release film.

Use scripts/capture.mjs first. Run 'python scripts/trailer.py contact' for
a visual proof. The full render also needs the private original narration and
score under .private/originals. Neither those masters nor the rushes ship.
"""
import math
import random
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parent.parent
TMP = ROOT / ".private"
SRC = TMP / "shoot"
DOCS = ROOT / "docs"
MEDIA = DOCS / "media"
W, H, FPS, FRAMES, HZ = 1280, 720, 30, 1332, 48000
DURATION = FRAMES / FPS
INK = (15, 11, 18)
GOLD = (242, 194, 123)
PAPER = (255, 235, 195)
# Edit frame, source reel, in-point (simulation ticks), camera keyframes.
# Cameras use the game's painted coordinates. One captured frame per
# two simulation ticks, with actual browser captures in the editor insert.
CUTS = [
    (0, '1-0', -86, [(0,600,300,1066),(31,545,320,998),(68,361,407,669),(109,564,427,600)]),
    (110, '5-0', -86, [(0,544,239,618),(45,545,323,925),(90,516,326,1020)]),
    (201, '3-0', 136, [(0,455,347,789),(47,315,305,614),(86,414,295,676)]),
    (288, '10-2', 612, [(0,827,206,726),(50,581,169,584),(96,298,167,591)]),
    (385, '1-0', 196, [(0,868,429,631),(35,879,397,640),(64,830,319,720),
                       (95,580,297,705),(136,320,296,600)]),
    (522, 'cut', 0, [(0,640,360,1280),(60,640,360,1280),(87,580,405,1120),(115,580,405,1120)]),
    (638, '0-1', 0, [(0,311,429,618),(58,364,418,653),(107,512,382,819)]),
    (746, '8-3', 42, [(0,575,334,932),(45,600,300,1066),(92,612,305,1038)]),
    (839, '2-1', 54, [(0,466,422,610),(33,588,436,576),(84,882,412,652)]),
    (924, '4-1', 222, [(0,790,333,863),(47,834,240,720)]),
    (972, '5-2', 390, [(0,558,201,714),(38,812,180,652)]),
    (1011, '11-3', 394, [(0,748,235,775),(32,597,300,1064),(68,600,300,1066)]),
    (1080, 'card', 0, [])
]


def ramp(x):
    x = min(1, max(0, x))
    return x*x*(3-2*x)


def camera(keys, t):
    if t <= 0:
        return keys[0][1:]
    for (a,*p),(b,*q) in zip(keys,keys[1:]):
        if t <= b:
            u = (t-a)/(b-a)
            u = .58*u+.42*ramp(u)
            return [v*(1-u)+z*u for v,z in zip(p,q)]
    return keys[-1][1:]


def font_files():
    for family in ['bodoni', 'barlow']:
        font = TTFont(DOCS / "fonts" / (family+'.woff2'))
        font.flavor = None
        font.save(TMP/(family+'.ttf'))


@lru_cache(maxsize=16)
def face(name, size):
    return ImageFont.truetype(str(TMP/(name+'.ttf')), size)


def spaced(draw, xy, string, size, color, spacing=0, name="barlow", center=False):
    font = face(name,size)
    x,y = xy
    advance = [font.getlength(c)+spacing for c in string]
    if center:
        x -= (sum(advance)-spacing)/2
    for c,w in zip(string,advance):
        draw.text((round(x),y),c,anchor="ls",font=font,fill=color)
        x += w
    return x


def sparkle(d,x,y,r,color):
    d.polygon([(x,y-r),(x+.18*r,y-.2*r),(x+.78*r,y),(x+.18*r,y+.2*r),
               (x,y+r),(x-.18*r,y+.2*r),(x-.78*r,y),(x-.18*r,y-.2*r)],fill=color)


def layers():
    base=Image.open(DOCS/'media'/'cover.webp').convert('RGB').resize((W,H),Image.Resampling.LANCZOS)
    yy,xx=np.mgrid[0:H,0:W]
    fade=np.interp(xx,[0,318,501,737,1178,1280],[.93,.83,.7,.08,0,.09])
    shade=np.interp(yy,[0,140,520,720],[.32,0,0,.36])
    opacity=(1-(1-fade)*(1-shade))[:,:,None]
    plate=Image.fromarray(np.uint8(np.array(base)*(1-opacity)+np.array(INK)*opacity))
    type_layers=[]
    for i in range(4):
        layer=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(layer)
        if i==0:
            for y in [24,H-25]:
                d.line([(26,y),(W-27,y)],fill=(*GOLD,148))
            for x in [26,W-27]:
                d.line([(x,24),(x,H-25)],fill=(*GOLD,148))
                for y in [24,H-25]:
                    sparkle(d,x,y,6,GOLD)
            cx,cy=111,173
            d.polygon([(cx,cy-29),(cx+24,cy),(cx,cy+29),(cx-24,cy)],outline=GOLD,width=2)
            d.polygon([(cx-36,cy-10),(cx-8,cy-5),(cx,cy),(cx+8,cy-5),(cx+36,cy-10),
                       (cx+21,cy+9),(cx+10,cy+10),(cx,cy+18),(cx-10,cy+10),(cx-21,cy+9)],
                      fill=INK,outline=GOLD,width=2)
            for j in [-1,1]:
                d.polygon([(cx+7*j,cy+3),(cx+23*j,cy-1),(cx+15*j,cy+5),(cx+7*j,cy+7)],fill=GOLD)
            sparkle(d,cx,cy-9,7,GOLD)
            spaced(d,(174,181),'A TIME-LOOP HEIST',24,GOLD,4.5)
        elif i==1:
            bound=spaced(d,(72,283),'THE LAST',60,PAPER,3.1,'bodoni')
            d.line([(bound+14,264),(bound+112,264)],fill=GOLD,width=2)
            sparkle(d,bound+112,264,7,GOLD)
        elif i==2:
            spaced(d,(70,376),'UNDERSTUDY',86,PAPER,-2.6,'bodoni')
        else:
            spaced(d,(77,482),'PLAY FREE IN YOUR BROWSER',28,GOLD,3.3)
            spaced(d,(77,531),'nearbycoder.github.io/the-last-understudy/',28,PAPER,.55)
            spaced(d,(78,634),'A GAME BY NEARBYCODER',18,GOLD,3.2)
        type_layers.append(layer)
    # Keep the vignette light enough to see shoes, amber gates and the HUD.
    radius=((xx-W/2)/(W/2))**2+((yy-H/2)/(H/2))**2
    film=Image.fromarray(np.uint8(np.clip(radius-.55,0,2)*47))
    rng=random.Random(2194)
    atoms=[(rng.random()*W,rng.random()*H,rng.random(),rng.random()*6) for _ in range(108)]
    return plate,type_layers,film,atoms


def endcard(frame):
    t=(frame-1080)/FPS
    im=Image.blend(Image.new('RGB',(W,H),INK),plate,ramp((t+.12)/1.2))
    d=ImageDraw.Draw(im,'RGBA')
    for a,b,q,theta in atoms:
        x=a+16*math.sin(theta+t); y=(b-t*(6+q*12))%H
        alpha=int((75+65*math.sin(t*1.2+theta))*ramp(t/.6))
        r=.5+1.05*q
        if q>.965:
            sparkle(d,x,y,r*2.7,(*GOLD,alpha))
        else:
            d.ellipse((x-r,y-r,x+r,y+r),fill=(*PAPER,alpha))
    for layer,offset in zip(type_layers,[.05,.31,1.03,3.19]):
        fade=ramp((t-offset)/.67)
        if fade>0:
            mask=layer.getchannel(3)
            if fade<1:
                mask=mask.point([int(x*fade) for x in range(256)])
            im.paste(layer,(0,round(10*(1-fade))),mask)
    return Image.blend(im,Image.new('RGB',(W,H),INK),ramp((frame-1301)/29))


def picture(frame):
    origin,name,first,keys=next(item for item in reversed(CUTS) if frame>=item[0])
    if name=='card':
        return endcard(frame)
    t=frame-origin
    serial=t if name=='cut' else first+t*2+200
    with Image.open(SRC/(name+'_'+str(serial).zfill(4)+'.jpg')) as photo:
        cx,cy,width=camera(keys,t)
        sx,sy=(1,1) if name=='cut' else (photo.width/1200,photo.height/600)
        w,h=min(photo.width,width*sx),min(photo.height,width*(H/W)*sy)
        x=min(photo.width-w,max(0,cx*sx-w/2))
        y=min(photo.height-h,max(0,cy*sy-h/2))
        im=photo.resize((W,H),Image.Resampling.LANCZOS,box=(x,y,x+w,y+h))
    if name!='cut':
        im.paste(INK,(0,0,W,H),film)
    if frame<110:
        fade=ramp((t-9)/14)*ramp((89-t)/17)
        if fade:
            d=ImageDraw.Draw(im,'RGBA')
            # Suppress the moving lamp just behind the small opening credit.
            for y in range(128):
                d.line((0,y,W,y),fill=(*INK,int(fade*201*(1-y/128))))
            spaced(d,(640,62),'NEARBYCODER PRESENTS',24,(*PAPER,int(255*fade)),4.7,center=True)
        if t<8:
            im=Image.blend(Image.new('RGB',(W,H),INK),im,ramp((t+1)/8))
    if frame>=1065:
        im=Image.blend(im,Image.new('RGB',(W,H),INK),ramp((frame-1065)/15))
    return im


def preview():
    frames=[4,25,60,95,111,158,198,220,254,278,299,348,365,378,399,429,455,490,506,550,605,
            623,657,688,731,766,817,841,883,919,943,986,1032,1049,1073,1101,1128,1165,1205,1286]
    board=Image.new('RGB',(1600,2450),INK)
    d=ImageDraw.Draw(board)
    for i,n in enumerate(frames):
        x,y=i%4*400,i//4*245
        board.paste(picture(n).resize((400,225)),(x,y))
        d.text((x+8,y+226),f'{n}    {n/FPS:.2f} s',fill=PAPER)
    board.save(TMP/'inspection'/'storyboard.jpg',quality=94)
    picture(1220).save(TMP/'inspection'/'title-card.png')


def amp(db):
    return 10**(db/20)


def highpass(x,hz):
    return sosfilt(butter(2,hz,fs=HZ,btype='high',output='sos'),x,axis=0)


def dbfs(x):
    return 10*np.log10(1e-15+np.mean(x*x))


def mix():
    size=FRAMES*HZ//FPS
    t=np.arange(size)/HZ
    masters=TMP/'originals'
    raw,r=sf.read(masters/'sable.wav')
    score,sr=sf.read(masters/'velvet.wav')
    assert r==sr==HZ
    voice=np.zeros(size)
    voice[:len(raw)]=highpass(raw.mean(axis=1),84)
    # Control a very intimate read without raising the pauses between lines.
    voices=[(.35,3.5),(4,7.23),(7.82,13.04),(13.57,17.08),(17.72,21.35),
            (21.7,24.78),(25.38,27.73),(28.07,30.74),(31.04,34.63),(35.68,39.32)]
    strength=uniform_filter1d(voice*voice,round(HZ*.18))
    voice*=np.clip((.0045/np.maximum(strength,1e-9))**.19,.52,2.1)
    clean=np.zeros_like(voice)
    for a,b in voices:
        first,last=round(a*HZ),round(b*HZ)
        part=voice[first:last].copy()
        part*=amp(-19.8-dbfs(part))
        fade=np.linspace(0,1,int(HZ*.052))
        part[:len(fade)]*=fade
        part[-len(fade):]*=fade[::-1]
        clean[first:last]=part
    voice=clean
    score=highpass(score[:size],38)
    duck=uniform_filter1d((maximum_filter1d(abs(voice),int(.38*HZ))>.042).astype(float),int(.22*HZ))
    # Keep a pocket for consonants through the orchestral crescendo.
    mid=sosfilt(butter(1,[1050,4350],fs=HZ,btype='bandpass',output='sos'),score,axis=0)
    score-=.32*duck[:,None]*mid
    ride=np.interp(t,[0,3.2,6.5,9,15,18,22.9,25,30,35,38.5,39.6,42,43.5,44.4],
                     [9,9,6,4,4,1,0,-3,-3.5,-4,-4,-1,-1,-3,-24])
    score*=amp(ride-6.4*duck)[:,None]
    foley=np.zeros_like(score)

    def effect(name,at,gain=0,pitch=1,pan=0,duration=0):
        item,r=sf.read(DOCS/'audio'/(name+'.mp3'),always_2d=True)
        item=item.mean(axis=1)
        x=np.interp(np.arange(0,len(item)-1,pitch*r/HZ),np.arange(len(item)),item)
        if duration:
            x=x[:int(duration*HZ)]
        x*=amp(gain)
        n=min(len(x)//4,round(HZ*.037))
        x[-n:]*=np.linspace(1,0,n)
        at=round(at*HZ)
        foley[at:at+len(x)]+=x[:,None]*np.sqrt([1-pan,1+pan])

    def steps(at,n,spatial):
        for i in range(n):
            effect(('step-a','step-b','step-c')[i%3],at+i*.198,-12+(i%2)*1.45,1+(i%3)*.04,spatial)
    effect('silk',.015,-6,.91,-.25)
    for n in range(4):
        effect('tick',.13+n,-5 if n!=3 else -1,1 if n%2 else .88,(-1)**n*.24)
    steps(1.49,3,-.26)
    effect('bell',2.04,-9,1.18,-.22)
    steps(2.57,5,.11)
    effect('vault',3.64,-4,.94,.09)
    effect('plate',6.44,-6,1.22,-.28)
    steps(6.98,4,-.09)
    effect('vault',8.14,-8,1.75,-.24,1.21)
    effect('bell',8.81,-7,1.12,-.11)
    steps(9.75,7,.23)
    effect('silk',11.492,-4,1.55)
    effect('paper',11.95,-5,1.08,-.18)
    effect('paper',13.12,-7,1.12,.24)
    steps(13.42,8,.33)
    effect('tick',16.06,-4,.82,.04)
    effect('silk',16.245,-2,1.57,-.14)
    steps(16.88,3,-.21)
    effect('plate',18.10,-5,1.05,-.22)
    effect('snap',19.35,-1,1.16)
    effect('reel',19.61,-2,1.4,.06)
    effect('snap',21.07,0,1.05)
    effect('silk',21.17,-4,.98)
    effect('plate',21.98,0,1.02,-.21)
    steps(22.39,7,-.19)
    for i,(at,pan) in enumerate([(25.62,-.5),(26.27,.49),(26.6,-.08)]):
        effect('plate',at,-5,.96+i*.17,pan)
    effect('vault',26.59,-10,1.42)
    effect('silk',28.46,-5,.99)
    steps(28.87,8,.21)
    effect('lift',31.08,-3,1.42,.34)
    effect('paper',32.5,-4,1.34)
    effect('silk',32.87,-4,1.75)
    effect('vault',34.685,-3,1.13,.09)
    effect('bell',34.8,-3,.77,-.23)
    effect('tick',35.87,-4,.94)
    effect('tick',36.87,-5,.88)
    effect('snap',39.11,-3,.92)
    effect('bell',42.025,-4,1,.09)

    audio=score+voice[:,None]+foley
    # Symmetric peak envelope with look-ahead for transients. Leave headroom
    # for AAC reconstruction and test the decoded edit again.
    peaks=maximum_filter1d(np.max(abs(audio),axis=1),round(.056*HZ))
    ceiling=amp(-2.95)
    reduction=uniform_filter1d(np.minimum(1,ceiling/np.maximum(peaks,1e-9)),round(.033*HZ))
    audio*=reduction[:,None]
    audio[-round(.4*HZ):]*=np.linspace(1,0,round(.4*HZ))[:,None]
    print('Master peak',round(20*np.log10(abs(audio).max()),2),'dB, RMS',round(dbfs(audio),2))
    for a,b in voices:
        k=slice(round(a*HZ),round(b*HZ))
        print(a,b,'voice over score',round(dbfs(voice[k])-dbfs(score[k]),1),'dB')
    sf.write(TMP/'mix.wav',audio,HZ,subtype='PCM_24')


def render():
    opts=['ffmpeg','-y','-loglevel','warning','-nostats','-f','rawvideo','-pix_fmt','rgb24',
          '-s',f'{W}x{H}','-r',str(FPS),'-i','pipe:0','-i',str(TMP/'mix.wav'),
          '-map_metadata','-1','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
          '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-color_range','tv',
          '-c:v','libx264','-profile:v','high','-level:v','3.1','-crf','20','-maxrate','5400k',
          '-bufsize','11000k','-preset','slow','-threads','4','-g','60','-c:a','aac','-b:a','192k',
          '-movflags','+faststart','-metadata','title=The Last Understudy','-metadata','artist=nearbycoder',
          str(MEDIA/'trailer-720.mp4')]
    with subprocess.Popen(opts,stdin=subprocess.PIPE) as encoder:
        for n in range(FRAMES):
            if n%150==0:
                print(f'Picture {n} / {FRAMES}',flush=True)
            encoder.stdin.write(picture(n).tobytes())
    assert encoder.returncode==0


if __name__=='__main__':
    font_files()
    plate,type_layers,film,atoms=layers()
    if 'contact' in sys.argv:
        preview()
    else:
        mix()
        if 'audio' not in sys.argv:
            render()
