import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function StudentLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-indigo-50">
      <nav className="bg-white/80 backdrop-blur border-b border-violet-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-14">
          <div className="flex items-center gap-1">
            <span className="text-xl">🎓</span>
            <span className="font-bold text-violet-700">TeachEarn</span>
          </div>
          <div className="flex items-center gap-6">
            <NavLink to="/student" end className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-violet-700' : 'text-gray-500 hover:text-gray-700'}`}>Хянах самбар</NavLink>
            <NavLink to="/student/wishlist" className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-violet-700' : 'text-gray-500 hover:text-gray-700'}`}>Хадгалсан</NavLink>
            <NavLink to="/student/certificates" className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-violet-700' : 'text-gray-500 hover:text-gray-700'}`}>Гэрчилгээ</NavLink>
            <NavLink to="/student/profile" className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-violet-700' : 'text-gray-500 hover:text-gray-700'}`}>Профайл</NavLink>
            <NavLink to="/courses" className="text-sm text-gray-500 hover:text-gray-700">Сургалтууд</NavLink>
            <div className="flex items-center gap-3 pl-4 border-l">
              <div className="w-8 h-8 bg-gradient-to-br from-violet-400 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                {user?.name?.[0]}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">{user?.name}</p>
                <p className="text-xs text-gray-400">Суралцагч</p>
              </div>
              <button onClick={logout} className="text-xs text-gray-400 hover:text-red-500 ml-2">Гарах</button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
