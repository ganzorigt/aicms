import { useState, useEffect } from 'react';
import api from '../../api';

export default function BannerManager() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  const load = () => api.get('/admin/cms').then(r => setItems(r.data.banners));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (editing?.id) await api.put(`/admin/cms/banners/${editing.id}`, form);
    else await api.post('/admin/cms/banners', form);
    setEditing(null); setForm({}); load();
  };

  const del = async (id: number) => {
    if (!confirm('Устгах уу?')) return;
    await api.delete(`/admin/cms/banners/${id}`);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-white">Баннер удирдлага</h1>
        <button onClick={() => setEditing({})} className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">+ Шинэ баннер</button>
      </div>

      {editing !== null && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6 space-y-4">
          <h3 className="text-white font-semibold text-lg">{editing?.id ? 'Баннер засах' : 'Шинэ баннер'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Гарчиг" value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} />
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Байрлал (home/sidebar/footer)" value={form.position || 'home'} onChange={e => setForm({...form, position: e.target.value})} />
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Дэд гарчиг" value={form.subtitle || ''} onChange={e => setForm({...form, subtitle: e.target.value})} />
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Холбоос" value={form.link || ''} onChange={e => setForm({...form, link: e.target.value})} />
          </div>
          <div className="flex gap-3">
            <button onClick={save} className="bg-rose-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-rose-500">Хадгалах</button>
            <button onClick={() => { setEditing(null); setForm({}); }} className="bg-gray-700 text-gray-300 px-6 py-2 rounded-xl text-sm hover:bg-gray-600">Болих</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {items.map(b => (
          <div key={b.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between hover:border-gray-700 transition-colors">
            <div className="flex-1">
              <p className="text-white font-medium">{b.title}</p>
              <p className="text-gray-500 text-xs">{b.position} · {b.subtitle?.substring(0, 50)} · {b.is_active ? 'Идэвхтэй' : 'Идэвхгүй'}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { setEditing(b); setForm(b); }} className="text-rose-400 text-sm hover:underline px-2">Засах</button>
              <button onClick={() => del(b.id)} className="text-red-400 text-sm hover:underline px-2">Устгах</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-gray-600 text-center py-8">Баннер байхгүй</p>}
      </div>
    </div>
  );
}
