"""Optional production recipe for the original recordings. Not part of the build.

Pass the directory containing the private, full-length Sound WAVs. The small
mastered clips in docs/audio ship ready to use under the media licence.
"""
import sys
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, sosfilt

SOURCE = Path(sys.argv[1])
DEST = Path(__file__).resolve().parent.parent / "docs"
HZ = 48000
(DEST / "audio").mkdir(exist_ok=True)


def read(key):
    audio, rate = sf.read(SOURCE / (key + ".wav"), always_2d=True)
    assert rate == HZ
    return audio


def export(clip, name, stereo=False, level=-24, peak=-4, comp=0, overlap=0):
    x = clip.copy()
    if not stereo:
        x = x.mean(axis=1, keepdims=True)
    channels = x.shape[1]
    x = sosfilt(butter(2, 52 if stereo else 82, fs=HZ, btype="high", output="sos"), x, axis=0)
    if comp:
        # The second half of the lookout's read falls to a real whisper.
        # Use short-range gain control before per-cue loudness matching.
        power = uniform_filter1d(np.mean(x*x, axis=1), int(HZ*.13))
        gain = np.maximum(.00000001, power / np.max(power))
        x *= np.minimum(3.2, gain**(-comp/2))[:, None]
    if overlap:
        n = int(HZ * overlap)
        u = np.linspace(0, np.pi/2, n)[:, None]
        x[-n:] = x[-n:] * np.cos(u) + x[:n] * np.sin(u)
        x = x[n:]
    else:
        fade = min(440, len(x)//4)
        x[:fade] *= np.linspace(0,1,fade)[:, None]
        x[-fade:] *= np.linspace(1,0,fade)[:, None]
    rms = np.sqrt(np.mean(x*x))
    assert rms > 1e-6
    x *= min(10**(level/20)/rms, 10**(peak/20)/abs(x).max())
    file = DEST / "audio" / (name + ".mp3")
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","f32le","-ac",str(channels),
                    "-ar",str(HZ),"-i","pipe:0","-map_metadata","-1","-c:a","libmp3lame",
                    "-b:a","160k" if stereo else "96k","-ar",str(HZ if stereo else 32000),
                    str(file)], input=x.astype("<f4").tobytes(), check=True)
    print(name, round(len(x)/HZ, 2), "s", round(20*np.log10(np.sqrt(np.mean(x*x))),1), "dB RMS")


for key, overlap in [("gilt", .42), ("midnight", .57), ("curtaincall", 0)]:
    export(read(key),key,True,-21,-3,.14,overlap)

lines = [(.19,2.92),(3.11,6.02),(6.4,9.06),(9.47,12.37),(12.9,14.89),(15.23,17.78),
         (18.05,20.46),(20.7,22.76),(23.26,25.75),(26.04,28.26),(28.9,31.95),(32.39,35.72)]
voice = read("rooker")
for i, (a, b) in enumerate(lines):
    export(voice[int(a*HZ):int(b*HZ)],"cue-" + str(i+1).zfill(2),False,-20,-2.6,.42)
(DEST/"media"/"shadow.mp3").write_bytes((DEST/"audio"/"cue-02.mp3").read_bytes())

sounds = {
    "soles":[("step-a",.871,1.29),("step-b",1.61,2.02),("step-c",2.25,2.72)],
    "timepiece":[("tick",.087,.52),("reel",8.97,11.18),("snap",10.51,11.66)],
    "foley":[("plate",3.92,4.89),("bell",6.32,8.41),("silk",9.135,10.48),
             ("paper",12.28,13.57),("vault",14.06,16.96),("lift",17.14,19.45),
             ("alarm",21.04,22.64),("door",23.24,25.78)]
}
for key, parts in sounds.items():
    f = read(key)
    for name, a, b in parts:
        export(f[int(a*HZ):int(b*HZ)],name,False,-24,-4,.16)
