#!/usr/bin/env python3
"""
簡易BD-Rate計算スクリプト（scipyなしで検証）
JavaScriptと同じロジックを実装して比較
"""

import numpy as np

def pchip_interpolate(x, y, x_eval):
    """PCHIPの簡易実装"""
    n = len(x) - 1
    h = np.diff(x)
    delta = np.diff(y) / h
    
    # 導関数の推定
    m = np.zeros(n + 1)
    m[0] = delta[0]
    m[n] = delta[n - 1]
    
    for i in range(1, n):
        if delta[i - 1] * delta[i] <= 0:
            m[i] = 0
        else:
            w1 = 2 * h[i] + h[i - 1]
            w2 = h[i] + 2 * h[i - 1]
            m[i] = (w1 + w2) / (w1 / delta[i - 1] + w2 / delta[i])
    
    # 補完
    result = []
    for xval in x_eval:
        if xval < x[0]:
            result.append(y[0])
            continue
        if xval > x[n]:
            result.append(y[n])
            continue
        
        i = 0
        while i < n and xval > x[i + 1]:
            i += 1
        
        t = (xval - x[i]) / h[i]
        t2 = t * t
        t3 = t2 * t
        
        h00 = 2 * t3 - 3 * t2 + 1
        h10 = t3 - 2 * t2 + t
        h01 = -2 * t3 + 3 * t2
        h11 = t3 - t2
        
        val = h00 * y[i] + h10 * h[i] * m[i] + h01 * y[i + 1] + h11 * h[i] * m[i + 1]
        result.append(val)
    
    return np.array(result)

def trapezoidal_integration(func_values, x_values):
    """台形公式による数値積分"""
    h = np.diff(x_values)
    return np.sum((func_values[:-1] + func_values[1:]) * h / 2)

def calculate_bd_rate(anchor_bitrate, anchor_psnr, test_bitrate, test_psnr):
    """BD-Rate計算"""
    # 座標変換: X = PSNR, Y = Log10(Bitrate)
    anchor_x = np.array(anchor_psnr)
    anchor_y = np.log10(np.array(anchor_bitrate))
    test_x = np.array(test_psnr)
    test_y = np.log10(np.array(test_bitrate))
    
    # PSNRでソート
    anchor_idx = np.argsort(anchor_x)
    test_idx = np.argsort(test_x)
    
    anchor_x_sorted = anchor_x[anchor_idx]
    anchor_y_sorted = anchor_y[anchor_idx]
    test_x_sorted = test_x[test_idx]
    test_y_sorted = test_y[test_idx]
    
    # 重複範囲を特定
    min_overlap = max(anchor_x_sorted[0], test_x_sorted[0])
    max_overlap = min(anchor_x_sorted[-1], test_x_sorted[-1])
    
    if min_overlap >= max_overlap:
        raise ValueError("No overlap in PSNR ranges")
    
    # 積分用の点を生成
    n_points = 100
    psnr_eval = np.linspace(min_overlap, max_overlap, n_points)
    
    # 補完して積分
    anchor_log_rate = pchip_interpolate(anchor_x_sorted, anchor_y_sorted, psnr_eval)
    test_log_rate = pchip_interpolate(test_x_sorted, test_y_sorted, psnr_eval)
    
    int_anchor = trapezoidal_integration(anchor_log_rate, psnr_eval)
    int_test = trapezoidal_integration(test_log_rate, psnr_eval)
    
    # BD-Rate計算
    avg_log_rate_diff = (int_test - int_anchor) / (max_overlap - min_overlap)
    bd_rate = (10 ** avg_log_rate_diff - 1) * 100
    
    return bd_rate, min_overlap, max_overlap

# テストデータ
print("=" * 70)
print("BD-Rate 計算の検証（Python実装 - JavaScript実装と同じロジック）")
print("=" * 70)

# テストケース1: 10%削減
anchor_bitrate = [500, 1000, 2000, 4000]
anchor_psnr = [30.5, 33.2, 36.8, 40.1]
test_bitrate = [450, 900, 1800, 3600]  # 10%削減
test_psnr = [30.5, 33.2, 36.8, 40.1]

print("\nテストケース1: Test は Anchor より 10% ビットレート削減")
print(f"Anchor Bitrate: {anchor_bitrate}")
print(f"Anchor PSNR: {anchor_psnr}")
print(f"Test Bitrate: {test_bitrate}")
print(f"Test PSNR: {test_psnr}")

bd_rate, min_psnr, max_psnr = calculate_bd_rate(anchor_bitrate, anchor_psnr, test_bitrate, test_psnr)
print(f"\n結果: BD-Rate = {bd_rate:.4f}%")
print(f"重複PSNR範囲: {min_psnr:.2f} ~ {max_psnr:.2f} dB")
print(f"期待値: 約 -10% （負の値はビットレート削減を意味します）")

# テストケース2: より実際的なデータ
print("\n" + "=" * 70)
print("テストケース2: より実際的なRDカーブ")
anchor_bitrate2 = [1000, 2000, 4000, 8000]
anchor_psnr2 = [32.5, 35.8, 38.9, 42.1]
test_bitrate2 = [900, 1850, 3700, 7500]
test_psnr2 = [32.5, 35.8, 38.9, 42.1]

print(f"\nAnchor Bitrate: {anchor_bitrate2}")
print(f"Anchor PSNR: {anchor_psnr2}")
print(f"Test Bitrate: {test_bitrate2}")
print(f"Test PSNR: {test_psnr2}")

bd_rate2, min_psnr2, max_psnr2 = calculate_bd_rate(anchor_bitrate2, anchor_psnr2, test_bitrate2, test_psnr2)
print(f"\n結果: BD-Rate = {bd_rate2:.4f}%")
print(f"重複PSNR範囲: {min_psnr2:.2f} ~ {max_psnr2:.2f} dB")

# テストケース3: 品質改善（同じビットレートでPSNR向上）
print("\n" + "=" * 70)
print("テストケース3: Test は同じビットレートで品質が向上")
anchor_bitrate3 = [800, 1600, 3200, 6400]
anchor_psnr3 = [28.5, 32.1, 35.6, 39.2]
test_bitrate3 = [800, 1600, 3200, 6400]
test_psnr3 = [29.2, 33.0, 36.5, 40.1]  # PSNRが向上

print(f"\nAnchor Bitrate: {anchor_bitrate3}")
print(f"Anchor PSNR: {anchor_psnr3}")
print(f"Test Bitrate: {test_bitrate3}")
print(f"Test PSNR: {test_psnr3}")

bd_rate3, min_psnr3, max_psnr3 = calculate_bd_rate(anchor_bitrate3, anchor_psnr3, test_bitrate3, test_psnr3)
print(f"\n結果: BD-Rate = {bd_rate3:.4f}%")
print(f"重複PSNR範囲: {min_psnr3:.2f} ~ {max_psnr3:.2f} dB")
print("説明: 負の値は、同じPSNRを達成するのに必要なビットレートが減少したことを意味します")

# テストケース4: 性能劣化（ビットレートが増加）
print("\n" + "=" * 70)
print("テストケース4: Test は Anchor より性能が劣化（ビットレート20%増加）")
anchor_bitrate4 = [1200, 2400, 4800, 9600]
anchor_psnr4 = [31.0, 34.5, 37.8, 41.0]
test_bitrate4 = [1440, 2880, 5760, 11520]  # 20%増加
test_psnr4 = [31.0, 34.5, 37.8, 41.0]

print(f"\nAnchor Bitrate: {anchor_bitrate4}")
print(f"Anchor PSNR: {anchor_psnr4}")
print(f"Test Bitrate: {test_bitrate4}")
print(f"Test PSNR: {test_psnr4}")

bd_rate4, min_psnr4, max_psnr4 = calculate_bd_rate(anchor_bitrate4, anchor_psnr4, test_bitrate4, test_psnr4)
print(f"\n結果: BD-Rate = {bd_rate4:.4f}%")
print(f"重複PSNR範囲: {min_psnr4:.2f} ~ {max_psnr4:.2f} dB")
print("説明: 正の値は、同じPSNRを達成するのにより多くのビットレートが必要になったことを意味します")

# テストケース5: 非線形な改善（低ビットレートで大きな改善）
print("\n" + "=" * 70)
print("テストケース5: 非線形な改善（低ビットレートで大きな削減効果）")
anchor_bitrate5 = [600, 1500, 3500, 7000]
anchor_psnr5 = [29.0, 33.0, 36.5, 39.8]
test_bitrate5 = [480, 1350, 3300, 6800]  # 低ビットレートで20%削減、高ビットレートで3%削減
test_psnr5 = [29.0, 33.0, 36.5, 39.8]

print(f"\nAnchor Bitrate: {anchor_bitrate5}")
print(f"Anchor PSNR: {anchor_psnr5}")
print(f"Test Bitrate: {test_bitrate5}")
print(f"Test PSNR: {test_psnr5}")

bd_rate5, min_psnr5, max_psnr5 = calculate_bd_rate(anchor_bitrate5, anchor_psnr5, test_bitrate5, test_psnr5)
print(f"\n結果: BD-Rate = {bd_rate5:.4f}%")
print(f"重複PSNR範囲: {min_psnr5:.2f} ~ {max_psnr5:.2f} dB")

# テストケース6: 部分的な重複範囲
print("\n" + "=" * 70)
print("テストケース6: PSNR範囲が部分的にのみ重複")
anchor_bitrate6 = [500, 1000, 2000, 4000]
anchor_psnr6 = [28.0, 31.5, 35.0, 38.5]
test_bitrate6 = [900, 1800, 3600, 7200]
test_psnr6 = [31.0, 34.5, 38.0, 41.5]  # 重複範囲は31.0〜38.5

print(f"\nAnchor Bitrate: {anchor_bitrate6}")
print(f"Anchor PSNR: {anchor_psnr6}")
print(f"Test Bitrate: {test_bitrate6}")
print(f"Test PSNR: {test_psnr6}")

bd_rate6, min_psnr6, max_psnr6 = calculate_bd_rate(anchor_bitrate6, anchor_psnr6, test_bitrate6, test_psnr6)
print(f"\n結果: BD-Rate = {bd_rate6:.4f}%")
print(f"重複PSNR範囲: {min_psnr6:.2f} ~ {max_psnr6:.2f} dB")
print("説明: 重複範囲のみで計算されます")

print("\n" + "=" * 70)
print("検証手順:")
print("=" * 70)
print("1. ブラウザで http://localhost:5173/ を開く")
print("2. 上記のテストケースからデータを選んで入力")
print("3. 補完方法を 'PCHIP' に設定")
print("4. 'BD-Rate を計算' をクリック")
print("5. 表示された結果と上記のPythonの結果を比較")
print("\n注: 小数点以下の誤差（0.01%程度）は正常です")

# 全テストケースのサマリー
print("\n" + "=" * 70)
print("全テストケースのサマリー:")
print("=" * 70)
print(f"テストケース1 (10%削減):        BD-Rate = {bd_rate:.4f}%")
print(f"テストケース2 (実際的データ):   BD-Rate = {bd_rate2:.4f}%")
print(f"テストケース3 (品質向上):       BD-Rate = {bd_rate3:.4f}%")
print(f"テストケース4 (20%増加):        BD-Rate = {bd_rate4:.4f}%")
print(f"テストケース5 (非線形改善):     BD-Rate = {bd_rate5:.4f}%")
print(f"テストケース6 (部分的重複):     BD-Rate = {bd_rate6:.4f}%")
