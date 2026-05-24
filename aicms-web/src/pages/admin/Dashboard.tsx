import { useState, useEffect } from 'react';
import api from '../../api';

export default function AdminDashboard() {
  const [summary, setSummary] = useState<any>(null);
  const [chart, setChart] = useState<any[]>([]);
  const [topPages, setTopPages] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [devices, setDevices] = useState<any[]>([]);
  const [recent, setRecent] = useState<any[]>([]);
  const [period, setPeriod] = useState('7');

  useEffect(() => {
    api.get('/admin/analytics/summary').then(r => setSummary(r.data.data));
    api.get(`/admin/analytics/chart?days=${period}`).then(r => setChart(r.data.data || []));
    api.get(`/admin/analytics/top-pages?days=30`).then(r => setTopPages(r.data.data || []));
    api.get(`/admin/analytics/countries?days=30`).then(r => setCountries(r.data.data || []));
    api.get('/admin/analytics/devices').then(r => setDevices(r.data.data || []));
    api.get('/admin/analytics/recent').then(r => setRecent(r.data.data || []));
  }, [period]);

  if (!summary) return <div className="text-center py-20 text-white">Уншиж байна...</div>;

  const maxVal = Math.max(...chart.map(c => c.views || 0), 1);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Хянах самбар</h1>
        <p className="text-gray-400 mt-1">Сайтын аналитик тойм</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {[
          { label: 'Нийт хандалт', value: (summary.total_views || 0).toLocaleString(), icon: '👁️', gradient: 'from-violet-500 to-purple-600' },
          { label: 'Өнөөдөр', value: summary.today_views || 0, icon: '📅', gradient: 'from-emerald-500 to-teal-500' },
          { label: '7 хоног', value: summary.week_views || 0, icon: '📊', gradient: 'from-blue-500 to-indigo-500' },
          { label: '30 хоног', value: summary.month_views || 0, icon: '📈', gradient: 'from-amber-500 to-orange-500' },
          { label: 'Хуудас', value: summary.unique_pages || 0, icon: '📄', gradient: 'from-rose-500 to-pink-500' },
          { label: 'Улс', value: summary.unique_countries || 0, icon: '🌍', gradient: 'from-cyan-500 to-blue-500' },
        ].map((s, i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-gray-700 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{s.icon}</span>
              <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${s.gradient}`} />
            </div>
            <div className="text-2xl font-bold text-white">{s.value}</div>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Chart + Countries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold text-lg">Хандалтын график</h2>
            <div className="flex gap-1">
              {['7', '14', '30'].map(p => (
                <button key={p} onClick={() => setPeriod(p)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${period === p ? 'bg-rose-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'}`}>
                  {p} хоног
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-end gap-1" style={{ height: 180 }}>
            {chart.length > 0 ? chart.map((c, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end" style={{ height: '100%' }}>
                <span className="text-[9px] text-gray-500 mb-1">{c.views || ''}</span>
                <div className="w-full bg-gradient-to-t from-rose-500 to-rose-400 rounded-t"
                  style={{ height: `${(c.views / maxVal) * 160}px`, minHeight: c.views > 0 ? 3 : 0 }}
                  title={`${c.date}: ${c.views} views`} />
                <span className="text-[9px] text-gray-600 mt-1">{c.date?.slice(5)}</span>
              </div>
            )) : <p className="text-gray-600 w-full text-center self-center">Өгөгдөл байхгүй</p>}
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold text-lg mb-4">Улсаар</h2>
          {countries.length > 0 ? (
            <div className="space-y-3">
              {countries.slice(0, 8).map((c, i) => {
                const max = Math.max(...countries.map(x => x.views));
                return (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-0.5">
                      <span className="text-gray-300 truncate">{c.country}</span>
                      <span className="text-gray-500">{c.views}</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full bg-gradient-to-r from-indigo-500 to-blue-400" style={{ width: `${(c.views / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <p className="text-gray-600 text-sm py-4">Мэдээлэл байхгүй</p>}
        </div>
      </div>

      {/* Top pages + Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold text-lg mb-4">Хамгийн их үзэлттэй хуудас</h2>
          {topPages.length > 0 ? (
            <div className="space-y-2">
              {topPages.slice(0, 8).map((p, i) => (
                <div key={i} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-800/50 last:border-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-gray-600 w-5">{i + 1}</span>
                    <div className="min-w-0">
                      <p className="text-gray-300 truncate">{p.page_title || p.url}</p>
                      <p className="text-xs text-gray-600 truncate">{p.url}</p>
                    </div>
                  </div>
                  <span className="text-rose-400 font-medium ml-3">{p.views}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-600 text-sm py-4">Мэдээлэл байхгүй</p>}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold text-lg mb-4">Төхөөрөмж</h2>
          {devices.length > 0 ? (
            <div className="flex items-center justify-center gap-8 py-4">
              {devices.map((d, i) => {
                const total = devices.reduce((s, x) => s + (x.views || 0), 0) || 1;
                const pct = Math.round((d.views / total) * 100);
                const icons: Record<string, string> = { desktop: '🖥️', mobile: '📱', tablet: '📋' };
                return (
                  <div key={i} className="text-center">
                    <span className="text-3xl">{icons[d.device] || '❓'}</span>
                    <p className="text-2xl font-bold text-white mt-2">{pct}%</p>
                    <p className="text-xs text-gray-500">{d.device}</p>
                  </div>
                );
              })}
            </div>
          ) : <p className="text-gray-600 text-sm py-4">Мэдээлэл байхгүй</p>}
        </div>
      </div>
    </div>
  );
}
