import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Search, Calendar, Download, Plus, Smile, Meh, Frown, RefreshCw, Sparkles, User, FileText, Activity, Utensils, Heart } from 'lucide-react';
import api from '../../lib/api';
import { reportService } from '../../services/reportService';
import toast from 'react-hot-toast';

const MOOD_ICONS = {
  happy: { icon: Smile, color: 'text-green-500', bg: 'bg-green-100', gradient: 'from-green-500 to-emerald-600', label: 'Happy' },
  neutral: { icon: Meh, color: 'text-yellow-500', bg: 'bg-yellow-100', gradient: 'from-yellow-500 to-orange-600', label: 'Neutral' },
  sad: { icon: Frown, color: 'text-red-500', bg: 'bg-red-100', gradient: 'from-red-500 to-pink-600', label: 'Sad' }
};

export default function DailyReportsPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    date: new Date().toISOString().split('T')[0],
    childSearch: '',
    mood: ''
  });
  const [showModal, setShowModal] = useState(false);
  const [selectedChild, setSelectedChild] = useState(null);
  const [reportData, setReportData] = useState({
    food: '',
    health: '',
    activities: '',
    mood: 'happy',
    note: ''
  });

  // Fetch children for selection
  const { data: childrenData } = useQuery(
    ['children-list'],
    () => api.get('/children?status=active&limit=100')
  );

  // Fetch daily reports
  const { data: reportsData, isLoading } = useQuery(
    ['daily-reports', filters],
    () => {
      const params = new URLSearchParams();
      if (filters.date) params.append('date', filters.date);
      if (filters.childSearch) params.append('search', filters.childSearch);
      if (filters.mood) params.append('mood', filters.mood);
      return api.get(`/daily-reports?${params.toString()}`);
    }
  );

  // Create/Update report mutation
  const saveMutation = useMutation(
    (data) => {
      if (data.id) {
        return api.put(`/daily-reports/${data.id}`, data);
      }
      return api.post('/daily-reports', data);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('daily-reports');
        toast.success('Report saved successfully');
        setShowModal(false);
        resetForm();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to save report');
      }
    }
  );

  const resetForm = () => {
    setReportData({
      food: '',
      health: '',
      activities: '',
      mood: 'happy',
      note: ''
    });
    setSelectedChild(null);
  };

  const handleOpenModal = (child = null, existingReport = null) => {
    setSelectedChild(child);
    if (existingReport) {
      setReportData({
        id: existingReport.id,
        food: existingReport.food || '',
        health: existingReport.health || '',
        activities: existingReport.activities || '',
        mood: existingReport.mood || 'happy',
        note: existingReport.note || ''
      });
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedChild) {
      toast.error('Please select a child');
      return;
    }

    saveMutation.mutate({
      ...reportData,
      child_id: selectedChild.id,
      report_date: filters.date
    });
  };

  const handleExport = async () => {
    try {
      const params = {};
      if (filters.date) params.start_date = filters.date;
      if (filters.child_id) params.child_id = filters.child_id;
      
      const response = await reportService.exportDailyReports('csv', params);
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `daily-reports-${filters.date || 'all'}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Daily reports exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export daily reports');
    }
  };

  const reports = reportsData?.data?.reports || [];
  const children = childrenData?.data?.children || [];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <RefreshCw className="w-12 h-12 text-blue-500 animate-spin mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading reports...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-3xl shadow-2xl shadow-blue-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                  <FileText className="w-10 h-10 text-white" />
                </div>
                Daily Reports
              </h1>
              <p className="text-white/90 text-lg font-medium">
                {reports.length} reports found for {new Date(filters.date).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => queryClient.invalidateQueries('daily-reports')}
                className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30"
              >
                <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                <span className="font-semibold">Refresh</span>
              </button>
              <button
                onClick={handleExport}
                className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30"
              >
                <Download className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                <span className="font-semibold">Export</span>
              </button>
              <button
                onClick={() => handleOpenModal()}
                className="px-6 py-3 bg-white text-blue-600 rounded-2xl hover:bg-white/90 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl font-bold"
              >
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                <span>Add Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600 opacity-5 dark:opacity-10"></div>
        <div className="relative p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search child or caregiver..."
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                value={filters.childSearch}
                onChange={(e) => setFilters({ ...filters, childSearch: e.target.value })}
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
              />
            </div>
            <select
              className="px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
              value={filters.mood}
              onChange={(e) => setFilters({ ...filters, mood: e.target.value })}
            >
              <option value="">All Moods</option>
              <option value="happy">Happy</option>
              <option value="neutral">Neutral</option>
              <option value="sad">Sad</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reports.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">No reports found for this date</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Click "Add Report" to create a new daily report</p>
          </div>
        ) : (
          reports.map((report) => {
            const MoodIcon = MOOD_ICONS[report.mood]?.icon || Smile;
            const moodConfig = MOOD_ICONS[report.mood] || MOOD_ICONS.happy;

            return (
              <div
                key={report.id}
                className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 group cursor-pointer"
                onClick={() => handleOpenModal(report.child, report)}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative p-6">
                  {/* Header */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-3">
                      <img
                        src={report.child?.profile_photo || '/placeholder.jpg'}
                        alt={report.child?.name}
                        className="w-14 h-14 rounded-2xl object-cover border-2 border-gray-200 dark:border-gray-700 group-hover:scale-110 transition-transform duration-300"
                      />
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white text-lg">
                          {report.child?.name}
                        </h3>
                        <div className="flex items-center gap-1 mt-1">
                          <User className="w-3 h-3 text-gray-400" />
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {report.caregiver?.name || 'Staff'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className={`p-3 rounded-2xl bg-gradient-to-br ${moodConfig.gradient} shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                      <MoodIcon className="w-7 h-7 text-white" />
                    </div>
                  </div>

                  {/* Date */}
                  <div className="flex items-center gap-2 mb-5 px-3 py-2 bg-gray-50 dark:bg-gray-900/50 rounded-xl">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                      {new Date(report.report_date).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </p>
                  </div>

                  {/* Details */}
                  <div className="space-y-3">
                    <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-4 rounded-xl border border-orange-100 dark:border-orange-800">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 shadow-lg shadow-orange-500/30">
                          <Utensils className="w-3 h-3 text-white" />
                        </div>
                        <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Food</h4>
                      </div>
                      <p className="text-sm text-gray-900 dark:text-white font-medium">
                        {report.food || 'No information'}
                      </p>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-xl border border-green-100 dark:border-green-800">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30">
                          <Heart className="w-3 h-3 text-white" />
                        </div>
                        <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Health</h4>
                      </div>
                      <p className="text-sm text-gray-900 dark:text-white font-medium">
                        {report.health || 'No information'}
                      </p>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="p-1.5 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30">
                          <Activity className="w-3 h-3 text-white" />
                        </div>
                        <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Activities</h4>
                      </div>
                      <p className="text-sm text-gray-900 dark:text-white font-medium">
                        {report.activities || 'No information'}
                      </p>
                    </div>

                    {report.note && (
                      <div className="bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 p-4 rounded-xl border border-purple-100 dark:border-purple-800">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="p-1.5 rounded-lg bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/30">
                            <FileText className="w-3 h-3 text-white" />
                          </div>
                          <h4 className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Note</h4>
                        </div>
                        <p className="text-sm text-gray-900 dark:text-white font-medium">{report.note}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 animate-scale-in">
            {/* Animated background blur orbs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            
            {/* Header */}
            <div className="relative bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                    <FileText className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {reportData.id ? 'Edit Daily Report' : 'Add Daily Report'}
                    </h2>
                    <p className="text-white/80 text-sm font-medium">
                      {reportData.id ? 'Update report details' : 'Create a new daily report'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="p-2 bg-white/20 backdrop-blur-xl rounded-xl hover:bg-white/30 transition-all duration-300 group"
                >
                  <X className="w-6 h-6 text-white group-hover:rotate-90 transition-transform duration-300" />
                </button>
              </div>
            </div>

            {/* Content */}
            <form onSubmit={handleSubmit} className="relative p-6 space-y-5">
              {/* Child Selection */}
              {!reportData.id && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Select Child *
                  </label>
                  <select
                    required
                    className="w-full px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                    value={selectedChild?.id || ''}
                    onChange={(e) => {
                      const child = children.find(c => c.id === e.target.value);
                      setSelectedChild(child);
                    }}
                  >
                    <option value="">Choose a child...</option>
                    {children.map((child) => (
                      <option key={child.id} value={child.id}>
                        {child.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Mood */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">
                  Mood *
                </label>
                <div className="grid grid-cols-3 gap-4">
                  {Object.entries(MOOD_ICONS).map(([mood, config]) => {
                    const Icon = config.icon;
                    return (
                      <button
                        key={mood}
                        type="button"
                        onClick={() => setReportData({ ...reportData, mood })}
                        className={`p-5 rounded-2xl border-2 transition-all duration-300 ${
                          reportData.mood === mood
                            ? `bg-gradient-to-br ${config.gradient} border-transparent shadow-lg`
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-900'
                        }`}
                      >
                        <Icon className={`w-10 h-10 mx-auto mb-2 ${
                          reportData.mood === mood ? 'text-white' : 'text-gray-400'
                        }`} />
                        <p className={`text-sm font-bold text-center ${
                          reportData.mood === mood ? 'text-white' : 'text-gray-600 dark:text-gray-400'
                        }`}>
                          {config.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Food */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Food
                </label>
                <div className="relative">
                  <Utensils className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                    placeholder="e.g., Breakfast, Lunch, Dinner - full meals"
                    value={reportData.food}
                    onChange={(e) => setReportData({ ...reportData, food: e.target.value })}
                  />
                </div>
              </div>

              {/* Health */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Health
                </label>
                <div className="relative">
                  <Heart className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                    placeholder="e.g., Good, no complaints"
                    value={reportData.health}
                    onChange={(e) => setReportData({ ...reportData, health: e.target.value })}
                  />
                </div>
              </div>

              {/* Activities */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Activities
                </label>
                <div className="relative">
                  <Activity className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                    placeholder="e.g., Playing, outdoor play, study session"
                    value={reportData.activities}
                    onChange={(e) => setReportData({ ...reportData, activities: e.target.value })}
                  />
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                  Note
                </label>
                <textarea
                  className="w-full px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 dark:text-white font-medium transition-all duration-300 resize-none"
                  rows="3"
                  placeholder="Any additional notes or observations..."
                  value={reportData.note}
                  onChange={(e) => setReportData({ ...reportData, note: e.target.value })}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="px-6 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 font-bold text-gray-700 dark:text-gray-300 transition-all duration-300 hover:scale-105"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isLoading}
                  className="px-6 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-2xl hover:shadow-blue-500/50 font-bold transition-all duration-300 hover:scale-105 flex items-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  <span>
                    {saveMutation.isLoading
                      ? 'Saving...'
                      : reportData.id
                      ? 'Update Report'
                      : 'Add Report'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
