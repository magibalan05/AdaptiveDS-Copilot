import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Database, LayoutGrid, Hash, PieChart, Activity, AlertCircle, Target, ArrowRight } from 'lucide-react';
import RecommendationPanel from './RecommendationPanel';
import MetricsCard from './MetricsCard';

const StatCard = ({ icon: Icon, label, value, colorClass }) => (
  <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center space-x-4">
    <div className={`p-3 rounded-lg ${colorClass}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const DatasetSummary = ({ result }) => {
  const [targetColumn, setTargetColumn] = useState("");
  const [recommendation, setRecommendation] = useState(null);
  const [isRecLoading, setIsRecLoading] = useState(false);
  const [recError, setRecError] = useState(null);
  
  const [trainResult, setTrainResult] = useState(null);
  const [isTraining, setIsTraining] = useState(false);
  const [trainError, setTrainError] = useState(null);

  useEffect(() => {
    if (result && result.analysis) {
      // Pre-select the target variable guessed by backend, or the last column
      setTargetColumn(result.analysis.target_variable || result.analysis.columns_info[result.analysis.columns_info.length - 1].name);
      
      // Reset states on new file upload
      setRecommendation(null);
      setTrainResult(null);
      setTrainError(null);
      setRecError(null);
    }
  }, [result]);

  const handleGetRecommendations = async () => {
    setIsRecLoading(true);
    setRecError(null);
    setTrainResult(null); // Reset training if getting new recs
    
    try {
      // Update the analysis data with the newly selected target
      const updatedAnalysis = { ...result.analysis, target_variable: targetColumn };
      
      const response = await axios.post('http://localhost:8000/api/recommend/', {
        dataset_metadata: updatedAnalysis,
        target_column: targetColumn
      });
      
      setRecommendation(response.data.data);
    } catch (err) {
      setRecError(err.response?.data?.detail || "Failed to fetch AI recommendations.");
    } finally {
      setIsRecLoading(false);
    }
  };

  const handleTrainModel = async (modelName) => {
    setIsTraining(true);
    setTrainError(null);
    setTrainResult(null);
    
    try {
      const response = await axios.post('http://localhost:8000/api/train/', {
        filename: result.filename,
        target_column: targetColumn,
        problem_type: recommendation?.problem_type || "Classification",
        model_name: modelName
      });
      
      setTrainResult(response.data.data);
    } catch (err) {
      setTrainError(err.response?.data?.detail || "Failed to train the model.");
    } finally {
      setIsTraining(false);
    }
  };

  if (!result || !result.analysis) return null;

  const { filename, analysis } = result;
  const totalMissing = analysis.columns_info.reduce((acc, col) => acc + col.missing, 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header info & Target Selection */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Database className="w-6 h-6 text-primary-600" />
          <div>
            <h3 className="text-lg font-bold text-gray-900">{filename}</h3>
            <p className="text-sm text-gray-500">Dataset Analysis Complete</p>
          </div>
        </div>
        
        {/* TARGET SELECTION UI */}
        <div className="bg-slate-50 border border-slate-200 p-2 rounded-xl flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 shadow-inner">
          <div className="flex items-center space-x-2 pl-2">
            <Target className="w-4 h-4 text-slate-500" />
            <span className="text-sm font-semibold text-slate-700 whitespace-nowrap">Predict:</span>
          </div>
          <select 
            value={targetColumn}
            onChange={(e) => setTargetColumn(e.target.value)}
            className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block p-2 outline-none font-medium flex-1 sm:w-64 cursor-pointer shadow-sm"
          >
            {analysis.columns_info.map((col, idx) => (
              <option key={idx} value={col.name}>{col.name} ({col.type})</option>
            ))}
          </select>
          <button 
            onClick={handleGetRecommendations}
            disabled={isRecLoading}
            className={`flex items-center justify-center px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-sm font-bold shadow-md transition-all ${isRecLoading ? 'opacity-50 cursor-wait' : 'hover:scale-105 active:scale-95'}`}
          >
            {isRecLoading ? 'Analyzing...' : 'Get AI Recommendations'}
            {!isRecLoading && <ArrowRight className="w-4 h-4 ml-2" />}
          </button>
        </div>
      </div>

      {/* Top level stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          icon={LayoutGrid} 
          label="Total Rows" 
          value={analysis.rows.toLocaleString()} 
          colorClass="bg-blue-50 text-blue-600"
        />
        <StatCard 
          icon={Hash} 
          label="Total Columns" 
          value={analysis.columns} 
          colorClass="bg-indigo-50 text-indigo-600"
        />
        <StatCard 
          icon={AlertCircle} 
          label="Missing Values" 
          value={totalMissing.toLocaleString()} 
          colorClass="bg-rose-50 text-rose-600"
        />
        <StatCard 
          icon={PieChart} 
          label="Selected Target" 
          value={targetColumn} 
          colorClass="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* AI Recommendations Panel */}
      {(recommendation || isRecLoading || recError) && (
        <RecommendationPanel 
          recommendation={recommendation} 
          isLoading={isRecLoading} 
          error={recError} 
          onTrainModel={handleTrainModel}
          isTraining={isTraining}
        />
      )}
      
      {/* Training Results Panel */}
      {(isTraining || trainResult || trainError) && (
        <MetricsCard 
          trainResult={trainResult}
          isLoading={isTraining}
          error={trainError}
          problemType={recommendation?.problem_type}
        />
      )}

      {/* Columns details */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h4 className="text-base font-semibold text-gray-900">Feature Insights</h4>
        </div>
        <div className="overflow-x-auto max-h-[400px]">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Column Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Data Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unique Values</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Missing</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analysis.columns_info.map((col, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {col.name}
                    {col.name === targetColumn && (
                      <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800">
                        Target
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs font-mono">
                      {col.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {col.unique.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {col.missing > 0 ? (
                      <span className="text-rose-600 font-medium">{col.missing}</span>
                    ) : (
                      <span className="text-gray-400">0</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DatasetSummary;
