import React from 'react';
import { Target, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import FeatureImportanceChart from '../visualization/FeatureImportanceChart';
import ExplainabilityPanel from '../ai/ExplainabilityPanel';

const MetricsCard = ({ trainResult, isLoading, error, problemType }) => {
  if (isLoading) {
    return (
      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center space-y-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 border-4 border-primary-200 rounded-full animate-pulse"></div>
          <div className="absolute inset-0 border-4 border-primary-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <h3 className="text-lg font-medium text-gray-700">Training Machine Learning Model...</h3>
        <p className="text-sm text-gray-500">Cleaning data, extracting features, and tuning hyperparameters.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex items-start space-x-3">
        <AlertCircle className="w-6 h-6 text-red-500 mt-0.5" />
        <div>
          <h3 className="text-red-800 font-medium">Model Training Failed</h3>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!trainResult) return null;

  const { model_used, metrics, feature_importance } = trainResult;

  return (
    <div className="space-y-6">
      {/* Metrics Banner */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-xl border border-slate-700 shadow-lg text-white">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
            <div>
              <h3 className="text-xl font-bold">Training Complete</h3>
              <p className="text-slate-400 text-sm">Model: {model_used}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(metrics).map(([key, val], idx) => (
            <div key={idx} className="bg-white/10 p-4 rounded-lg border border-white/5 backdrop-blur-sm">
              <p className="text-slate-400 text-sm mb-1">{key}</p>
              <p className="text-2xl font-bold tracking-tight">{val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* XAI and Visualization Grid */}
      {feature_importance && feature_importance.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Recharts Bar Chart */}
          <FeatureImportanceChart data={feature_importance} />
          
          {/* AI Explanation Agent */}
          <ExplainabilityPanel 
            modelName={model_used}
            problemType={problemType || "Machine Learning"}
            featureImportances={feature_importance}
          />
        </div>
      )}
    </div>
  );
};

export default MetricsCard;
