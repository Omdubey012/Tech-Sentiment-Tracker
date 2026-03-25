"use client";

type Headline = {
  id: number;
  timestamp: string;
  ticker: string;
  headline: string;
  sentiment_score: number;
  source: string;
};

export default function HeadlineTable({ headlines }: { headlines: Headline[] }) {
  return (
    <div className="w-full overflow-hidden rounded-xl bg-slate-800/50 border border-slate-700/50 shadow-xl backdrop-blur-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="text-xs uppercase bg-slate-900/50 text-slate-400">
            <tr>
              <th className="px-6 py-4 font-semibold">Time</th>
              <th className="px-6 py-4 font-semibold">Ticker</th>
              <th className="px-6 py-4 font-semibold">Headline</th>
              <th className="px-6 py-4 font-semibold text-right">Sentiment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {headlines.slice(0, 15).map((item) => (
              <tr key={item.id} className="hover:bg-slate-700/20 transition-colors group">
                <td className="px-6 py-4 whitespace-nowrap text-slate-400">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="px-6 py-4 font-medium text-slate-200">
                  <span className="px-2.5 py-1 rounded-full text-xs bg-slate-700/50 border border-slate-600">
                    {item.ticker}
                  </span>
                </td>
                <td className="px-6 py-4 font-medium text-slate-200 group-hover:text-blue-400 transition-colors">
                  {item.headline.length > 50 ? item.headline.substring(0, 50) + "..." : item.headline}
                </td>
                <td className="px-6 py-4 text-right">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    item.sentiment_score > 0.2 ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : 
                    item.sentiment_score < -0.2 ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : 
                    "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                  }`}>
                    {item.sentiment_score.toFixed(2)}
                  </span>
                </td>
              </tr>
            ))}
            {headlines.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                  No headlines ingested yet. Agent A processing...
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
