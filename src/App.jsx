import { useState } from 'react';
import InputForm from './components/InputForm';
import ResultDisplay from './components/ResultDisplay';
import RDCurveChart from './components/RDCurveChart';
import CalculationDetails from './components/CalculationDetails';
import { parseData, calculateBDBR } from './utils/bdbr';

const DEFAULT_ANCHOR = `500, 30.5
1000, 33.2
2000, 36.8
4000, 40.1`;

const DEFAULT_TEST = `450, 30.5
900, 33.2
1800, 36.8
3600, 40.1`;

function App() {
  const [anchorData, setAnchorData] = useState(DEFAULT_ANCHOR);
  const [testData, setTestData] = useState(DEFAULT_TEST);
  const [method, setMethod] = useState('pchip');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleCalculate = () => {
    try {
      setError(null);
      const anchor = parseData(anchorData);
      const test = parseData(testData);
      const bdResult = calculateBDBR(anchor, test, method);
      setResult(bdResult);
    } catch (err) {
      setError(err.message);
      setResult(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            BDBR Calculator
          </h1>
          <p className="text-lg text-gray-600">
            Bjontegaard-Delta Rate 計算ツール
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <InputForm
            anchorData={anchorData}
            testData={testData}
            onAnchorChange={setAnchorData}
            onTestChange={setTestData}
            method={method}
            onMethodChange={setMethod}
            onCalculate={handleCalculate}
          />
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800 font-medium">エラー: {error}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
            <ResultDisplay result={result} />
            <RDCurveChart result={result} />
            <CalculationDetails result={result} />
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-500">
          <p>補完方法: PCHIP (デフォルト), Akima Spline, Cubic Spline</p>
          <p className="mt-1">
            入力形式: Bitrate, PSNR (1行につき1ペア、カンマ区切り)
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
