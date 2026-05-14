import React, { useState } from 'react';
import { Lightbulb, Cpu, Target, Network, Box, AlertCircle, Sparkles, Play, CheckCircle2 } from 'lucide-react';

const ProblemTypeIcon = ({ type }) => {
  switch (type?.toLowerCase()) {
    case 'classification':
      return <Target className="w-6 h-6 text-indigo-600" />;
    case 'regression':
      return <Network className="w-6 h-6 text-emerald-600" />;
    case 'clustering':
      return <Box className="w-6 h-6 text-amber-600" />;
    default:
      return <Cpu className="w-6 h-6 text-slate-600" />;
  }
};

const RecommendationPanel = ({ recommendation, isLoading, error, onTrainModel, isTraining }) => {
  const [selectedModelIdx, setSelectedModelIdx] = useState(0);

  if (isLoading) {
    return (
      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center justify-center space-y-4">
        <Sparkles className="w-10 h-10 text-primary-500 animate-pulse" />
        <h3 className="text-lg font-medium text-gray-700">AI is analyzing your dataset...</h3>
        <p className="text-sm text-gray-500">Generating model recommendations based on target variable.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex items-start space-x-3">
        <AlertCircle className="w-6 h-6 text-red-500 mt-0.5" />
        <div>
          <h3 className="text-red-800 font-medium">Failed to generate AI recommendations</h3>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!recommendation) return null;

  const handleTrainClick = () => {
    const selectedModelName = recommendation.recommended_models?.[selectedModelIdx]?.name || "Random Forest";
    onTrainModel(selectedModelName);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-gradient-to-r from-primary-50 to-indigo-50 p-6 rounded-xl border border-primary-100 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-white rounded-xl shadow-sm">
              <ProblemTypeIcon type={recommendation.problem_type} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-bold text-gray-900">
                  {recommendation.problem_type} Detected
                </h3>
                <span className="px-2.5 py-0.5 bg-primary-100 text-primary-700 text-xs font-semibold rounded-full flex items-center">
                  <Sparkles className="w-3 h-3 mr-1" /> AI Generated
                </span>
              </div>
              <p className="text-gray-600 mt-2 text-sm leading-relaxed max-w-2xl">
                {recommendation.reasoning}
              </p>
            </div>
          </div>
          
          <button
            onClick={handleTrainClick}
            disabled={isTraining}
            className={`flex-shrink-0 flex items-center justify-center px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-bold shadow-md transition-all ${isTraining ? 'opacity-50 cursor-not-allowed scale-95' : 'hover:scale-105 hover:shadow-lg active:scale-95'}`}
          >
            <Play className="w-5 h-5 mr-2" />
            Train Selected Model
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-base font-semibold text-gray-900 flex items-center">
          <Lightbulb className="w-5 h-5 text-amber-500 mr-2" />
          Select a Model to Train
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendation.recommended_models?.map((model, idx) => {
            const isSelected = selectedModelIdx === idx;
            return (
              <div 
                key={idx} 
                onClick={() => setSelectedModelIdx(idx)}
                className={`p-5 rounded-xl border-2 transition-all cursor-pointer select-none ${
                  isSelected 
                    ? 'border-primary-500 bg-primary-50 shadow-md ring-4 ring-primary-500/20' 
                    : 'border-gray-200 bg-white hover:border-primary-300 hover:shadow-sm hover:bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      isSelected ? 'bg-primary-500 text-white shadow-inner' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {idx + 1}
                    </div>
                    <h5 className={`font-bold ${isSelected ? 'text-primary-900' : 'text-gray-900'}`}>
                      {model.name}
                    </h5>
                  </div>
                  {isSelected && <CheckCircle2 className="w-5 h-5 text-primary-500" />}
                </div>
                <p className={`text-sm ml-11 leading-relaxed ${isSelected ? 'text-primary-800' : 'text-gray-500'}`}>
                  {model.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RecommendationPanel;
