import { useState, useEffect } from 'react';
import api from '../../api';

const defaultMenu = [
  { id: 'dashboard', label: 'Хянах самбар', to: '/admin', icon: '📊', end: true, group: 'Үндсэн' },
  { id: 'menus', label: 'Цэс', to: '/admin/cms/menus', icon: '📋', group: 'Агуулга' },
  { id: 'categories', label: 'Категори', to: '/admin/categories', icon: '📁', group: 'Агуулга' },
  { id: 'blogs', label: 'Мэдээ', to: '/admin/blogs', icon: '📝', group: 'Агуулга' },
  { id: 'contacts', label: 'Ирсэн и-мэйл', to: '/admin/contacts', icon: '📬', group: 'Агуулга' },
  { id: 'sliders', label: 'Слайдер', to: '/admin/cms/sliders', icon: '🖼️', group: 'Агуулга' },
  { id: 'banners', label: 'Баннер', to: '/admin/cms/banners', icon: '📢', group: 'Агуулга' },
  { id: 'users', label: 'Админ хэрэглэгч', to: '/admin/users', icon: '👥', group: 'Удирдлага' },
  { id: 'settings', label: 'Сайтын тохиргоо', to: '/admin/cms/settings', icon: '⚙️', group: 'Тохиргоо' },
  { id: 'admin-menus', label: 'Админ цэс эрэмбэлэх', to: '/admin/menus-order', icon: '🔧', group: 'Тохиргоо' },
];

export default function AdminMenuManager() {
  const [items, setItems] = useState<any[]>(defaultMenu);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/admin/cms').then(r => {
      const s = r.data.settings?.find((x: any) => x.key === 'admin_menu');
      if (s?.value) {
        try {
          const saved = JSON.parse(s.value);
          // Merge with defaults to preserve new items
          const merged = defaultMenu.map(d => {
            const found = saved.find((x: any) => x.id === d.id);
            return found ? { ...d, ...found } : d;
          });
          setItems(merged.sort((a: any, b: any) => (a.order ?? 99) - (b.order ?? 99)));
        } catch { /* use defaults */ }
      }
    });
  }, []);

  const save = async () => {
    const data = items.map((item, i) => ({ ...item, order: i }));
    await api.put('/admin/cms/settings', { admin_menu: JSON.stringify(data) });
    setMsg('Хадгалагдлаа');
    setTimeout(() => setMsg(''), 3000);
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newItems = [...items];
    [newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]];
    setItems(newItems);
  };

  const moveDown = (index: number) => {
    if (index === items.length - 1) return;
    const newItems = [...items];
    [newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]];
    setItems(newItems);
  };

  const toggleVisible = (id: string) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, hidden: !item.hidden } : item
    ));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Админ цэс эрэмбэлэх</h1>
          <p className="text-gray-400 text-sm mt-1">Зүүн талын цэсний дараалал, харагдах байдлыг тохируулах</p>
        </div>
        <button onClick={save} className="bg-rose-600 hover:bg-rose-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          💾 Хадгалах
        </button>
      </div>

      {msg && <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl mb-6">{msg}</div>}

      {/* Group headers */}
      {['Үндсэн', 'Агуулга', 'Удирдлага', 'Тохиргоо'].map(group => {
        const groupItems = items.filter(i => i.group === group);
        if (groupItems.length === 0) return null;
        return (
          <div key={group} className="mb-6">
            <h3 className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2 px-4">{group}</h3>
            <div className="space-y-1">
              {groupItems.map((item, i) => {
                const globalIndex = items.indexOf(item);
                return (
                  <div key={item.id} className={`flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-xl px-4 py-3 ${item.hidden ? 'opacity-40' : ''}`}>
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveUp(globalIndex)} className="text-gray-600 hover:text-white leading-none text-xs">▲</button>
                      <button onClick={() => moveDown(globalIndex)} className="text-gray-600 hover:text-white leading-none text-xs">▼</button>
                    </div>
                    <span className="text-lg">{item.icon}</span>
                    <span className="text-white text-sm flex-1">{item.label}</span>
                    <span className="text-xs text-gray-600">{item.to}</span>
                    <button onClick={() => toggleVisible(item.id)}
                      className={`text-xs px-2 py-1 rounded-lg transition-colors ${item.hidden ? 'bg-gray-700 text-gray-400' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                      {item.hidden ? 'Нуугдсан' : 'Харагддаг'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
