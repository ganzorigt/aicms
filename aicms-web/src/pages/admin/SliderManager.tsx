import { useState, useEffect } from 'react';
import api from '../../api';

export default function SliderManager() {
  const [items, setItems] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  const load = () => api.get('/admin/cms').then(r => setItems(r.data.sliders));
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (editing?.id) await api.put(`/admin/cms/sliders/${editing.id}`, form);
    else await api.post('/admin/cms/sliders', form);
    setEditing(null); setForm({}); load();
  };

  const del = async (id: number) => {
    if (!confirm('Устгах уу?')) return;
    await api.delete(`/admin/cms/sliders/${id}`);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-white">Слайдер удирдлага</h1>
        <button onClick={() => setEditing({})} className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors">+ Шинэ слайд</button>
      </div>

      {editing !== null && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6 space-y-4">
          <h3 className="text-white font-semibold text-lg">{editing?.id ? 'Слайд засах' : 'Шинэ слайд'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Гарчиг" value={form.title || ''} onChange={e => setForm({...form, title: e.target.value})} />
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Дэд гарчиг" value={form.subtitle || ''} onChange={e => setForm({...form, subtitle: e.target.value})} />
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Зураг URL" value={form.image_url || ''} onChange={e => setForm({...form, image_url: e.target.value})} />
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Товчны текст" value={form.button_text || ''} onChange={e => setForm({...form, button_text: e.target.value})} />
            <input className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none" placeholder="Товчны холбоос" value={form.button_link || ''} onChange={e => setForm({...form, button_link: e.target.value})} />
          </div>
          <div className="flex gap-3">
            <button onClick={save} className="bg-rose-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-rose-500">Хадгалах</button>
            <button onClick={() => { setEditing(null); setForm({}); }} className="bg-gray-700 text-gray-300 px-6 py-2 rounded-xl text-sm hover:bg-gray-600">Болих</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {items.map(s => (
          <div key={s.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between hover:border-gray-700 transition-colors">
            <div className="flex-1">
              <p className="text-white font-medium">{s.title}</p>
              <p className="text-gray-500 text-xs">{s.subtitle} · {s.button_text ? `Товч: ${s.button_text}` : 'Товчгүй'} · #{s.sort_order}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${s.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-500/10 text-gray-500'}`}>{s.is_active ? 'Идэвхтэй' : 'Идэвхгүй'}</span>
              <button onClick={() => { setEditing(s); setForm(s); }} className="text-rose-400 text-sm hover:underline px-2">Засах</button>
              <button onClick={() => del(s.id)} className="text-red-400 text-sm hover:underline px-2">Устгах</button>
            </div>
          </div>
        ))}
        {items.length === 0 && <p className="text-gray-600 text-center py-8">Слайдер байхгүй</p>}
      </div>
    </div>
  );
}
