/**
 * BDBR (Bjontegaard-Delta Rate) 計算
 */

import { interpolate } from './interpolators.js';

/**
 * データのパース（CSV形式）
 */
export function parseData(text) {
  const lines = text.trim().split('\n').filter(line => line.trim());
  const data = { bitrate: [], psnr: [] };
  
  for (const line of lines) {
    const parts = line.split(',').map(s => s.trim());
    if (parts.length >= 2) {
      const bitrate = parseFloat(parts[0]);
      const psnr = parseFloat(parts[1]);
      if (!isNaN(bitrate) && !isNaN(psnr)) {
        data.bitrate.push(bitrate);
        data.psnr.push(psnr);
      }
    }
  }
  
  return data;
}

/**
 * 台形公式による数値積分（詳細情報付き）
 */
function trapezoidalIntegration(func, a, b, n = 100) {
  const h = (b - a) / n;
  let sum = (func(a) + func(b)) / 2;
  
  const points = [];
  points.push({ x: a, y: func(a) });
  
  for (let i = 1; i < n; i++) {
    const x = a + i * h;
    const y = func(x);
    sum += y;
    if (i % 10 === 0) { // サンプリング点を保存
      points.push({ x, y });
    }
  }
  
  points.push({ x: b, y: func(b) });
  
  return { 
    value: sum * h,
    points,
    steps: n,
    interval: [a, b]
  };
}

/**
 * 2つのRDカーブの重複範囲を特定
 */
function getOverlapRange(psnr1, psnr2) {
  const min1 = Math.min(...psnr1);
  const max1 = Math.max(...psnr1);
  const min2 = Math.min(...psnr2);
  const max2 = Math.max(...psnr2);
  
  const minOverlap = Math.max(min1, min2);
  const maxOverlap = Math.min(max1, max2);
  
  if (minOverlap >= maxOverlap) {
    throw new Error('No overlap in PSNR ranges');
  }
  
  return { min: minOverlap, max: maxOverlap };
}

/**
 * BDBR計算のメイン関数
 * @param {Object} anchorData - { bitrate: [], psnr: [] }
 * @param {Object} testData - { bitrate: [], psnr: [] }
 * @param {string} method - 'pchip', 'akima', 'cubic'
 * @returns {Object} - { bdRate: number, interpolatedCurves: { anchor: [], test: [] } }
 */
export function calculateBDBR(anchorData, testData, method = 'pchip') {
  // データの検証
  if (anchorData.bitrate.length < 2 || testData.bitrate.length < 2) {
    throw new Error('At least 2 data points required for each curve');
  }
  
  // 座標変換: X軸 = PSNR, Y軸 = Log10(Bitrate)
  const anchorX = anchorData.psnr;
  const anchorY = anchorData.bitrate.map(br => Math.log10(br));
  const testX = testData.psnr;
  const testY = testData.bitrate.map(br => Math.log10(br));
  
  // PSNRでソート（昇順）
  const sortAnchor = anchorX.map((x, i) => ({ x, y: anchorY[i] }))
    .sort((a, b) => a.x - b.x);
  const sortTest = testX.map((x, i) => ({ x, y: testY[i] }))
    .sort((a, b) => a.x - b.x);
  
  const anchorXSorted = sortAnchor.map(d => d.x);
  const anchorYSorted = sortAnchor.map(d => d.y);
  const testXSorted = sortTest.map(d => d.x);
  const testYSorted = sortTest.map(d => d.y);
  
  // 補完関数を生成
  const anchorInterp = interpolate(anchorXSorted, anchorYSorted, method);
  const testInterp = interpolate(testXSorted, testYSorted, method);
  
  // 係数情報を取得
  const anchorCoefficients = anchorInterp.coefficients || [];
  const testCoefficients = testInterp.coefficients || [];
  
  // 重複範囲を特定
  const overlap = getOverlapRange(anchorXSorted, testXSorted);
  
  // 積分を実行
  const intAnchorResult = trapezoidalIntegration(anchorInterp, overlap.min, overlap.max, 100);
  const intTestResult = trapezoidalIntegration(testInterp, overlap.min, overlap.max, 100);
  
  // BD-Rate計算
  const avgLogRateDiff = (intTestResult.value - intAnchorResult.value) / (overlap.max - overlap.min);
  const bdRate = (Math.pow(10, avgLogRateDiff) - 1) * 100;
  
  // グラフ描画用に補完曲線を生成（高解像度）
  const numPoints = 100;
  const step = (overlap.max - overlap.min) / (numPoints - 1);
  const interpolatedCurves = {
    anchor: [],
    test: []
  };
  
  for (let i = 0; i < numPoints; i++) {
    const psnr = overlap.min + i * step;
    interpolatedCurves.anchor.push({
      psnr,
      bitrate: Math.pow(10, anchorInterp(psnr))
    });
    interpolatedCurves.test.push({
      psnr,
      bitrate: Math.pow(10, testInterp(psnr))
    });
  }
  
  return {
    bdRate,
    overlap,
    interpolatedCurves,
    originalData: {
      anchor: anchorData,
      test: testData
    },
    calculationDetails: {
      method,
      anchorDataPoints: {
        x: anchorXSorted,
        y: anchorYSorted,
        yOriginal: anchorXSorted.map((_, i) => Math.pow(10, anchorYSorted[i]))
      },
      testDataPoints: {
        x: testXSorted,
        y: testYSorted,
        yOriginal: testXSorted.map((_, i) => Math.pow(10, testYSorted[i]))
      },
      polynomials: {
        anchor: anchorCoefficients,
        test: testCoefficients
      },
      integration: {
        anchor: intAnchorResult,
        test: intTestResult,
        difference: intTestResult.value - intAnchorResult.value,
        avgLogRateDiff
      },
      formula: {
        avgLogRateDiff: `(${intTestResult.value.toFixed(6)} - ${intAnchorResult.value.toFixed(6)}) / (${overlap.max.toFixed(2)} - ${overlap.min.toFixed(2)}) = ${avgLogRateDiff.toFixed(6)}`,
        bdRate: `(10^${avgLogRateDiff.toFixed(6)} - 1) × 100 = ${bdRate.toFixed(4)}%`
      }
    }
  };
}
