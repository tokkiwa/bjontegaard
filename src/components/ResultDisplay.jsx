import React from 'react';

export default function ResultDisplay({ result }) {
    if (!result) return null;

    const { bdRate, overlap } = result;

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">計算結果</h2>

            <div className="space-y-3">
                <div className="flex items-baseline">
                    <span className="text-lg font-medium text-gray-700 mr-3">BD-Rate:</span>
                    <span className={`text-3xl font-bold ${bdRate < 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {bdRate.toFixed(2)}%
                    </span>
                </div>

                <div className="text-sm text-gray-600">
                    <p>
                        {bdRate < 0 ? (
                            <span className="text-green-600 font-medium">
                                Test は Anchor と比較して {Math.abs(bdRate).toFixed(2)}% ビットレートが削減されました
                            </span>
                        ) : (
                            <span className="text-red-600 font-medium">
                                Test は Anchor と比較して {bdRate.toFixed(2)}% ビットレートが増加しました
                            </span>
                        )}
                    </p>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                        重複PSNR範囲: <span className="font-mono">{overlap.min.toFixed(2)} ~ {overlap.max.toFixed(2)} dB</span>
                    </p>
                </div>
            </div>
        </div>
    );
}
