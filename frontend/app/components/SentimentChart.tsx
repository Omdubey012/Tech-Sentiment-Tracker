"use client";

import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from "recharts";

type Headline = {
  id: number;
  timestamp: string;
  ticker: string;
  sentiment_score: number;
};

export default function SentimentChart({ headlines }: { headlines: Headline[] }) {
  const data = useMemo(() => {
    if (!headlines || headlines.length === 0) return [];
    
    // Sort chronological
    const sorted = [...headlines].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    const timeMap = new Map<string, any>();
    
    sorted.forEach((h) => {
      const timeStr = new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      if (!timeMap.has(timeStr)) {
        timeMap.set(timeStr, { time: timeStr });
      }
      const entry = timeMap.get(timeStr);
      entry[h.ticker.replace('$', '')] = h.sentiment_score;
    });
    
    return Array.from(timeMap.values());
  }, [headlines]);

  if (data.length === 0) {
    return (
      <div className="h-[400px] w-full flex items-center justify-center rounded-xl bg-slate-800/50 border border-slate-700/50 backdrop-blur-sm">
        <p className="text-slate-500 animate-pulse">Awaiting data...</p>
      </div>
    );
  }

  return (
    <div className="h-[450px] w-full p-6 rounded-xl bg-slate-800/50 border border-slate-700/50 shadow-xl backdrop-blur-sm">
      <h3 className="text-lg font-medium text-slate-200 mb-6">Sentiment Trajectories</h3>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="time" 
            stroke="#94a3b8" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            domain={[-1, 1]} 
            stroke="#94a3b8" 
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => val.toFixed(1)}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
            itemStyle={{ color: '#e2e8f0' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Line 
            type="monotone" 
            dataKey="GOOGL" 
            stroke="#3b82f6" 
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2 }}
            activeDot={{ r: 8, strokeWidth: 0 }}
            connectNulls
          />
          <Line 
            type="monotone" 
            dataKey="NVDA" 
            stroke="#10b981" 
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2 }}
            activeDot={{ r: 8, strokeWidth: 0 }}
            connectNulls
          />
          <Line 
            type="monotone" 
            dataKey="TSLA" 
            stroke="#f43f5e" 
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2 }}
            activeDot={{ r: 8, strokeWidth: 0 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
