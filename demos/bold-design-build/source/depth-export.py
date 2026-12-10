# blender -b --python exr2npy.py -- <final_dir>   : depth EXR -> .npy (float32, metres)
import bpy, sys, numpy as np, os
d = sys.argv[sys.argv.index('--') + 1]
for st in ('old', 'mid', 'new'):
    im = bpy.data.images.load(os.path.join(d, 'depth_%s.exr' % st)); im.colorspace_settings.name = 'Non-Color'
    w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a)
    a = a.reshape(h, w, 4)[::-1, :, 0]      # top row first
    np.save(os.path.join(d, 'depth_%s.npy' % st), a); print(st, w, h, float(a.min()), float(a.max()))
