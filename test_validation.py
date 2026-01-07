#!/usr/bin/env python3
"""
BD-Rate計算の検証スクリプト
JavaScriptの実装とPythonのbjontegaardライブラリの結果を比較
"""

import bjontegaard as bd
import numpy as np

# テストデータ（JavaScript実装と同じデータ）
anchor_bitrate = np.array([500, 1000, 2000, 4000])
anchor_psnr = np.array([30.5, 33.2, 36.8, 40.1])

test_bitrate = np.array([450, 900, 1800, 3600])
test_psnr = np.array([30.5, 33.2, 36.8, 40.1])

print("=" * 60)
print("BD-Rate 計算の検証")
print("=" * 60)

print("\nAnchor Data:")
print(f"  Bitrate: {anchor_bitrate}")
print(f"  PSNR: {anchor_psnr}")

print("\nTest Data:")
print(f"  Bitrate: {test_bitrate}")
print(f"  PSNR: {test_psnr}")

# bjontegaardライブラリで計算
# bd_rate = bd.bd_rate(anchor_bitrate, anchor_psnr, test_bitrate, test_psnr)
# 注: bjontegaardライブラリは rate, metric の順番

print("\n" + "=" * 60)
print("Pythonライブラリ (bjontegaard) の結果:")
print("=" * 60)

try:
    # PCHIP補完を使用
    bd_rate_pchip = bd.bd_rate(anchor_bitrate, anchor_psnr, test_bitrate, test_psnr, method='pchip')
    print(f"\nPCHIP method: {bd_rate_pchip:.4f}%")
except Exception as e:
    print(f"PCHIP method error: {e}")

try:
    # Akima補完を使用
    bd_rate_akima = bd.bd_rate(anchor_bitrate, anchor_psnr, test_bitrate, test_psnr, method='akima')
    print(f"Akima method: {bd_rate_akima:.4f}%")
except Exception as e:
    print(f"Akima method error: {e}")

try:
    # Cubic補完を使用
    bd_rate_cubic = bd.bd_rate(anchor_bitrate, anchor_psnr, test_bitrate, test_psnr, method='cubic')
    print(f"Cubic method: {bd_rate_cubic:.4f}%")
except Exception as e:
    print(f"Cubic method error: {e}")

print("\n" + "=" * 60)
print("検証のポイント:")
print("=" * 60)
print("1. JavaScriptの実装でこれらのテストデータを入力してください")
print("2. 各補完方法（PCHIP, Akima, Cubic）で計算を実行")
print("3. 上記のPythonの結果と比較してください")
print("\n期待される結果: 約 -10% 前後（Test は Anchor より10%ビットレート削減）")
