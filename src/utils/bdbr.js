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
 * 台形公式による数値積分
 */
function trapezoidalIntegration(func, a, b, n = 100) {
  const h = (b - a) / n;
  let sum = (func(a) + func(b)) / 2;
  
  for (let i = 1; i < n; i++) {
    sum += func(a + i * h);
  }
  
  return sum * h;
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
  
  // 重複範囲を特定
  const overlap = getOverlapRange(anchorXSorted, testXSorted);
  
  // 積分を実行
  const intAnchor = trapezoidalIntegration(anchorInterp, overlap.min, overlap.max, 100);
  const intTest = trapezoidalIntegration(testInterp, overlap.min, overlap.max, 100);
  
  // BD-Rate計算
  const avgLogRateDiff = (intTest - intAnchor) / (overlap.max - overlap.min);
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
    }
  };
}
