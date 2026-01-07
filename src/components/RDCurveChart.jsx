import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Scatter, ScatterChart } from 'recharts';

export default function RDCurveChart({ result }) {
    if (!result) return null;

    const { interpolatedCurves, originalData } = result;

    // 補完された曲線データを統合（X軸: Bitrate, Y軸: PSNR）
    const anchorCurveData = interpolatedCurves.anchor.map(d => ({
        bitrate: d.bitrate,
        psnr: d.psnr
    }));

    const testCurveData = interpolatedCurves.test.map(d => ({
        bitrate: d.bitrate,
        psnr: d.psnr
    }));

    // 元の入力点をScatter用に変換
    const anchorPoints = originalData.anchor.bitrate.map((br, i) => ({
        bitrate: br,
        psnr: originalData.anchor.psnr[i]
    }));

    const testPoints = originalData.test.bitrate.map((br, i) => ({
        bitrate: br,
        psnr: originalData.test.psnr[i]
    }));

    // BitrateとPSNRの範囲を計算
    const allBitrates = [
        ...anchorCurveData.map(d => d.bitrate),
        ...testCurveData.map(d => d.bitrate)
    ];
    const allPsnrs = [
        ...anchorCurveData.map(d => d.psnr),
        ...testCurveData.map(d => d.psnr)
    ];

    const minBitrate = Math.min(...allBitrates) * 0.9;
    const maxBitrate = Math.max(...allBitrates) * 1.1;
    const minPsnr = Math.floor(Math.min(...allPsnrs));
    const maxPsnr = Math.ceil(Math.max(...allPsnrs));

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">RDカーブ</h2>

            <ResponsiveContainer width="100%" height={400}>
                <LineChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                        type="number"
                        dataKey="bitrate"
                        name="Bitrate"
                        domain={[minBitrate, maxBitrate]}
                        label={{ value: 'Bitrate (kbps)', position: 'insideBottom', offset: -5 }}
                        scale="log"
                        tickFormatter={(value) => value.toFixed(0)}
                    />
                    <YAxis
                        type="number"
                        dataKey="psnr"
                        name="PSNR"
                        domain={[minPsnr, maxPsnr]}
                        label={{ value: 'PSNR (dB)', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip
                        formatter={(value, name) => {
                            if (name === 'Anchor (Curve)' || name === 'Test (Curve)') {
                                return null;
                            }
                            return [value.toFixed(2), name];
                        }}
                        labelFormatter={(label) => `Bitrate: ${label.toFixed(0)} kbps`}
                    />
                    <Legend />

                    {/* 補完された曲線 */}
                    <Line
                        data={anchorCurveData}
                        type="monotone"
                        dataKey="psnr"
                        stroke="#3b82f6"
                        strokeWidth={2}
                        name="Anchor (Curve)"
                        dot={false}
                        isAnimationActive={false}
                    />
                    <Line
                        data={testCurveData}
                        type="monotone"
                        dataKey="psnr"
                        stroke="#ef4444"
                        strokeWidth={2}
                        name="Test (Curve)"
                        dot={false}
                        isAnimationActive={false}
                    />

                    {/* 元の入力点 */}
                    <Line
                        data={anchorPoints}
                        type="monotone"
                        dataKey="psnr"
                        stroke="#3b82f6"
                        strokeWidth={0}
                        name="Anchor (Points)"
                        dot={{ fill: '#3b82f6', r: 5 }}
                        isAnimationActive={false}
                    />
                    <Line
                        data={testPoints}
                        type="monotone"
                        dataKey="psnr"
                        stroke="#ef4444"
                        strokeWidth={0}
                        name="Test (Points)"
                        dot={{ fill: '#ef4444', r: 5 }}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>

            <div className="mt-4 text-sm text-gray-600">
                <p>※ 曲線は選択された補完アルゴリズムによって生成されています</p>
                <p>※ 点は入力された元のデータポイントです</p>
            </div>
        </div>
    );
}
