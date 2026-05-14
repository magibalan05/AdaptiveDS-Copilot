import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart3 } from 'lucide-react';

const FeatureImportanceChart = ({ data }) => {
  if (!data || data.length === 0) return null;

  // Format data for recharts (convert "45.2%" to number 45.2)
  const chartData = data.map(item => ({
    name: item.feature,
    value: parseFloat(item.importance.replace('%', ''))
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-800 text-white p-3 rounded-lg shadow-xl border border-slate-700">
          <p className="font-semibold text-sm mb-1">{label}</p>
          <p className="text-primary-400 font-bold text-lg">{`${payload[0].value.toFixed(1)}% Impact`}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-full flex flex-col">
      <h4 className="text-base font-semibold text-gray-900 flex items-center mb-6">
        <BarChart3 className="w-5 h-5 text-primary-500 mr-2" />
        Feature Importance Breakdown
      </h4>
      <div className="flex-1 w-full min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
            <XAxis type="number" hide />
            <YAxis 
              dataKey="name" 
              type="category" 
              axisLine={false} 
              tickLine={false}
              tick={{ fill: '#4B5563', fontSize: 13, fontWeight: 500 }}
            />
            <Tooltip content={<CustomTooltip />} cursor={{fill: '#F3F4F6'}} />
            <Bar 
              dataKey="value" 
              fill="#4F46E5" 
              radius={[0, 4, 4, 0]} 
              barSize={24}
              animationDuration={1500}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default FeatureImportanceChart;
