import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Calendar, 
  ArrowRight, 
  Newspaper,
  Clock,
  User,
  Tag,
  Sparkles,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Search
} from 'lucide-react';
import { contentService } from '../../services/contentService';

export default function NewsPage() {
  const [filters, setFilters] = useState({ 
    page: 1, 
    limit: 9, 
    type: 'news', 
    published: true,
    search: ''
  });
  
  const { data, isLoading } = useQuery(['news', filters], () => contentService.getAll(filters));

  const handleSearch = (e) => {
    setFilters({ ...filters, search: e.target.value, page: 1 });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-br from-blue-600 via-cyan-600 to-teal-600">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute top-10 right-10 w-72 h-72 bg-yellow-400 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 left-10 w-96 h-96 bg-purple-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
            <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
            <span className="text-sm font-bold text-white">Latest Updates</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-black text-white mb-6">
            News &
            <br />
            <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
              Impact Stories
            </span>
          </h1>
          
          <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
            Stay informed about our latest activities, success stories, and community impact
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-8 flex-wrap">
            <div className="text-center">
              <div className="text-4xl font-black text-white mb-1">
                {data?.data?.pagination?.total || '50+'}
              </div>
              <div className="text-white/80 text-sm font-semibold">Articles</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black text-white mb-1">10K+</div>
              <div className="text-white/80 text-sm font-semibold">Readers</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black text-white mb-1">Weekly</div>
              <div className="text-white/80 text-sm font-semibold">Updates</div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Search Bar */}
        <div className="mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border-2 border-gray-100 dark:border-gray-700 p-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search news articles..."
                value={filters.search}
                onChange={handleSearch}
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-cyan-500 dark:focus:border-cyan-500 focus:ring-0 text-gray-900 dark:text-white placeholder-gray-500 transition-all"
              />
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <Newspaper className="w-5 h-5" />
          <span className="font-semibold">
            {data?.data?.pagination?.total || 0} articles found
          </span>
        </div>

        {/* News Grid */}
        {isLoading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-white dark:bg-gray-800 shadow-xl">
              <div className="w-6 h-6 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-lg font-bold text-gray-900 dark:text-white">Loading news...</span>
            </div>
          </div>
        ) : data?.data?.content?.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex flex-col items-center gap-4 px-8 py-12 rounded-3xl bg-white dark:bg-gray-800 shadow-xl border-2 border-gray-100 dark:border-gray-700">
              <div className="p-4 bg-gray-100 dark:bg-gray-900 rounded-2xl">
                <Newspaper className="w-12 h-12 text-gray-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No articles found</h3>
                <p className="text-gray-600 dark:text-gray-400">Try a different search term</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {data?.data?.content?.map((item, index) => (
                <Link 
                  key={item.id} 
                  to={`/news/${item.slug}`} 
                  className="group relative bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border-2 border-gray-100 dark:border-gray-700 hover:border-cyan-500 dark:hover:border-cyan-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {/* Image */}
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={item.featured_image || 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=600&h=400&fit=crop'}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                    
                    {/* Date Badge */}
                    <div className="absolute top-4 right-4">
                      <div className="px-4 py-2 rounded-full bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border border-white/20">
                        <span className="text-xs font-bold text-gray-900 dark:text-white">
                          {new Date(item.created_at).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Trending Badge (for first 3 items) */}
                    {index < 3 && (
                      <div className="absolute top-4 left-4">
                        <div className="px-3 py-1.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center gap-1">
                          <TrendingUp className="w-4 h-4 text-white" />
                          <span className="text-xs font-bold text-white">Trending</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Meta Info */}
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        5 min read
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                    
                    <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">
                      {item.excerpt}
                    </p>
                    
                    <div className="pt-4 border-t-2 border-gray-100 dark:border-gray-700 flex items-center justify-between">
                      <span className="text-sm font-bold text-cyan-600 dark:text-cyan-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors flex items-center gap-2">
                        Read More
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                      
                      {item.category && (
                        <span className="flex items-center gap-1 text-xs font-semibold text-gray-500 dark:text-gray-400">
                          <Tag className="w-3.5 h-3.5" />
                          {item.category}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {data?.data?.pagination && data.data.pagination.totalPages > 1 && (
              <div className="mt-12 flex justify-center items-center gap-2">
                <button
                  onClick={() => setFilters({ ...filters, page: Math.max(1, filters.page - 1) })}
                  disabled={filters.page === 1}
                  className="p-3 rounded-xl bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-cyan-500 dark:hover:border-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex gap-2">
                  {Array.from({ length: data.data.pagination.totalPages }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => setFilters({ ...filters, page })}
                        className={`w-12 h-12 rounded-xl font-bold transition-all hover:scale-105 ${
                          page === filters.page
                            ? 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg shadow-cyan-500/30'
                            : 'bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-cyan-500 dark:hover:border-cyan-500'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>

                <button
                  onClick={() => setFilters({ ...filters, page: Math.min(data.data.pagination.totalPages, filters.page + 1) })}
                  disabled={filters.page === data.data.pagination.totalPages}
                  className="p-3 rounded-xl bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-cyan-500 dark:hover:border-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}

        {/* Newsletter CTA */}
        <div className="mt-16 relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-cyan-600 to-teal-600 p-12 text-center">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
              <Newspaper className="w-5 h-5 text-white" />
              <span className="text-sm font-bold text-white">Stay Updated</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
              Never Miss an Update
            </h2>
            
            <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
              Subscribe to our newsletter and get the latest news and impact stories delivered to your inbox
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 rounded-2xl bg-white/10 backdrop-blur-sm border-2 border-white/20 text-white placeholder-white/60 focus:border-white focus:ring-0 transition-all"
              />
              <button className="px-8 py-4 rounded-2xl bg-white text-cyan-600 font-bold hover:bg-gray-100 transition-all hover:scale-105 shadow-xl">
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
