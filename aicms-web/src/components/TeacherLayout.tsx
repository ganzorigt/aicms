import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/teacher', icon: '📊', label: 'Хянах самбар', end: true },
  { to: '/teacher/courses/new', icon: '➕', label: 'Шинэ сургалт' },
  { to: '/teacher/courses', icon: '📚', label: 'Миний сургалтууд', end: true },
  { to: '/teacher/earnings', icon: '💰', label: 'Орлого' },
  { to: '/teacher/assessments', icon: '📋', label: 'Үнэлгээ' },
  { to: '/teacher/quizzes', icon: '📝', label: 'Тест' },
  { to: '/teacher/coupons', icon: '🎫', label: 'Купон' },
  { to: '/teacher/profile', icon: '👤', label: 'Профайл' },
];

export default function TeacherLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex bg-gray-950">
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col fixed inset-y-0">
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">📚</span>
            <span className="text-lg font-bold text-white">TeachEarn</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Teacher Dashboard</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-sm">
              {user?.name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-gray-500">Багш</p>
            </div>
            <button onClick={logout} className="text-gray-500 hover:text-red-400 text-xl" title="Гарах">⏻</button>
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
