import { useState, useEffect } from 'react';
import api from '../../api';

type Tab = 'sliders' | 'banners' | 'menus' | 'settings';

export default function CmsManager() {
  const [tab, setTab] = useState<Tab>('sliders');
  const [cms, setCms] = useState<any>({ sliders: [], banners: [], menus: [], settings: [] });
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>({});

  const load = () => api.get('/admin/cms').then(r => setCms(r.data));

  useEffect(() => { load(); }, []);

  const reset = () => { setEditing(null); setForm({}); };

  const save = async (endpoint: string) => {
    if (editing) await api.put(`${endpoint}/${editing.id}`, form);
    else await api.post(endpoint, form);
    reset(); load();
  };

  const del = async (endpoint: string, id: number) => {
    if (!confirm('Устгах уу?')) return;
    await api.delete(`${endpoint}/${id}`);
    load();
  };

  const saveSettings = async () => {
    await api.put('/admin/cms/settings', form);
    reset(); load();
  };

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'sliders', label: 'Слайдер', icon: '🖼️' },
    { key: 'banners', label: 'Banner', icon: '📢' },
    { key: 'menus', label: 'Цэс', icon: '📋' },
    { key: 'settings', label: 'Тохиргоо', icon: '⚙️' },
  ];

  const renderSliders = () => (
    <div>
      <button onClick={() => setEditing({})} className="mb-4 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-indigo-500">+ Слайдер нэмэх</button>
      <div className="space-y-3">
        {cms.sliders.map((s: any) => (
          <div key={s.id} className="bg-gray-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-white font-medium">{s.title}</p>
              <p className="text-gray-500 text-xs">{s.subtitle}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setEditing(s); setForm(s); }} className="text-indigo-400 text-sm hover:underline">Засах</button>
              <button onClick={() => del('/admin/cms/sliders', s.id)} className="text-red-400 text-sm hover:underline">Устгах</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderBanners = () => (
    <div>
      <button onClick={() => setEditing({})} className="mb-4 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-indigo-500">+ Banner нэмэх</button>
      <div className="space-y-3">
        {cms.banners.map((b: any) => (
          <div key={b.id} className="bg-gray-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-white font-medium">{b.title}</p>
              <p className="text-gray-500 text-xs">{b.position} · {b.is_active ? 'Идэвхтэй' : 'Идэвхгүй'}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setEditing(b); setForm(b); }} className="text-indigo-400 text-sm hover:underline">Засах</button>
              <button onClick={() => del('/admin/cms/banners', b.id)} className="text-red-400 text-sm hover:underline">Устгах</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderMenus = () => (
    <div>
      <button onClick={() => setEditing({})} className="mb-4 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm hover:bg-indigo-500">+ Цэс нэмэх</button>
      <div className="space-y-3">
        {cms.menus.map((m: any) => (
          <div key={m.id} className="bg-gray-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-white font-medium">{m.label}</p>
              <p className="text-gray-500 text-xs">{m.url} · sort: {m.sort_order}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => { setEditing(m); setForm(m); }} className="text-indigo-400 text-sm hover:underline">Засах</button>
              <button onClick={() => del('/admin/cms/menus', m.id)} className="text-red-400 text-sm hover:underline">Устгах</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-4">
      {[
        { key: 'site_name', label: 'Сайтын нэр', type: 'text' },
        { key: 'commission_rate', label: 'Комисс (%)', type: 'text' },
        { key: 'site_logo', label: 'Лого URL', type: 'text' },
        { key: 'footer_description', label: 'Footer тайлбар', type: 'textarea' },
        { key: 'footer_copyright', label: 'Copyright текст', type: 'text' },
        { key: 'contact_email', label: 'Холбоо барих и-мэйл', type: 'text' },
        { key: 'contact_phone', label: 'Холбоо барих утас', type: 'text' },
        { key: 'contact_address', label: 'Хаяг', type: 'text' },
      ].map(s => (
        <div key={s.key}>
          <label className="block text-sm text-gray-400 mb-1">{s.label}</label>
          {s.type === 'textarea' ? (
            <textarea className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" rows={3}
              value={form[s.key] || cms.settings?.find((x: any) => x.key === s.key)?.value || ''}
              onChange={e => setForm({ ...form, [s.key]: e.target.value })} />
          ) : (
            <input className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none"
              value={form[s.key] || cms.settings?.find((x: any) => x.key === s.key)?.value || ''}
              onChange={e => setForm({ ...form, [s.key]: e.target.value })} />
          )}
        </div>
      ))}
      <button onClick={saveSettings} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-colors">
        Тохиргоо хадгалах
      </button>
    </div>
  );

  const renderForm = () => {
    if (!editing && tab === 'settings') return renderSettings();
    if (!editing) {
      if (tab === 'sliders') return renderSliders();
      if (tab === 'banners') return renderBanners();
      if (tab === 'menus') return renderMenus();
      return null;
    }

    if (editing && tab === 'sliders') return (
      <div className="bg-gray-800 rounded-xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-lg">{editing.id ? 'Слайдер засах' : 'Шинэ слайдер'}</h3>
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Гарчиг" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} />
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Дэд гарчиг" value={form.subtitle || ''} onChange={e => setForm({ ...form, subtitle: e.target.value })} />
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Зураг URL" value={form.image_url || ''} onChange={e => setForm({ ...form, image_url: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <input className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Товчны текст" value={form.button_text || ''} onChange={e => setForm({ ...form, button_text: e.target.value })} />
          <input className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Товчны холбоос" value={form.button_link || ''} onChange={e => setForm({ ...form, button_link: e.target.value })} />
        </div>
        <div className="flex gap-3">
          <button onClick={() => save('/admin/cms/sliders')} className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-indigo-500">Хадгалах</button>
          <button onClick={reset} className="bg-gray-700 text-gray-300 px-6 py-2 rounded-xl text-sm hover:bg-gray-600">Болих</button>
        </div>
      </div>
    );

    if (editing && tab === 'banners') return (
      <div className="bg-gray-800 rounded-xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-lg">{editing.id ? 'Banner засах' : 'Шинэ banner'}</h3>
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Гарчиг" value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} />
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Дэд гарчиг" value={form.subtitle || ''} onChange={e => setForm({ ...form, subtitle: e.target.value })} />
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Зураг URL" value={form.image_url || ''} onChange={e => setForm({ ...form, image_url: e.target.value })} />
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Холбоос" value={form.link || ''} onChange={e => setForm({ ...form, link: e.target.value })} />
        <div className="flex gap-3">
          <button onClick={() => save('/admin/cms/banners')} className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-indigo-500">Хадгалах</button>
          <button onClick={reset} className="bg-gray-700 text-gray-300 px-6 py-2 rounded-xl text-sm hover:bg-gray-600">Болих</button>
        </div>
      </div>
    );

    if (editing && tab === 'menus') return (
      <div className="bg-gray-800 rounded-xl p-6 space-y-4">
        <h3 className="text-white font-semibold text-lg">{editing.id ? 'Цэс засах' : 'Шинэ цэс'}</h3>
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Нэр" value={form.label || ''} onChange={e => setForm({ ...form, label: e.target.value })} />
        <input className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="URL" value={form.url || ''} onChange={e => setForm({ ...form, url: e.target.value })} />
        <select className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none"
          value={form.parent_id || ''} onChange={e => setForm({ ...form, parent_id: e.target.value ? Number(e.target.value) : null })}>
          <option value="">-- Үндсэн цэс --</option>
          {cms.menus.filter((m: any) => m.id !== editing?.id).map((m: any) => (
            <option key={m.id} value={m.id}>{m.label}</option>
          ))}
        </select>
        <input type="number" className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:outline-none" placeholder="Дараалал" value={form.sort_order || 0} onChange={e => setForm({ ...form, sort_order: e.target.value })} />
        <div className="flex gap-3">
          <button onClick={() => save('/admin/cms/menus')} className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm hover:bg-indigo-500">Хадгалах</button>
          <button onClick={reset} className="bg-gray-700 text-gray-300 px-6 py-2 rounded-xl text-sm hover:bg-gray-600">Болих</button>
        </div>
      </div>
    );

    return null;
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Агуулга удирдлага</h1>

      <div className="flex gap-2 mb-6">
        {tabs.map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); reset(); }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-colors ${tab === t.key ? 'bg-rose-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {renderForm()}
    </div>
  );
}
