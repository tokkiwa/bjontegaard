/**
 * 補完アルゴリズムの実装
 * PCHIP, Akima, Cubic Spline をスクラッチで実装
 */

/**
 * トーマスアルゴリズムで三対角行列を解く
 */
function solveTridiagonal(a, b, c, d) {
  const n = d.length;
  const cp = new Array(n);
  const dp = new Array(n);
  const x = new Array(n);

  cp[0] = c[0] / b[0];
  dp[0] = d[0] / b[0];

  for (let i = 1; i < n; i++) {
    const m = b[i] - a[i] * cp[i - 1];
    cp[i] = c[i] / m;
    dp[i] = (d[i] - a[i] * dp[i - 1]) / m;
  }

  x[n - 1] = dp[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    x[i] = dp[i] - cp[i] * x[i + 1];
  }

  return x;
}

/**
 * Cubic Spline (自然スプライン)
 */
export function cubicSpline(x, y) {
  const n = x.length - 1;
  const h = new Array(n);
  const alpha = new Array(n);
  
  for (let i = 0; i < n; i++) {
    h[i] = x[i + 1] - x[i];
  }
  
  for (let i = 1; i < n; i++) {
    alpha[i] = (3 / h[i]) * (y[i + 1] - y[i]) - (3 / h[i - 1]) * (y[i] - y[i - 1]);
  }
  
  const l = new Array(n + 1).fill(1);
  const mu = new Array(n + 1).fill(0);
  const z = new Array(n + 1).fill(0);
  
  for (let i = 1; i < n; i++) {
    l[i] = 2 * (x[i + 1] - x[i - 1]) - h[i - 1] * mu[i - 1];
    mu[i] = h[i] / l[i];
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
  }
  
  const b = new Array(n);
  const c = new Array(n + 1).fill(0);
  const d = new Array(n);
  
  for (let j = n - 1; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1];
    b[j] = (y[j + 1] - y[j]) / h[j] - h[j] * (c[j + 1] + 2 * c[j]) / 3;
    d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
  }
  
  // 係数を保存 f(x) = d[i](x-xi)^3 + c[i](x-xi)^2 + b[i](x-xi) + y[i]
  const coefficients = [];
  for (let i = 0; i < n; i++) {
    coefficients.push({
      interval: [x[i], x[i + 1]],
      a: d[i],
      b: c[i],
      c: b[i],
      d: y[i],
      basePoint: x[i]
    });
  }
  
  const interpolate = (xVal) => {
    if (xVal < x[0]) return y[0];
    if (xVal > x[n]) return y[n];
    
    let i = 0;
    while (i < n && xVal > x[i + 1]) i++;
    
    const dx = xVal - x[i];
    return y[i] + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx;
  };
  
  interpolate.coefficients = coefficients;
  return interpolate;
}

/**
 * PCHIP (Piecewise Cubic Hermite Interpolating Polynomial)
 * 単調性を保持する三次エルミート補完
 */
export function pchip(x, y) {
  const n = x.length - 1;
  const h = new Array(n);
  const delta = new Array(n);
  
  for (let i = 0; i < n; i++) {
    h[i] = x[i + 1] - x[i];
    delta[i] = (y[i + 1] - y[i]) / h[i];
  }
  
  // 導関数の初期推定
  const m = new Array(n + 1);
  m[0] = delta[0];
  m[n] = delta[n - 1];
  
  for (let i = 1; i < n; i++) {
    if (delta[i - 1] * delta[i] <= 0) {
      m[i] = 0;
    } else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / delta[i - 1] + w2 / delta[i]);
    }
  }
  
  // 各区間の係数を計算（エルミート形式を標準形式に変換）
  const coefficients = [];
  for (let i = 0; i < n; i++) {
    const xi = x[i];
    const hi = h[i];
    const yi = y[i];
    const yi1 = y[i + 1];
    const mi = m[i];
    const mi1 = m[i + 1];
    
    // エルミート形式から標準形式 f(x) = a(x-xi)^3 + b(x-xi)^2 + c(x-xi) + d に変換
    const a = (2 * (yi - yi1) / hi + mi + mi1) / (hi * hi);
    const b = (3 * (yi1 - yi) / hi - 2 * mi - mi1) / hi;
    const c = mi;
    const d = yi;
    
    coefficients.push({ 
      interval: [xi, x[i + 1]], 
      a, b, c, d,
      basePoint: xi
    });
  }
  
  const interpolate = (xVal) => {
    if (xVal < x[0]) return y[0];
    if (xVal > x[n]) return y[n];
    
    let i = 0;
    while (i < n && xVal > x[i + 1]) i++;
    
    const t = (xVal - x[i]) / h[i];
    const t2 = t * t;
    const t3 = t2 * t;
    
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    
    return h00 * y[i] + h10 * h[i] * m[i] + h01 * y[i + 1] + h11 * h[i] * m[i + 1];
  };
  
  interpolate.coefficients = coefficients;
  return interpolate;
}

/**
 * Akima Spline
 * 局所的な変動に対してロバストな補完方法
 */
export function akima(x, y) {
  const n = x.length;
  
  // 傾きを計算（中央の傾き）
  const m = new Array(n + 3);
  for (let i = 0; i < n - 1; i++) {
    m[i + 2] = (y[i + 1] - y[i]) / (x[i + 1] - x[i]);
  }
  
  // 両端の傾きを外挿
  m[1] = 2 * m[2] - m[3];
  m[0] = 2 * m[1] - m[2];
  m[n + 1] = 2 * m[n] - m[n - 1];
  m[n + 2] = 2 * m[n + 1] - m[n];
  
  // Akimaの重み付け平均で導関数を計算
  const t = new Array(n);
  for (let i = 0; i < n; i++) {
    const w1 = Math.abs(m[i + 3] - m[i + 2]);
    const w2 = Math.abs(m[i + 1] - m[i]);
    
    if (w1 + w2 === 0) {
      t[i] = (m[i + 1] + m[i + 2]) / 2;
    } else {
      t[i] = (w1 * m[i + 1] + w2 * m[i + 2]) / (w1 + w2);
    }
  }
  
  // エルミート補完の係数を計算
  const h = new Array(n - 1);
  const b = new Array(n - 1);
  const c = new Array(n - 1);
  const d = new Array(n - 1);
  
  const coefficients = [];
  for (let i = 0; i < n - 1; i++) {
    h[i] = x[i + 1] - x[i];
    const dy = y[i + 1] - y[i];
    b[i] = t[i];
    c[i] = (3 * dy / h[i] - 2 * t[i] - t[i + 1]) / h[i];
    d[i] = (t[i] + t[i + 1] - 2 * dy / h[i]) / (h[i] * h[i]);
    
    // 係数を保存 f(x) = d[i](x-xi)^3 + c[i](x-xi)^2 + b[i](x-xi) + y[i]
    coefficients.push({
      interval: [x[i], x[i + 1]],
      a: d[i],
      b: c[i],
      c: b[i],
      d: y[i],
      basePoint: x[i]
    });
  }
  
  const interpolate = (xVal) => {
    if (xVal < x[0]) return y[0];
    if (xVal > x[n - 1]) return y[n - 1];
    
    let i = 0;
    while (i < n - 1 && xVal > x[i + 1]) i++;
    
    const dx = xVal - x[i];
    return y[i] + b[i] * dx + c[i] * dx * dx + d[i] * dx * dx * dx;
  };
  
  interpolate.coefficients = coefficients;
  return interpolate;
}

/**
 * 補完アルゴリズムを選択して実行
 */
export function interpolate(x, y, method = 'pchip') {
  switch (method) {
    case 'pchip':
      return pchip(x, y);
    case 'akima':
      return akima(x, y);
    case 'cubic':
      return cubicSpline(x, y);
    default:
      throw new Error(`Unknown interpolation method: ${method}`);
  }
}
