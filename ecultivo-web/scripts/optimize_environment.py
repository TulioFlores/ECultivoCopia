"""Downsample studio lighting in linear HDR space; retain the original asset."""
from pathlib import Path
import cv2
import numpy as np

folder = Path(__file__).resolve().parents[1] / "public" / "3Dmodels"
source = folder / "studio_small_03_2k.hdr"
destination = folder / "studio_small_03_1k.hdr"
original = cv2.imread(str(source), cv2.IMREAD_UNCHANGED)
if original is None or original.dtype != np.float32:
    raise RuntimeError("Expected a floating-point HDR environment")
height, width = original.shape[:2]
resized = cv2.resize(original, (1024, round(height * 1024 / width)), interpolation=cv2.INTER_AREA)
if not cv2.imwrite(str(destination), resized):
    raise RuntimeError("HDR export failed")
decoded = cv2.imread(str(destination), cv2.IMREAD_UNCHANGED)
assert decoded.shape == resized.shape and np.isfinite(decoded).all()
assert decoded.max() > 1, "HDR dynamic range was lost"
print(f"Original: {width}x{height}, {source.stat().st_size:,} bytes")
print(f"Optimized: {decoded.shape[1]}x{decoded.shape[0]}, {destination.stat().st_size:,} bytes")
print(f"Mean radiance: {original.mean():.6f} -> {decoded.mean():.6f}")
print(f"Peak radiance: {original.max():.3f} -> {decoded.max():.3f}")
