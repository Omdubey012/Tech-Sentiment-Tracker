"use client";

import { useEffect, useState } from "react";
import SentimentChart from "./components/SentimentChart";
import HeadlineTable from "./components/HeadlineTable";
import { Activity } from "lucide-react";

export default function Dashboard() {
  const [headlines, setHeadlines] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const resSent = await fetch("http://localhost:8000/sentiment?hours_ago=24");
      const sentData = await resSent.json();
      setHeadlines(sentData);

      const resStats = await fetch("http://localhost:8000/stats?hours_ago=24");
      const statsData = await resStats.json();
      setStats(statsData);
    } catch (e) {
      console.error("Failed to fetch data", e);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen p-8 lg:p-12 relative overflow-hidden text-slate-50">
      {/* Background gradients for premium feel */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500 to-transparent blur-3xl rounded-full mix-blend-screen" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10 space-y-8">
        
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-indigo-500/20 p-2 rounded-lg border border-indigo-500/30">
                <Activity className="w-6 h-6 text-indigo-400" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                Tech Sentiment Tracker
              </h1>
            </div>
            <p className="text-slate-400">Real-time AI-driven analysis of global financial news</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 backdrop-blur-sm">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <span className="text-sm font-medium text-emerald-400">Agent A Scraper Active</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/50 rounded-full border border-slate-700 backdrop-blur-sm">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
              <span className="text-sm font-medium text-blue-400">Polling every 30s</span>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {["$GOOGL", "$NVDA", "$TSLA"].map(ticker => {
            const stat = stats.find((s: any) => s.ticker === ticker);
            const avg = stat ? stat.average_sentiment : 0;
            const count = stat ? stat.count : 0;
            const colorClass = avg > 0.1 ? "text-emerald-400" : avg < -0.1 ? "text-rose-400" : "text-slate-300";
            
            return (
              <div key={ticker} className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-6 backdrop-blur-sm flex flex-col justify-between hover:bg-slate-800/60 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-xl font-bold">{ticker}</h2>
                  <span className="text-xs font-semibold px-2 py-1 bg-slate-700 rounded-full text-slate-300 border border-slate-600">
                    {count} articles
                  </span>
                </div>
                <div className="mt-2">
                  <p className="text-sm text-slate-400 mb-1">Avg Sentiment (24h)</p>
                  <p className={`text-4xl font-light tracking-tight ${colorClass}`}>
                    {avg > 0 ? "+" : ""}{avg.toFixed(2)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts & Table */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <SentimentChart headlines={headlines} />
          </div>
          <div className="lg:col-span-1 h-[450px]">
            <div className="h-full flex flex-col pt-2">
              <h3 className="text-lg font-medium text-slate-200 mb-4 px-1">Raw News Headines</h3>
              <div className="flex-1 overflow-auto rounded-xl">
                 <HeadlineTable headlines={headlines} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
