import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, BrainCircuit, AlertCircle } from 'lucide-react';

const ExplainabilityPanel = ({ modelName, problemType, featureImportances }) => {
  const [explanation, setExplanation] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (featureImportances && featureImportances.length > 0) {
      fetchExplanation();
    }
  }, [featureImportances]);

  const fetchExplanation = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axios.post('http://localhost:8000/api/explain/', {
        model_name: modelName,
        problem_type: problemType,
        feature_importances: featureImportances
      });
      setExplanation(response.data.data.explanation);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to fetch AI explanation.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 flex items-start space-x-4 animate-pulse h-full">
        <div className="p-2 bg-indigo-100 rounded-full">
          <BrainCircuit className="w-6 h-6 text-indigo-500" />
        </div>
        <div className="space-y-3 flex-1 pt-1">
          <div className="h-4 bg-indigo-200 rounded w-1/4"></div>
          <div className="h-3 bg-indigo-200 rounded w-3/4 mt-4"></div>
          <div className="h-3 bg-indigo-200 rounded w-5/6"></div>
          <div className="h-3 bg-indigo-200 rounded w-4/6"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex items-start space-x-3 h-full">
        <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
        <p className="text-red-700 text-sm font-medium">{error}</p>
      </div>
    );
  }

  if (!explanation) return null;

  return (
    <div className="bg-gradient-to-br from-indigo-600 to-primary-700 p-8 rounded-xl shadow-lg text-white h-full flex flex-col">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
          <Sparkles className="w-6 h-6 text-indigo-100" />
        </div>
        <h4 className="text-xl font-bold text-white tracking-tight">AI Model Explanation</h4>
      </div>
      <p className="text-indigo-50 leading-relaxed text-base font-medium flex-1">
        {explanation}
      </p>
    </div>
  );
};

export default ExplainabilityPanel;
