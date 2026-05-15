import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  Search, 
  Filter, 
  Heart, 
  Calendar, 
  MapPin, 
  Sparkles,
  Users,
  Baby,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { childrenService } from '../../services/childrenService';

export default function ChildrenPage() {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12,
    status: 'active',
    search: '',
    gender: '',
    minAge: '',
    maxAge: '',
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading } = useQuery(['children', filters], () =>
    childrenService.getAll(filters)
  );

  const handleSearch = (e) => {
    setFilters({ ...filters, search: e.target.value, page: 1 });
  };

  const clearFilters = () => {
    setFilters({
      page: 1,
      limit: 12,
      status: 'active',
      search: '',
      gender: '',
      minAge: '',
      maxAge: '',
    });
  };

  const activeFiltersCount = [filters.gender, filters.minAge, filters.maxAge].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-gradient-to-br from-pink-600 via-purple-600 to-indigo-600">
        {/* Animated Background */}
        <div className="absolute inset-0 overflow-hidden opacity-20">
          <div className="absolute top-10 left-10 w-72 h-72 bg-yellow-400 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-400 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
            <Sparkles className="w-5 h-5 text-yellow-300 animate-pulse" />
            <span className="text-sm font-bold text-white">Meet Our Children</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-black text-white mb-6">
            Every Child Deserves
            <br />
            <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
              Love & Care
            </span>
          </h1>
          
          <p className="text-xl text-white/90 max-w-2xl mx-auto mb-8">
            Meet the wonderful children we care for and support. Your sponsorship can change their lives forever.
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-8 flex-wrap">
            <div className="text-center">
              <div className="text-4xl font-black text-white mb-1">
                {data?.data?.pagination?.total || '150+'}
              </div>
              <div className="text-white/80 text-sm font-semibold">Children</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black text-white mb-1">25+</div>
              <div className="text-white/80 text-sm font-semibold">Countries</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black text-white mb-1">500+</div>
              <div className="text-white/80 text-sm font-semibold">Sponsors</div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Search & Filter Bar */}
        <div className="mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border-2 border-gray-100 dark:border-gray-700 p-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={filters.search}
                  onChange={handleSearch}
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-500 focus:ring-0 text-gray-900 dark:text-white placeholder-gray-500 transition-all"
                />
              </div>

              {/* Status Filter */}
              <select
                value={filters.status}
                onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
                className="px-4 py-3.5 rounded-2xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-500 focus:ring-0 text-gray-900 dark:text-white font-semibold transition-all"
              >
                <option value="active">Available</option>
                <option value="sponsored">Sponsored</option>
                <option value="all">All Status</option>
              </select>

              {/* Advanced Filters Button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`relative px-6 py-3.5 rounded-2xl font-bold transition-all duration-300 hover:scale-105 ${
                  showFilters || activeFiltersCount > 0
                    ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-purple-500'
                }`}
              >
                <span className="flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5" />
                  Filters
                  {activeFiltersCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </span>
              </button>
            </div>

            {/* Advanced Filters Panel */}
            {showFilters && (
              <div className="mt-6 pt-6 border-t-2 border-gray-200 dark:border-gray-700 animate-slide-in">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      Gender
                    </label>
                    <select
                      value={filters.gender}
                      onChange={(e) => setFilters({ ...filters, gender: e.target.value, page: 1 })}
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-500 focus:ring-0 text-gray-900 dark:text-white"
                    >
                      <option value="">All Genders</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      Min Age
                    </label>
                    <input
                      type="number"
                      placeholder="e.g., 5"
                      value={filters.minAge}
                      onChange={(e) => setFilters({ ...filters, minAge: e.target.value, page: 1 })}
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-500 focus:ring-0 text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                      Max Age
                    </label>
                    <input
                      type="number"
                      placeholder="e.g., 15"
                      value={filters.maxAge}
                      onChange={(e) => setFilters({ ...filters, maxAge: e.target.value, page: 1 })}
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-500 focus:ring-0 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="mt-4 flex items-center gap-2 px-4 py-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 font-semibold transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <Baby className="w-5 h-5" />
            <span className="font-semibold">
              {data?.data?.pagination?.total || 0} children found
            </span>
          </div>
        </div>

        {/* Children Grid */}
        {isLoading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-white dark:bg-gray-800 shadow-xl">
              <div className="w-6 h-6 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-lg font-bold text-gray-900 dark:text-white">Loading children...</span>
            </div>
          </div>
        ) : data?.data?.children?.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex flex-col items-center gap-4 px-8 py-12 rounded-3xl bg-white dark:bg-gray-800 shadow-xl border-2 border-gray-100 dark:border-gray-700">
              <div className="p-4 bg-gray-100 dark:bg-gray-900 rounded-2xl">
                <Users className="w-12 h-12 text-gray-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No children found</h3>
                <p className="text-gray-600 dark:text-gray-400">Try adjusting your filters</p>
              </div>
              <button
                onClick={clearFilters}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold hover:from-purple-600 hover:to-pink-500 transition-all"
              >
                Clear Filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {data?.data?.children?.map((child, index) => (
                <Link
                  key={child.id}
                  to={`/children/${child.id}`}
                  className="group relative bg-white dark:bg-gray-800 rounded-3xl overflow-hidden border-2 border-gray-100 dark:border-gray-700 hover:border-pink-500 dark:hover:border-pink-500 transition-all duration-300 hover:scale-105 hover:shadow-2xl animate-slide-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={child.profile_photo || 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&h=400&fit=crop'}
                      alt={child.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                    
                    {/* Status Badge */}
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm ${
                        child.status === 'active'
                          ? 'bg-green-500 text-white'
                          : 'bg-blue-500 text-white'
                      }`}>
                        {child.status === 'active' ? 'Available' : 'Sponsored'}
                      </span>
                    </div>

                    {/* Favorite Button */}
                    <button 
                      onClick={(e) => {
                        e.preventDefault();
                        // Add to favorites logic
                      }}
                      className="absolute top-4 left-4 p-2.5 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all group/heart"
                    >
                      <Heart className="w-5 h-5 text-white group-hover/heart:fill-current group-hover/heart:text-red-500 transition-all" />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
                      {child.name}
                    </h3>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {child.age} years
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        Ethiopia
                      </span>
                    </div>
                    
                    <div className="pt-4 border-t-2 border-gray-100 dark:border-gray-700">
                      <span className="text-sm font-bold text-purple-600 dark:text-purple-400 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
                        View Profile →
                      </span>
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
                  className="p-3 rounded-xl bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-purple-500 dark:hover:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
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
                            ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg shadow-purple-500/30'
                            : 'bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-purple-500 dark:hover:border-purple-500'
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
                  className="p-3 rounded-xl bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-purple-500 dark:hover:border-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
