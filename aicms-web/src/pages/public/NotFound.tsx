import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-950">
      <div className="text-center">
        <div className="text-8xl mb-6">🔍</div>
        <h1 className="text-4xl font-bold text-white mb-3">Хуудас олдсонгүй</h1>
        <p className="text-gray-400 text-lg mb-8">Уучлаарай, таны хайсан хуудас байхгүй эсвэл нүүгдсэн байна.</p>
        <div className="flex gap-4 justify-center">
          <Link to="/" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors">
            ← Нүүр хуудас
          </Link>
          <Link to="/contact" className="border border-gray-700 text-gray-300 hover:bg-gray-800 px-6 py-3 rounded-xl font-semibold transition-colors">
            Холбоо барих
          </Link>
        </div>
      </div>
    </div>
  );
}
