import { useState } from 'react';
import { useQuery } from 'react-query';
import { Search, Eye, TrendingUp, Users, Building2, Award, RefreshCw, Sparkles, DollarSign, Calendar } from 'lucide-react';
import donorService from '../../services/donorService';

export default function DonorsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Fetch donors
  const { data: donorsData, isLoading: donorsLoading } = useQuery(
    ['donors', searchTerm, currentPage],
    () => donorService.getDonors({ search: searchTerm, page: currentPage, limit: itemsPerPage }),
    { keepPreviousData: true }
  );

  // Fetch statistics
  const { data: statsData, isLoading: statsLoading } = useQuery(
    'donor-statistics',
    () => donorService.getStatistics()
  );

  const donors = donorsData?.data?.donors || [];
  const pagination = donorsData?.data?.pagination || {};
  const statistics = statsData?.data?.statistics || {};

  // Tier badge component
  const TierBadge = ({ tier }) => {
    const tierConfig = {
      Platinum: { gradient: 'from-purple-500 to-indigo-600', shadow: 'shadow-purple-500/30', icon: '💎' },
      Gold: { gradient: 'from-yellow-500 to-orange-600', shadow: 'shadow-yellow-500/30', icon: '🥇' },
      Silver: { gradient: 'from-gray-500 to-gray-600', shadow: 'shadow-gray-500/30', icon: '🥈' },
      Bronze: { gradient: 'from-orange-500 to-red-600', shadow: 'shadow-orange-500/30', icon: '🥉' },
    };

    const config = tierConfig[tier] || tierConfig.Bronze;

    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r ${config.gradient} text-white shadow-lg ${config.shadow}`}>
        <span>{config.icon}</span>
        {tier}
      </span>
    );
  };

  // Type badge component
  const TypeBadge = ({ type }) => {
    return type === 'Organization' ? (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg shadow-blue-500/30">
        <Building2 className="w-3 h-3" />
        Organization
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30">
        <Users className="w-3 h-3" />
        Individual
      </span>
    );
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  if (donorsLoading && !donors.length) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <RefreshCw className="w-12 h-12 text-teal-500 animate-spin mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading donors...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-cyan-600 to-blue-600 rounded-3xl shadow-2xl shadow-teal-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                  <DollarSign className="w-10 h-10 text-white" />
                </div>
                Donors
              </h1>
              <p className="text-white/90 text-lg font-medium">
                {statistics.total_donors || 0} registered donors
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">
              ${parseFloat(statistics.total_raised || 0).toLocaleString()}
            </p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Total Raised</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Building2 className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.organizations || 0}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Organizations</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg shadow-purple-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Users className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.individuals || 0}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Individuals</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500 to-orange-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-600 shadow-lg shadow-yellow-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Award className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.platinum_donors || 0}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Platinum Donors</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-500 to-orange-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-500 to-cyan-600 opacity-5 dark:opacity-10"></div>
        <div className="relative p-6">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search donors by name or email..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
        </div>
      </div>

      {/* Donors Table */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-500 to-cyan-600 opacity-5 dark:opacity-10"></div>
        <div className="relative p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/30">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">Donors List</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">{donors.length} donors</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            {donors.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-gray-500 dark:text-gray-400 font-medium">No donors found</p>
                {searchTerm && (
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
                    Try adjusting your search criteria
                  </p>
                )}
              </div>
            ) : (
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Donor</th>
                    <th>Type</th>
                    <th>Tier</th>
                    <th>Total Donated</th>
                    <th>Registered</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {donors.map((donor) => (
                    <tr key={donor.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          {donor.profile_photo ? (
                            <img
                              className="w-12 h-12 rounded-2xl object-cover shadow-lg"
                              src={donor.profile_photo}
                              alt={donor.name}
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
                              <span className="text-white font-bold text-lg">
                                {donor.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{donor.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{donor.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <TypeBadge type={donor.donor_type} />
                      </td>
                      <td>
                        <TierBadge tier={donor.tier} />
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-green-500" />
                          <div>
                            <p className="font-bold text-green-600 dark:text-green-400">
                              ${parseFloat(donor.total_donated).toLocaleString()}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {donor.donation_count} donation{donor.donation_count !== 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900 dark:text-white">
                            {new Date(donor.registered_at).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                      <td className="text-right">
                        <button
                          onClick={() => {
                            // TODO: Implement view donor details modal
                            alert(`View details for ${donor.name}`);
                          }}
                          className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-300 inline-flex items-center gap-1"
                          title="View"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Showing page {pagination.currentPage} of {pagination.totalPages}
                <span className="ml-2 text-gray-500 dark:text-gray-400">
                  ({pagination.totalItems} total donors)
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage((prev) => Math.min(pagination.totalPages, prev + 1))}
                  disabled={currentPage === pagination.totalPages}
                  className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-xl hover:shadow-lg hover:shadow-teal-500/30 transition-all duration-300 font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
