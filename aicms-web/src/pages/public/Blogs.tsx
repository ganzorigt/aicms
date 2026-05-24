import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api';

export default function Blogs({ filter }: { filter?: string }) {
  const { slug } = useParams<{ slug?: string }>();
  const categorySlug = filter || (slug ? `/${slug}` : '');
  const [blogs, setBlogs] = useState<any[]>([]);

  useEffect(() => {
    const params = categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : '';
    api.get(`/blogs${params}`).then(r => setBlogs(r.data.data));
  }, [categorySlug]);

  const title = categorySlug ? categorySlug.replace(/\//g, '') : 'Бүгд';

  const isPage = slug && blogs.length === 1 && !blogs[0].excerpt;

  if (isPage) {
    const page = blogs[0];
    return (
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">{page.title}</h1>
        {page.thumbnail && (
          <img src={page.thumbnail} alt={page.title} className="w-full rounded-2xl mb-8 object-cover max-h-96" />
        )}
        <div className="prose prose-lg max-w-none overflow-x-auto break-words prose-headings:text-gray-900 prose-p:text-gray-700 prose-a:text-indigo-600" dangerouslySetInnerHTML={{ __html: page.content }} />
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 capitalize">{title}</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {blogs.map(b => (
          <Link key={b.id} to={`/blogs/${b.slug}`} className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex">
            {b.thumbnail && (
              <div className="w-48 flex-shrink-0 overflow-hidden">
                <img src={b.thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
            )}
            <div className="p-6 flex flex-col justify-between flex-1">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {b.category && <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">{b.category}</span>}
                  <span className="text-xs text-gray-400">{new Date(b.created_at).toLocaleDateString()}</span>
                </div>
                <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2 mb-2">{b.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{b.excerpt || (b.content || '').replace(/<[^>]*>/g, '').substring(0, 120)}</p>
              </div>
              <span className="inline-flex items-center gap-1 mt-4 text-indigo-600 text-sm font-medium group-hover:translate-x-1 transition-transform">Цааш унших <span>→</span></span>
            </div>
          </Link>
        ))}
      </div>
      {blogs.length === 0 && <p className="text-center text-gray-400 py-12">Мэдээ байхгүй</p>}
    </div>
  );
}
