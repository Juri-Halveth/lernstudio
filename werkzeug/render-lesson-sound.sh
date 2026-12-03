#!/usr/bin/env bash
# Render the original two campus foley samples with Git Bash or Bash and Python 3.
set -eu
cd -- "$(dirname -- "$0")/.."
if python3 -c 'import sys; sys.exit(sys.version_info.major != 3)' 2>/dev/null; then python=(python3)
elif python -c 'import sys; sys.exit(sys.version_info.major != 3)' 2>/dev/null; then python=(python)
else python=(py -3); fi
"${python[@]}" - <<'PY'
from array import array
from math import cos, exp, pi, sin, sqrt
from pathlib import Path
import random
import sys
import wave

rate = 32000
out = Path("gratis-lernen")

def save(name, channels):
    pcm = array("h", (round(32767 * v) for frame in zip(*channels) for v in frame))
    if sys.byteorder == "big":
        pcm.byteswap()
    with wave.open(str(out / name), "wb") as stream:
        stream.setparams((len(channels), 2, rate, 0, "NONE", "not compressed"))
        stream.writeframes(pcm.tobytes())

# Two damped mechanical contacts, followed by the short resonance of the housing.
def key():
    rng = random.Random(1473)
    result = []
    previous = 0.0
    for i in range(round(rate * .075)):
        t = i / rate
        noise = rng.uniform(-1, 1)
        contact = (noise - previous) * .27 * exp(-t / .0018)
        previous = noise
        body = .26 * sin(2*pi*760*t) * exp(-t/.007) + .16 * sin(2*pi*327*t) * exp(-t/.011)
        contact *= min(1, t/.0005)
        release = max(0, t-.014)
        body += .11 * sin(2*pi*1080*release) * exp(-release/.003)
        result.append((body + contact) * min(1, (.075-t)/.003))
    return result

# A stereo noise field with slow pressure changes. Print across an overlap
# before the loop boundary so the join preserves the texture and sample slope.
def air(seed, phase):
    rng = random.Random(seed)
    n = rate * 4
    overlap = rate // 2
    low = high = 0.0
    samples = []
    for i in range(n + overlap):
        angle = 2*pi*i/n + phase
        gust = .74 + .15*cos(angle) + .09*sin(2*angle)
        noise = rng.uniform(-1, 1)
        low += (.055 + .016*sin(angle)) * (noise-low)
        high += .0028 * (low-high)
        samples.append((low-high) * gust * .88)
    for i in range(overlap):
        mix = (1 - cos(pi * i / (overlap-1))) / 2
        samples[i] = samples[n+i] * sqrt(1-mix) + samples[i] * sqrt(mix)
    return samples[:n]

save("lesson-keys.wav", [key()])
save("lesson-wind.wav", [air(7321, 0.0), air(9137, .23)])
PY
