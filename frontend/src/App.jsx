import React, { useState } from 'react';
import DatasetUpload from './components/upload/DatasetUpload';
import DatasetSummary from './components/dashboard/DatasetSummary';

function App() {
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleAnalysisComplete = (data) => {
    setAnalysisResult(data);
  };

  const handleReset = () => {
    setAnalysisResult(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">AdaptiveDS Copilot</h1>
        </div>
      </header>

      <main className="flex-1 p-6 flex flex-col items-center justify-center max-w-7xl mx-auto w-full">
        {!analysisResult ? (
          <div className="w-full max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                Analyze your dataset in seconds
              </h2>
              <p className="text-lg text-gray-500 max-w-2xl mx-auto">
                Upload your CSV file and let our AI-powered engine automatically detect structure, missing values, and problem types.
              </p>
            </div>
            
            <DatasetUpload onUploadComplete={handleAnalysisComplete} />
          </div>
        ) : (
          <div className="w-full max-w-5xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Analysis Results</h2>
              <button 
                onClick={handleReset}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
              >
                Upload Another Dataset
              </button>
            </div>
            
            <DatasetSummary result={analysisResult} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
