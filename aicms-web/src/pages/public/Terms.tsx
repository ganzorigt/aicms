import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';

export default function Terms() {
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/settings/terms_of_service').then(r => {
      setContent(r.data.value);
    }).catch(() => {
      setContent(null);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-[80vh] py-12">
      <div className="max-w-3xl mx-auto px-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-6 h-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : content ? (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Үйлчилгээний нөхцөл</h1>
              <p className="text-gray-500">TeachEarn платформын үйлчилгээний нөхцөл</p>
            </div>
            <div
              className="prose prose-gray max-w-none [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-800 [&_h2]:mt-8 [&_h2]:mb-4 [&_p]:text-gray-600 [&_p]:leading-relaxed [&_ul]:text-gray-600 [&_a]:text-indigo-600"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-4xl mb-4">📄</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Үйлчилгээний нөхцөл</h1>
            <p className="text-gray-500">Үйлчилгээний нөхцөл одоогоор оруулаагүй байна.</p>
          </div>
        )}
        <div className="mt-12 pt-6 border-t border-gray-200 text-center">
          <Link to="/" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">← Нүүр хуудас руу</Link>
        </div>
      </div>
    </div>
  );
}
