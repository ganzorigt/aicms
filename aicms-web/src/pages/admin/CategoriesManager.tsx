import { useState, useEffect } from 'react';
import api from '../../api';

export default function CategoriesManager() {
  const [categories, setCategories] = useState<any[]>([]);
  const [allCategories, setAllCategories] = useState<any[]>([]);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: '', icon: '📁', parent_id: '' });
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/admin/categories').then(r => setCategories(r.data.data || []));
    api.get('/admin/categories-all').then(r => setAllCategories(r.data.data || []));
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.name.trim()) { setMsg('Нэр оруулна уу'); return; }
    try {
      if (editing?.id) {
        await api.put(`/admin/categories/${editing.id}`, form);
      } else {
        await api.post('/admin/categories', form);
      }
      setMsg('Хадгалагдлаа');
      setEditing(null);
      setForm({ name: '', icon: '📁', parent_id: '' });
      load();
      setTimeout(() => setMsg(''), 3000);
    } catch (e: any) {
      setMsg(e.response?.data?.message || 'Алдаа');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const del = async (id: number) => {
    if (!confirm('Энэ категорийг устгах уу?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      load();
    } catch (e: any) {
      setMsg(e.response?.data?.message || 'Алдаа');
      setTimeout(() => setMsg(''), 3000);
    }
  };

  const startEdit = (c: any) => {
    setEditing(c);
    setForm({ name: c.name, icon: c.icon || '📁', parent_id: c.parent_id || '' });
  };

  const startNew = (parentId?: number | null) => {
    setEditing({});
    setForm({ name: '', icon: '📁', parent_id: parentId ? String(parentId) : '' });
  };

  const renderCategory = (cat: any, depth: number = 0) => (
    <div key={cat.id}>
      <div className="flex items-center justify-between bg-gray-800/50 rounded-lg px-4 py-3" style={{ marginLeft: depth * 24 }}>
        <div className="flex items-center gap-3">
          <span className="text-lg">{cat.icon || '📁'}</span>
          <div>
            <p className="text-sm font-medium text-white">{cat.name}</p>
            <p className="text-[10px] text-gray-500">{cat.slug} · Дэд: {cat.children?.length || 0}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => startNew(cat.id)} className="text-xs text-emerald-400 hover:text-emerald-300">+ Дэд</button>
          <button onClick={() => startEdit(cat)} className="text-xs text-indigo-400 hover:text-indigo-300">Засах</button>
          <button onClick={() => del(cat.id)} className="text-xs text-red-400 hover:text-red-300">Устгах</button>
        </div>
      </div>
      {cat.children?.map((child: any) => renderCategory(child, depth + 1))}
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Категори удирдлага</h1>
          <p className="text-gray-400 text-sm mt-1">Сургалтын категориудыг нэмэх, засах, устгах</p>
        </div>
        <button onClick={() => startNew(null)} className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          + Шинэ категори
        </button>
      </div>

      {msg && (
        <div className={`p-4 rounded-xl mb-6 text-sm ${msg.includes('Алдаа') || msg.includes('сургалт') ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'}`}>
          {msg}
        </div>
      )}

      {editing !== null && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6 space-y-4">
          <h3 className="text-white font-semibold text-lg">{editing?.id ? 'Категори засах' : 'Шинэ категори'}</h3>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Нэр</label>
            <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Жишээ: Програмчлал" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Дүрс (emoji)</label>
            <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
              value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })}
              placeholder="💻" />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Эх категори</label>
            <select className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-rose-500 focus:outline-none"
              value={form.parent_id} onChange={e => setForm({ ...form, parent_id: e.target.value })}>
              <option value="">-- Үндсэн категори --</option>
              {allCategories.filter((c: any) => c.id !== editing?.id).map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3">
            <button onClick={save} className="bg-rose-600 text-white px-5 py-2 rounded-xl text-sm hover:bg-rose-500">Хадгалах</button>
            <button onClick={() => { setEditing(null); setForm({ name: '', icon: '📁', parent_id: '' }); }}
              className="bg-gray-700 text-gray-300 px-5 py-2 rounded-xl text-sm hover:bg-gray-600">Болих</button>
          </div>
        </div>
      )}

      <div className="space-y-1">
        {categories.map(cat => renderCategory(cat, 0))}
        {categories.length === 0 && (
          <div className="bg-gray-900 border border-dashed border-gray-700 rounded-2xl p-12 text-center">
            <span className="text-5xl">📁</span>
            <p className="text-gray-500 mt-4">Категори байхгүй. Шинээр үүсгэнэ үү.</p>
          </div>
        )}
      </div>
    </div>
  );
}
