# python comp.py <final_dir> <out_dir>  -> r0001..r0096.webp (1600x900) + stills
import sys, os, numpy as np
from PIL import Image
D, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True)
N, OW, OH = 96, 1600, 900
ld = lambda n: np.asarray(Image.open(os.path.join(D, n)).convert('RGB'), np.float32) / 255
img = {s: ld(s + '.png') for s in ('old', 'mid', 'new')}
dep = {s: np.load(os.path.join(D, 'depth_%s.npy' % s)) for s in ('old', 'mid', 'new')}
H, W = img['new'].shape[:2]
for s in dep: dep[s] = np.clip(np.nan_to_num(dep[s], nan=12, posinf=12), 0, 12)
# smooth organic noise (upsampled random grids, 3 octaves)
rng = np.random.default_rng(7)
def octave(gw, gh, amp):
    g = (rng.random((gh, gw)) * 255).astype(np.uint8)
    return (np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC), np.float32) / 255 - .5) * amp
noise = octave(12, 7, .9) + octave(40, 23, .35) + octave(140, 80, .12)
def wave(a, b, t):
    """t 0..1 : edge travels from the window (far) to the camera (near)."""
    d = np.minimum(dep[a], dep[b]) + noise
    e = 8.2 - t * 8.6                       # far -> near
    w = .22
    m = np.clip((d - (e - w)) / (2 * w), 0, 1); m = m * m * (3 - 2 * m)
    glow = np.exp(-((d - e) / .16) ** 2) * (1 - abs(2 * t - 1) ** 6)
    out = img[a] * (1 - m[..., None]) + img[b] * m[..., None]
    out = out + glow[..., None] * np.array([.30, .22, .13], np.float32)
    return np.clip(out, 0, 1)
ease = lambda x: x * x * (3 - 2 * x)
def frame(p):
    if p < .06: return img['old']
    if p < .46: return wave('old', 'mid', ease((p - .06) / .40))
    if p < .54: return img['mid']
    if p < .94: return wave('mid', 'new', ease((p - .54) / .40))
    return img['new']
for i in range(N):
    p = i / (N - 1); f = frame(p)
    z = 1.0 + .07 * ease(p)                 # slow push-in
    cw, ch = W / z, H / z; cx, cy = W / 2 + 30 * ease(p), H / 2 + 12 * ease(p)
    im = Image.fromarray((f * 255 + .5).astype(np.uint8)).crop((int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))).resize((OW, OH), Image.LANCZOS)
    im.save(os.path.join(O, 'r%04d.webp' % (i + 1)), quality=80, method=6)
    if i % 12 == 0: print('frame', i + 1, flush=True)
for s in ('old', 'new', 'mid'):
    Image.fromarray((img[s] * 255 + .5).astype(np.uint8)).resize((OW, OH), Image.LANCZOS).save(os.path.join(O, 'still-%s.webp' % s), quality=84, method=6)
print('ok')
