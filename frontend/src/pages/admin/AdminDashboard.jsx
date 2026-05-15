import { useQuery } from 'react-query';
import { useTheme } from '../../contexts/ThemeContext';
import { 
  Users, 
  Baby, 
  DollarSign, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Activity,
  Calendar,
  Clock,
  Heart,
  Sparkles,
  TrendingDown,
  Eye,
  RefreshCw
} from 'lucide-react';
import { reportService } from '../../services/reportService';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export default function AdminDashboard() {
  const { isDark } = useTheme();
  const { data: analytics, isLoading, refetch } = useQuery('analytics', () => reportService.getAnalytics());

  const stats = analytics?.data?.overview || {};

  // Mock data for charts - replace with real data
  const monthlyData = [
    { month: 'Jan', donations: 4000, users: 240, expenses: 2800 },
    { month: 'Feb', donations: 3000, users: 198, expenses: 2200 },
    { month: 'Mar', donations: 5000, users: 280, expenses: 3500 },
    { month: 'Apr', donations: 4500, users: 308, expenses: 3200 },
    { month: 'May', donations: 6000, users: 400, expenses: 4000 },
    { month: 'Jun', donations: 5500, users: 380, expenses: 3800 },
  ];

  const categoryData = [
    { name: 'Food', value: 400, color: '#ec4899' },
    { name: 'Education', value: 300, color: '#8b5cf6' },
    { name: 'Healthcare', value: 300, color: '#3b82f6' },
    { name: 'Shelter', value: 200, color: '#10b981' },
  ];

  const StatCard = ({ title, value, icon: Icon, gradient, change, changeType, subtitle }) => (
    <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity`}></div>
      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradient} shadow-lg shadow-${gradient.split('-')[1]}-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
          {change && (
            <div className={`flex items-center space-x-1 text-sm font-bold px-3 py-1.5 rounded-xl ${
              changeType === 'up' 
                ? 'text-green-600 dark:text-green-400 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/50 dark:to-green-800/50 border border-green-200 dark:border-green-700' 
                : 'text-red-600 dark:text-red-400 bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/50 dark:to-red-800/50 border border-red-200 dark:border-red-700'
            }`}>
              {changeType === 'up' ? (
                <ArrowUpRight className="w-4 h-4" />
              ) : (
                <ArrowDownRight className="w-4 h-4" />
              )}
              <span>{change}%</span>
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">{title}</p>
          <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{value}</p>
          {subtitle && <p className="text-xs font-medium text-gray-500 dark:text-gray-500">{subtitle}</p>}
        </div>
      </div>
      <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-100 transition-opacity`}></div>
    </div>
  );

  const ActivityItem = ({ activity, index }) => {
    const icons = [Activity, Users, DollarSign, Heart];
    const gradients = [
      'from-pink-500 to-rose-600',
      'from-purple-500 to-indigo-600',
      'from-blue-500 to-cyan-600',
      'from-green-500 to-emerald-600'
    ];
    const shadowColors = [
      'shadow-pink-500/30',
      'shadow-purple-500/30',
      'shadow-blue-500/30',
      'shadow-green-500/30'
    ];
    
    const Icon = icons[index % icons.length];
    const gradient = gradients[index % gradients.length];
    const shadowColor = shadowColors[index % shadowColors.length];

    return (
      <div className="flex items-start space-x-4 p-4 rounded-2xl hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 dark:hover:from-gray-700/50 dark:hover:to-gray-700/30 transition-all duration-300 group cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-gray-600 hover:shadow-lg">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg ${shadowColor} group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5">
            {activity?.description || 'New activity recorded'}
          </p>
          <div className="flex items-center space-x-2 text-xs font-medium text-gray-500 dark:text-gray-400">
            <Clock className="w-3.5 h-3.5" />
            <span>{activity?.created_at ? new Date(activity.created_at).toLocaleString() : 'Just now'}</span>
          </div>
        </div>
      </div>
    );
  };

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 shadow-xl">
          <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-xs text-gray-600 dark:text-gray-300">
              <span style={{ color: entry.color }}>{entry.name}: </span>
              <span className="font-semibold">{entry.value.toLocaleString()}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="spinner w-12 h-12"></div>
        <p className="text-gray-600 dark:text-gray-400 animate-pulse">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-pink-500 via-purple-600 to-indigo-600 rounded-3xl shadow-2xl shadow-purple-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
              <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              Admin Dashboard
            </h1>
            <p className="text-white/90 text-lg flex items-center space-x-2 font-medium">
              <Calendar className="w-5 h-5" />
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </p>
          </div>
          <button
            onClick={() => refetch()}
            className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30"
          >
            <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
            <span className="font-semibold">Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Active Children"
          value={stats.active_children || 0}
          icon={Baby}
          gradient="from-pink-500 to-rose-600"
          change="12.5"
          changeType="up"
          subtitle="Under care"
        />
        <StatCard
          title="Active Donors"
          value={stats.active_donors || 0}
          icon={Users}
          gradient="from-purple-500 to-indigo-600"
          change="8.2"
          changeType="up"
          subtitle="Contributing"
        />
        <StatCard
          title="Total Donations"
          value={`$${(stats.total_donations || 0).toLocaleString()}`}
          icon={DollarSign}
          gradient="from-blue-500 to-cyan-600"
          change="15.3"
          changeType="up"
          subtitle="This month"
        />
        <StatCard
          title="Donation Count"
          value={stats.donation_count || 0}
          icon={TrendingUp}
          gradient="from-green-500 to-emerald-600"
          change="3.1"
          changeType="down"
          subtitle="Transactions"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Overview Chart */}
        <div className="lg:col-span-2 card relative overflow-hidden">
          {/* Floating icon badge */}
          <div className="absolute top-6 right-6 p-3 bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl shadow-lg shadow-pink-500/30">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          
          <div className="mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
              Monthly Overview
            </h2>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Donations and user growth trends</p>
          </div>
          
          <div className="flex items-center gap-4 mb-6">
            <span className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 px-3 py-1.5 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/30 dark:to-purple-900/30 rounded-xl border border-pink-200 dark:border-pink-700">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 shadow-sm"></div>
              Donations
            </span>
            <span className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 px-3 py-1.5 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-xl border border-purple-200 dark:border-purple-700">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 shadow-sm"></div>
              Users
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="colorDonations" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.1}/>
                </linearGradient>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#f0f0f0'} />
              <XAxis dataKey="month" stroke={isDark ? '#9ca3af' : '#6b7280'} />
              <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="donations" 
                stroke="#ec4899" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorDonations)" 
                name="Donations"
              />
              <Area 
                type="monotone" 
                dataKey="users" 
                stroke="#8b5cf6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorUsers)" 
                name="Users"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="card relative overflow-hidden">
          {/* Floating icon badge */}
          <div className="absolute top-6 right-6 p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl shadow-lg shadow-blue-500/30">
            <Heart className="w-6 h-6 text-white" />
          </div>
          
          <div className="mb-6">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
              Donation Categories
            </h2>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Distribution by type</p>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-6 space-y-2">
            {categoryData.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-xl hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 dark:hover:from-gray-700/50 dark:hover:to-gray-700/30 transition-all duration-300 group border border-transparent hover:border-gray-200 dark:hover:border-gray-600">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 rounded-full shadow-lg group-hover:scale-110 transition-transform duration-300" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-gray-900 dark:text-white">${item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="card relative overflow-hidden">
        {/* Floating icon badge */}
        <div className="absolute top-6 right-6 p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl shadow-lg shadow-green-500/30">
          <Activity className="w-6 h-6 text-white" />
        </div>
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
            Recent Activities
          </h2>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Latest updates and actions</p>
        </div>
        <div className="space-y-2">
          {analytics?.data?.recentActivities?.length > 0 ? (
            analytics.data.recentActivities.map((activity, index) => (
              <ActivityItem key={index} activity={activity} index={index} />
            ))
          ) : (
            <>
              <ActivityItem activity={{ description: 'New donation received from John Doe', created_at: new Date() }} index={0} />
              <ActivityItem activity={{ description: 'New user registered: Jane Smith', created_at: new Date() }} index={1} />
              <ActivityItem activity={{ description: 'Monthly report generated', created_at: new Date() }} index={2} />
              <ActivityItem activity={{ description: 'Sponsorship renewed for Child #123', created_at: new Date() }} index={3} />
            </>
          )}
        </div>
      </div>

      {/* Impact Summary */}
      <div className="relative overflow-hidden bg-gradient-to-br from-green-500 via-emerald-600 to-teal-600 rounded-3xl shadow-2xl shadow-green-500/30 p-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        
        <div className="relative">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white">Overall Impact</h2>
              <p className="text-white/90 font-medium">Making a difference together</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-white/70" />
              </div>
              <p className="text-white/80 text-sm font-semibold mb-2">Lives Impacted</p>
              <p className="text-4xl font-bold text-white mb-1">{(stats.active_children || 0) * 3}</p>
              <p className="text-white/70 text-xs font-medium">Children and families</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-white/70" />
              </div>
              <p className="text-white/80 text-sm font-semibold mb-2">Community Members</p>
              <p className="text-4xl font-bold text-white mb-1">{stats.active_donors || 0}</p>
              <p className="text-white/70 text-xs font-medium">Active supporters</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 group">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <ArrowUpRight className="w-5 h-5 text-white/70" />
              </div>
              <p className="text-white/80 text-sm font-semibold mb-2">Success Rate</p>
              <p className="text-4xl font-bold text-white mb-1">94%</p>
              <p className="text-white/70 text-xs font-medium">Program completion</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
