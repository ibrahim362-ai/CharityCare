import { useState, useEffect } from 'react';
import { 
  Download, 
  Calendar, 
  FileText, 
  TrendingUp,
  DollarSign,
  Users,
  Baby,
  BarChart3,
  PieChart,
  Activity,
  RefreshCw,
  Sparkles,
  FileSpreadsheet,
  Filter
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const [reportType, setReportType] = useState('donations');
  const [format, setFormat] = useState('csv');
  const [loading, setLoading] = useState(false);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Fetch analytics data on component mount
  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const response = await reportService.getAnalytics();
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchAnalytics();
  };

  const handleExport = async () => {
    setLoading(true);
    try {
      let response;
      const params = {};
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;

      if (reportType === 'donations') {
        response = await reportService.exportDonations(format, params);
      } else if (reportType === 'children') {
        response = await reportService.exportChildren(format, params);
      } else if (reportType === 'users') {
        response = await reportService.exportUsers(format, params);
      } else if (reportType === 'daily-reports') {
        response = await reportService.exportDailyReports(format, params);
      }

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${reportType}-report.${format === 'excel' ? 'xlsx' : format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Report exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export report');
    } finally {
      setLoading(false);
    }
  };

  const reportTypes = [
    { value: 'donations', label: 'Donations Report', icon: DollarSign, color: 'from-blue-500 to-cyan-600' },
    { value: 'children', label: 'Children Report', icon: Baby, color: 'from-pink-500 to-rose-600' },
    { value: 'users', label: 'Users Report', icon: Users, color: 'from-purple-500 to-indigo-600' },
    { value: 'daily-reports', label: 'Daily Reports', icon: FileText, color: 'from-green-500 to-emerald-600' },
    { value: 'analytics', label: 'Analytics Report', icon: BarChart3, color: 'from-orange-500 to-red-600' }
  ];

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount || 0);
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 via-cyan-600 to-teal-600 rounded-3xl shadow-2xl shadow-blue-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-teal-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
              <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                <BarChart3 className="w-10 h-10 text-white" />
              </div>
              Reports & Analytics
            </h1>
            <p className="text-white/90 text-lg font-medium">
              Generate and export comprehensive reports
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={analyticsLoading}
            className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30 disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 transition-transform duration-500 ${analyticsLoading ? 'animate-spin' : 'group-hover:rotate-180'}`} />
            <span className="font-semibold">{analyticsLoading ? 'Loading...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <DollarSign className="w-7 h-7 text-white" />
              </div>
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Total Donations</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">
              {analyticsLoading ? '...' : formatCurrency(analytics?.overview?.total_donations)}
            </p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-500">All time</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-indigo-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Users className="w-7 h-7 text-white" />
              </div>
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Active Donors</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">
              {analyticsLoading ? '...' : analytics?.overview?.active_donors || 0}
            </p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Registered</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500 to-rose-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg shadow-pink-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Baby className="w-7 h-7 text-white" />
              </div>
              <Activity className="w-6 h-6 text-blue-500" />
            </div>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Active Children</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">
              {analyticsLoading ? '...' : analytics?.overview?.active_children || 0}
            </p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Under care</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <FileText className="w-7 h-7 text-white" />
              </div>
              <Sparkles className="w-6 h-6 text-yellow-500" />
            </div>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Total Donations</p>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">
              {analyticsLoading ? '...' : analytics?.overview?.donation_count || 0}
            </p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-500">Completed</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Report Configuration */}
        <div className="lg:col-span-1">
          <div className="card relative overflow-hidden">
            <div className="absolute top-6 right-6 p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-lg shadow-blue-500/30">
              <FileSpreadsheet className="w-6 h-6 text-white" />
            </div>
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
                Generate Report
              </h2>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Configure and export reports</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Report Type
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="input"
                >
                  {reportTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Format
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="input"
                >
                  <option value="csv">CSV (.csv)</option>
                  <option value="excel">Excel (.xlsx)</option>
                  <option value="pdf">PDF (.pdf)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Date Range
                </label>
                <div className="space-y-2">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="date" 
                      className="input pl-10" 
                      placeholder="Start Date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input 
                      type="date" 
                      className="input pl-10" 
                      placeholder="End Date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleExport}
                disabled={loading}
                className="w-full px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl hover:from-cyan-600 hover:to-blue-500 transition-all duration-300 flex items-center justify-center gap-3 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                <Download className="w-5 h-5" />
                {loading ? 'Generating...' : 'Export Report'}
              </button>
            </div>
          </div>
        </div>

        {/* Report Preview & Types */}
        <div className="lg:col-span-2 space-y-6">
          {/* Report Preview */}
          <div className="card relative overflow-hidden">
            <div className="absolute top-6 right-6 p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl shadow-lg shadow-purple-500/30">
              <PieChart className="w-6 h-6 text-white" />
            </div>
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
                Report Preview
              </h2>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Preview selected report type</p>
            </div>
            
            <div className="text-center py-12">
              <div className="inline-flex p-6 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-3xl shadow-2xl shadow-blue-500/30 mb-6">
                <FileText className="w-16 h-16 text-white" />
              </div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {reportTypes.find(t => t.value === reportType)?.label}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Select report type and click "Export Report" to generate
              </p>
            </div>
          </div>

          {/* Available Report Types */}
          <div className="card relative overflow-hidden">
            <div className="absolute top-6 right-6 p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg shadow-green-500/30">
              <Filter className="w-6 h-6 text-white" />
            </div>
            
            <div className="mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
                Available Reports
              </h2>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Quick access to report types</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reportTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    onClick={() => setReportType(type.value)}
                    className={`p-4 rounded-2xl border-2 transition-all duration-300 text-left group ${
                      reportType === type.value
                        ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/30 dark:to-cyan-900/30 shadow-lg shadow-blue-500/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-lg'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${type.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{type.label}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Export as CSV, Excel, or PDF</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
