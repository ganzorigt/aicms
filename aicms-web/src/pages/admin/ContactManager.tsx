import { useState, useEffect } from 'react';
import api from '../../api';

export default function ContactManager() {
  const [messages, setMessages] = useState<any[]>([]);
  const [meta, setMeta] = useState<any>(null);
  const [viewing, setViewing] = useState<any>(null);
  const [page, setPage] = useState(1);

  const load = () => {
    api.get(`/admin/contacts?page=${page}`).then(r => {
      setMessages(r.data.data);
      setMeta(r.data.meta);
    });
  };

  useEffect(() => { load(); }, [page]);

  const markRead = async (id: number) => {
    await api.put(`/admin/contacts/${id}/read`);
    load();
  };

  const del = async (id: number) => {
    if (!confirm('Устгах уу?')) return;
    await api.delete(`/admin/contacts/${id}`);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Холбоо барих мессеж</h1>
          <p className="text-gray-400 text-sm mt-1">{meta?.total || 0} мессеж</p>
        </div>
      </div>

      {/* Detail view */}
      {viewing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold text-lg">{viewing.subject}</h3>
              <button onClick={() => setViewing(null)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Илгээгч:</span>
                <span className="text-white">{viewing.name} ({viewing.email})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Огноо:</span>
                <span className="text-gray-300">{new Date(viewing.created_at).toLocaleString()}</span>
              </div>
              <div className="bg-gray-800 rounded-xl p-4">
                <p className="text-gray-300 whitespace-pre-wrap">{viewing.message}</p>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => { markRead(viewing.id); setViewing({ ...viewing, is_read: true }); }}
                className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-sm hover:bg-indigo-500">Уншсан</button>
              <button onClick={() => { del(viewing.id); setViewing(null); }}
                className="flex-1 bg-gray-700 text-gray-300 py-2 rounded-lg text-sm hover:bg-gray-600">Устгах</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {messages.map(m => (
          <div key={m.id} onClick={() => { if (!m.is_read) markRead(m.id); setViewing(m); }}
            className={`bg-gray-900 border rounded-xl p-4 cursor-pointer hover:border-gray-700 transition-colors ${
              m.is_read ? 'border-gray-800' : 'border-indigo-500/30 bg-indigo-500/5'
            }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                {!m.is_read && <div className="w-2 h-2 bg-indigo-500 rounded-full flex-shrink-0" />}
                <div>
                  <p className="text-white font-medium truncate">{m.subject}</p>
                  <p className="text-xs text-gray-500">{m.name} · {m.email}</p>
                </div>
              </div>
              <span className="text-xs text-gray-600 flex-shrink-0 ml-4">{new Date(m.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="bg-gray-900 border border-dashed border-gray-700 rounded-2xl p-12 text-center">
            <span className="text-5xl">📬</span>
            <p className="text-gray-500 mt-4">Мессеж байхгүй</p>
          </div>
        )}
      </div>

      {meta && meta.last_page > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: meta.last_page }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className={`w-10 h-10 rounded-xl text-sm ${p === page ? 'bg-rose-600 text-white' : 'bg-gray-900 border border-gray-800 text-gray-400'}`}>
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
