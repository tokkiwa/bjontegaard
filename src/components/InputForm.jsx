import React from 'react';

export default function InputForm({ anchorData, testData, onAnchorChange, onTestChange, method, onMethodChange, onCalculate }) {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Anchor Data Input */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Anchor Data (Bitrate, PSNR)
                    </label>
                    <textarea
                        className="w-full h-40 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="例:&#10;500, 30.5&#10;1000, 33.2&#10;2000, 36.8&#10;4000, 40.1"
                        value={anchorData}
                        onChange={(e) => onAnchorChange(e.target.value)}
                    />
                </div>

                {/* Test Data Input */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Test Data (Bitrate, PSNR)
                    </label>
                    <textarea
                        className="w-full h-40 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        placeholder="例:&#10;450, 30.5&#10;900, 33.2&#10;1800, 36.8&#10;3600, 40.1"
                        value={testData}
                        onChange={(e) => onTestChange(e.target.value)}
                    />
                </div>
            </div>

            {/* Interpolation Method Selection */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                    補完アルゴリズム
                </label>
                <select
                    className="block w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    value={method}
                    onChange={(e) => onMethodChange(e.target.value)}
                >
                    <option value="pchip">PCHIP (Monotonic Cubic Spline)</option>
                    <option value="akima">Akima Spline</option>
                    <option value="cubic">Cubic Spline</option>
                </select>
            </div>

            {/* Calculate Button */}
            <div>
                <button
                    className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    onClick={onCalculate}
                >
                    BD-Rate を計算
                </button>
            </div>
        </div>
    );
}
