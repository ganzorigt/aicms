import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api';

export default function BlogDetail({ isPage }: { isPage?: boolean }) {
  const { slug } = useParams();
  const [blog, setBlog] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    api.get(`/blogs/${slug}`).then(r => setBlog(r.data.data)).catch(() => setBlog(null)).finally(() => setLoading(false));
  }, [slug]);

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center bg-gray-950">
      <div className="w-8 h-8 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!blog) return (
    <div className="min-h-[70vh] flex items-center justify-center bg-gray-950">
      <div className="text-center">
        <div className="text-8xl mb-6">📄</div>
        <h1 className="text-4xl font-bold text-white mb-3">Хуудас олдсонгүй</h1>
        <p className="text-gray-400 text-lg mb-8">Энэ хуудас одоогоор бэлэн биш байна.</p>
        <Link to="/" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors">← Нүүр хуудас</Link>
      </div>
    </div>
  );

  const hasExcerpt = !!blog.excerpt;
  const showContent = !hasExcerpt || expanded;

  return (
    <div className="bg-gray-950 min-h-[70vh]">
      <div className="max-w-4xl mx-auto px-4 py-20">
        {blog.thumbnail && <img src={blog.thumbnail} alt="" className="w-full h-64 object-cover rounded-2xl mb-10" />}
        <h1 className="text-4xl font-bold text-white mb-6">{blog.title}</h1>

        {hasExcerpt && <p className="text-lg text-gray-300 leading-relaxed mb-6">{blog.excerpt}</p>}

        {hasExcerpt && !expanded && (
          <button onClick={() => setExpanded(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-colors mb-8">
            Дэлгэрэнгүй унших →
          </button>
        )}

        {showContent && (
          <div className="text-gray-300 leading-relaxed break-words [&_img]:max-w-full [&_img]:rounded-xl [&_pre]:overflow-x-auto [&_table]:block [&_table]:overflow-x-auto
            [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-white [&_h1]:mb-4
            [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_h2]:mb-3
            [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-200 [&_h3]:mb-2
            [&_p]:text-sm [&_p]:mb-3 [&_p]:leading-relaxed
            [&_ul]:text-sm [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3
            [&_ol]:text-sm [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3
            [&_li]:mb-1 [&_a]:text-indigo-400 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-indigo-500 [&_blockquote]:pl-4 [&_blockquote]:text-gray-400 [&_blockquote]:italic"
            dangerouslySetInnerHTML={{ __html: blog.content }} />
        )}

        {!isPage && (
          <Link to="/blogs" className="text-indigo-400 hover:text-indigo-300 text-sm mt-12 inline-block">← Мэдээ рүү буцах</Link>
        )}
      </div>
    </div>
  );
}
