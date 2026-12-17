#!/usr/bin/env python3
"""Shrink the iOS launch screens after `npm run icons` (needs Pillow).
They are flat colors and text, so a 64-color palette looks the same and
cuts them from about 2.5 MB to about 0.3 MB."""
import glob, os
from PIL import Image
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "icons")
for f in glob.glob(os.path.join(root, "splash-*.png")):
    Image.open(f).convert("RGB").quantize(colors=64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f, optimize=True)
print("shrunk", len(glob.glob(os.path.join(root, "splash-*.png"))), "launch screens")
