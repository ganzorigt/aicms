import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import api from '../api';

const defaultMenuGroups = [
  {
    label: 'Үндсэн',
    items: [
      { id: 'dashboard', to: '/admin', icon: '📊', label: 'Хянах самбар', end: true },
    ],
  },
  {
    label: 'Агуулга',
    items: [
      { id: 'menus', to: '/admin/cms/menus', icon: '📋', label: 'Цэс' },
      { id: 'blogs', to: '/admin/blogs', icon: '📝', label: 'Мэдээ' },
      { id: 'contacts', to: '/admin/contacts', icon: '📬', label: 'Ирсэн и-мэйл' },
      { id: 'sliders', to: '/admin/cms/sliders', icon: '🖼️', label: 'Слайдер' },
      { id: 'banners', to: '/admin/cms/banners', icon: '📢', label: 'Баннер' },
      { id: 'categories', to: '/admin/categories', icon: '📁', label: 'Категори' },
    ],
  },
  {
    label: 'Удирдлага',
    items: [
      { id: 'users', to: '/admin/users', icon: '👥', label: 'Админ хэрэглэгч' },
    ],
  },
  {
    label: 'Тохиргоо',
    items: [
      { id: 'settings', to: '/admin/cms/settings', icon: '⚙️', label: 'Сайтын тохиргоо' },
      { id: 'admin-menus', to: '/admin/menus-order', icon: '🔧', label: 'Админ цэс эрэмбэлэх' },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [menuGroups, setMenuGroups] = useState(defaultMenuGroups);

  useEffect(() => {
    api.get('/admin/cms').then(r => {
      const s = r.data.settings?.find((x: any) => x.key === 'admin_menu');
      if (s?.value) {
        try {
          const saved = JSON.parse(s.value);
          const merged = defaultMenuGroups.map(group => ({
            ...group,
            items: group.items
              .map(item => {
                const found = saved.find((x: any) => x.id === item.id);
                return found?.hidden ? null : item;
              })
              .filter(Boolean)
              .sort((a: any, b: any) => {
                const aOrder = saved.find((x: any) => x.id === a.id)?.order ?? 99;
                const bOrder = saved.find((x: any) => x.id === b.id)?.order ?? 99;
                return aOrder - bOrder;
              }),
          }));
          setMenuGroups(merged);
        } catch { /* use defaults */ }
      }
    });
  }, []);

  return (
    <div className="min-h-screen flex bg-gray-950">
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col fixed inset-y-0 overflow-y-auto">
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛡️</span>
            <span className="text-lg font-bold text-white">AiCMS</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Admin Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-6">
          {menuGroups.map((group) => (
            <div key={group.label}>
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2 px-4">{group.label}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/20'
                          : 'text-gray-400 hover:text-white hover:bg-gray-800'
                      }`
                    }
                  >
                    <span className="text-base">{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-9 h-9 bg-gradient-to-br from-rose-500 to-pink-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">A</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-500">Админ</p>
            </div>
            <button onClick={logout} className="text-gray-500 hover:text-red-400 text-xl">⏻</button>
          </div>
        </div>
      </aside>
      <main className="flex-1 ml-64">
        <div className="min-h-screen bg-gray-950 p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
