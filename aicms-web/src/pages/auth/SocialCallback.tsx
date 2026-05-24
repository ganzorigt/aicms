import { useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';

export default function SocialCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const status = searchParams.get('status');
  const token = searchParams.get('token');
  const user = searchParams.get('user');

  useEffect(() => {
    if (status === 'success' && token && user) {
      try {
        const userData = JSON.parse(user);
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));

        if (userData.role === 'admin') navigate('/admin', { replace: true });
        else if (userData.role === 'teacher') navigate('/teacher', { replace: true });
        else navigate('/student', { replace: true });
      } catch {
        // fall through to error state
      }
    }
  }, [status, token, user, navigate]);

  if (status === 'success') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Нэвтэрч байна...</p>
        </div>
      </div>
    );
  }

  const errorMessages: Record<string, string> = {
    social_auth_failed: 'Social нэвтрэлт амжилтгүй боллоо',
    account_deactivated: 'Таны бүртгэл идэвхгүй байна',
  };

  const message = errorMessages[status || ''] || 'Нэвтрэхэд алдаа гарлаа';

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">⚠️</div>
          <h1 className="text-3xl font-bold text-gray-800">Алдаа</h1>
          <p className="text-gray-500 mt-2">{message}</p>
        </div>
        <div className="text-center">
          <Link
            to="/login"
            className="inline-block bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-violet-700 transition-all shadow-lg shadow-indigo-600/25"
          >
            ← Нэвтрэх хуудас руу
          </Link>
        </div>
      </div>
    </div>
  );
}
