import { useParams, Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { Calendar, ArrowLeft } from 'lucide-react';
import { contentService } from '../../services/contentService';

export default function NewsDetailPage() {
  const { slug } = useParams();
  const { data, isLoading } = useQuery(['news', slug], () => contentService.getBySlug(slug));

  if (isLoading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  const article = data?.data?.content;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/news" className="inline-flex items-center text-primary-600 hover:text-primary-700 mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to News
        </Link>

        <article className="card">
          {article?.featured_image && (
            <img
              src={article.featured_image}
              alt={article.title}
              className="w-full h-96 object-cover rounded-lg mb-6"
            />
          )}

          <div className="flex items-center text-sm text-gray-500 mb-4">
            <Calendar className="w-4 h-4 mr-2" />
            {new Date(article?.created_at).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-6">{article?.title}</h1>

          <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: article?.body }} />
        </article>
      </div>
    </div>
  );
}
