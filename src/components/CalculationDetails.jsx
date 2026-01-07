import React, { useState } from 'react';

export default function CalculationDetails({ result }) {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!result || !result.calculationDetails) return null;

    const { calculationDetails } = result;
    const { anchorDataPoints, testDataPoints, integration, formula, method } = calculationDetails;

    return (
        <div className="bg-white rounded-lg shadow p-6 mt-6">
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="flex items-center justify-between w-full text-left"
            >
                <h2 className="text-2xl font-bold text-gray-900">計算の途中式</h2>
                <svg
                    className={`w-6 h-6 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {isExpanded && (
                <div className="mt-6 space-y-6">
                    {/* データ点の表示 */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">1. 入力データ（ソート済み）</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <h4 className="font-medium text-gray-700 mb-2">Anchor データ</h4>
                                <div className="bg-gray-50 p-3 rounded text-sm font-mono">
                                    {anchorDataPoints.x.map((x, i) => (
                                        <div key={i} className="mb-1">
                                            PSNR = {x.toFixed(2)} dB → Bitrate = {anchorDataPoints.yOriginal[i].toFixed(2)} kbps
                                            (log₁₀ = {anchorDataPoints.y[i].toFixed(4)})
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <h4 className="font-medium text-gray-700 mb-2">Test データ</h4>
                                <div className="bg-gray-50 p-3 rounded text-sm font-mono">
                                    {testDataPoints.x.map((x, i) => (
                                        <div key={i} className="mb-1">
                                            PSNR = {x.toFixed(2)} dB → Bitrate = {testDataPoints.yOriginal[i].toFixed(2)} kbps
                                            (log₁₀ = {testDataPoints.y[i].toFixed(4)})
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 補完方法 */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">2. 補完方法と3次多項式</h3>
                        <div className="bg-blue-50 p-4 rounded mb-4">
                            <p className="text-gray-700">
                                <span className="font-semibold">{method.toUpperCase()}</span> 補完を使用
                            </p>
                            <p className="text-sm text-gray-600 mt-2">
                                各データ点間を3次多項式で補完し、連続的な曲線を生成します。
                                {method === 'pchip' && ' PCHIP は単調性を保持する安全な補完方法です。'}
                                {method === 'akima' && ' Akima は局所的な変動に強い補完方法です。'}
                                {method === 'cubic' && ' Cubic は標準的な三次スプライン補完です。'}
                            </p>
                        </div>

                        {/* 多項式の係数表示 */}
                        {calculationDetails.polynomials && (
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium text-gray-700 mb-2">Anchor 曲線の3次多項式</h4>
                                    <div className="space-y-2">
                                        {calculationDetails.polynomials.anchor.map((poly, i) => (
                                            <div key={i} className="bg-white p-3 rounded border border-green-200">
                                                <p className="text-xs text-gray-500 mb-1">
                                                    区間 [{poly.interval[0].toFixed(2)}, {poly.interval[1].toFixed(2)}] (PSNR)
                                                </p>
                                                <p className="font-mono text-sm text-gray-800">
                                                    f(x) = {poly.a.toExponential(4)}(x - {poly.basePoint.toFixed(2)})³
                                                    {poly.b >= 0 ? ' + ' : ' - '}{Math.abs(poly.b).toExponential(4)}(x - {poly.basePoint.toFixed(2)})²
                                                    {poly.c >= 0 ? ' + ' : ' - '}{Math.abs(poly.c).toExponential(4)}(x - {poly.basePoint.toFixed(2)})
                                                    {poly.d >= 0 ? ' + ' : ' - '}{Math.abs(poly.d).toFixed(4)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="font-medium text-gray-700 mb-2">Test 曲線の3次多項式</h4>
                                    <div className="space-y-2">
                                        {calculationDetails.polynomials.test.map((poly, i) => (
                                            <div key={i} className="bg-white p-3 rounded border border-red-200">
                                                <p className="text-xs text-gray-500 mb-1">
                                                    区間 [{poly.interval[0].toFixed(2)}, {poly.interval[1].toFixed(2)}] (PSNR)
                                                </p>
                                                <p className="font-mono text-sm text-gray-800">
                                                    f(x) = {poly.a.toExponential(4)}(x - {poly.basePoint.toFixed(2)})³
                                                    {poly.b >= 0 ? ' + ' : ' - '}{Math.abs(poly.b).toExponential(4)}(x - {poly.basePoint.toFixed(2)})²
                                                    {poly.c >= 0 ? ' + ' : ' - '}{Math.abs(poly.c).toExponential(4)}(x - {poly.basePoint.toFixed(2)})
                                                    {poly.d >= 0 ? ' + ' : ' - '}{Math.abs(poly.d).toFixed(4)}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 数値積分 */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">3. 数値積分（台形公式）</h3>
                        <div className="space-y-3">
                            <div className="bg-gray-50 p-4 rounded">
                                <p className="text-sm text-gray-600 mb-2">積分範囲: PSNR {integration.anchor.interval[0].toFixed(2)} ~ {integration.anchor.interval[1].toFixed(2)} dB</p>
                                <p className="text-sm text-gray-600 mb-2">分割数: {integration.anchor.steps} ステップ</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-green-50 p-4 rounded">
                                    <h4 className="font-medium text-gray-700 mb-2">Anchor 曲線の積分</h4>
                                    <p className="text-2xl font-bold text-green-700">
                                        ∫ = {integration.anchor.value.toFixed(6)}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-2">
                                        ∫<sub>{integration.anchor.interval[0].toFixed(1)}</sub><sup>{integration.anchor.interval[1].toFixed(1)}</sup> log₁₀(Bitrate) dPSNR
                                    </p>
                                </div>

                                <div className="bg-red-50 p-4 rounded">
                                    <h4 className="font-medium text-gray-700 mb-2">Test 曲線の積分</h4>
                                    <p className="text-2xl font-bold text-red-700">
                                        ∫ = {integration.test.value.toFixed(6)}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-2">
                                        ∫<sub>{integration.test.interval[0].toFixed(1)}</sub><sup>{integration.test.interval[1].toFixed(1)}</sup> log₁₀(Bitrate) dPSNR
                                    </p>
                                </div>
                            </div>

                            <div className="bg-yellow-50 p-4 rounded">
                                <h4 className="font-medium text-gray-700 mb-2">積分値の差</h4>
                                <p className="text-xl font-bold text-gray-800">
                                    Δ = {integration.difference.toFixed(6)}
                                </p>
                                <p className="text-sm text-gray-600 mt-1">
                                    {integration.test.value.toFixed(6)} - {integration.anchor.value.toFixed(6)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* BD-Rate計算 */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-3">4. BD-Rate 計算</h3>
                        <div className="bg-purple-50 p-4 rounded space-y-3">
                            <div>
                                <p className="text-sm text-gray-700 font-medium mb-1">ステップ1: 平均対数レート差</p>
                                <div className="bg-white p-3 rounded font-mono text-sm">
                                    avg_log_rate_diff = {formula.avgLogRateDiff}
                                </div>
                            </div>

                            <div>
                                <p className="text-sm text-gray-700 font-medium mb-1">ステップ2: BD-Rate</p>
                                <div className="bg-white p-3 rounded font-mono text-sm">
                                    BD-Rate = {formula.bdRate}
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t border-purple-200">
                                <p className="text-sm text-gray-600">
                                    <strong>解釈:</strong>
                                    {result.bdRate < 0 ? (
                                        <span className="text-green-600 ml-2">
                                            Test は Anchor と比較して、同じ品質を達成するのに平均 {Math.abs(result.bdRate).toFixed(2)}% 少ないビットレートで済みます（性能向上）。
                                        </span>
                                    ) : (
                                        <span className="text-red-600 ml-2">
                                            Test は Anchor と比較して、同じ品質を達成するのに平均 {result.bdRate.toFixed(2)}% 多くのビットレートが必要です（性能劣化）。
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
