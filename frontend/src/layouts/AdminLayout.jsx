import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../contexts/ThemeContext';
import {
  LayoutDashboard,
  Users,
  Baby,
  FileText,
  BarChart3,
  LogOut,
  Menu,
  X,
  ClipboardList,
  Clock,
  UserCheck,
  HeartHandshake,
  Wallet,
  Package,
  ArrowRightLeft,
  ShoppingCart,
  Receipt,
  Settings,
  ChevronDown,
  Sun,
  Moon,
  Sparkles,
  Search,
  Shield,
  Heart,
  DollarSign,
  Bell,
  User,
  Home,
} from 'lucide-react';
import { useState } from 'react';

export default function AdminLayout() {
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme, isDark } = useTheme();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    core: true,
    management: true,
    finance: true,
  });

  const isAdmin = user?.role === 'admin';

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const adminSections = [
    {
      title: 'Core Admin',
      key: 'core',
      color: 'from-purple-500 to-indigo-600',
      items: [
        { name: 'Admin Dashboard', href: '/admin', icon: LayoutDashboard, show: true },
        { name: 'Reports', href: '/admin/reports', icon: BarChart3, show: true },
      ].filter(item => item.show)
    },
    {
      title: 'Operations',
      key: 'management',
      color: 'from-blue-500 to-cyan-600',
      items: [
        { name: 'Manage Children', href: '/admin/children', icon: Baby, show: true },
        { name: 'Manage Staff', href: '/admin/staff', icon: Users, show: true },
        { name: 'Inventory', href: '/admin/inventory', icon: Package, show: true },
        { name: 'Stock Transfer', href: '/admin/stock-transfer', icon: ArrowRightLeft, show: true },
        { name: 'Daily Reports', href: '/admin/daily-reports', icon: ClipboardList, show: true },
        { name: 'Attendance', href: '/admin/attendance', icon: Clock, show: true },
      ].filter(item => item.show)
    },
    {
      title: 'Finance & Donors',
      key: 'finance',
      color: 'from-green-500 to-emerald-600',
      items: [
        { name: 'Sponsorships', href: '/admin/sponsorships', icon: Heart, show: true },
        { name: 'Manage Donations', href: '/admin/donations', icon: DollarSign, show: true },
      ].filter(item => item.show)
    },
  ].filter(section => section.items.length > 0);

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950 transition-colors duration-300">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-20 lg:hidden transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-80 bg-gradient-to-b from-indigo-900 via-purple-900 to-indigo-950 shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Admin Logo Section */}
        <div className="flex-shrink-0 h-20 px-6 border-b border-white/10 flex items-center justify-between bg-black/20">
          <Link to="/admin" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl blur-xl opacity-60 group-hover:opacity-90 transition-opacity" />
              <div className="relative p-2.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Shield className="w-6 h-6 text-white" fill="currentColor" />
              </div>
            </div>
            <div>
              <span className="text-xl font-black bg-gradient-to-r from-yellow-300 via-orange-300 to-red-300 bg-clip-text text-transparent">
                Admin Panel
              </span>
              <div className="flex items-center gap-1 -mt-0.5">
                <Sparkles className="w-2.5 h-2.5 text-yellow-400 animate-pulse" />
                <span className="text-[9px] font-bold text-white/60">MANAGEMENT</span>
              </div>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-xl text-white/80 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin User Card */}
        <div className="flex-shrink-0 p-4">
          <div className="relative p-4 rounded-2xl bg-gradient-to-br from-yellow-500 via-orange-500 to-red-500 overflow-hidden shadow-xl">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white rounded-full blur-2xl animate-pulse" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
            </div>
            
            <div className="relative flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-white/30 backdrop-blur-sm border-2 border-white/50 flex items-center justify-center shadow-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-white truncate">{user?.name}</p>
                <p className="text-xs text-white/90 capitalize flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse shadow-lg shadow-green-400/50" />
                  {user?.role} Access
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-6 custom-scrollbar">
          {adminSections.map((section) => (
            <div key={section.key} className="space-y-2">
              <button
                onClick={() => toggleSection(section.key)}
                className="flex items-center justify-between w-full px-3 py-2 text-xs font-black text-white/60 uppercase tracking-wider hover:text-white transition-colors group"
              >
                <div className="flex items-center gap-2">
                  <span className={`w-1 h-4 bg-gradient-to-b ${section.color} rounded-full shadow-lg`} />
                  <span>{section.title}</span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    expandedSections[section.key] ? 'rotate-180' : ''
                  }`}
                />
              </button>
              
              {expandedSections[section.key] && (
                <div className="space-y-1 animate-slide-in">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.href;
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        className={`flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200 group ${
                          isActive
                            ? `bg-gradient-to-r ${section.color} text-white shadow-lg shadow-${section.color}/30`
                            : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`}
                        onClick={() => setSidebarOpen(false)}
                      >
                        <Icon className={`w-5 h-5 mr-3 transition-transform group-hover:scale-110 ${
                          isActive ? 'text-white' : 'text-white/60'
                        }`} />
                        <span className="flex-1">{item.name}</span>
                        {isActive && (
                          <div className="w-2 h-2 rounded-full bg-white animate-pulse shadow-lg" />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Admin Logout Button */}
        <div className="flex-shrink-0 p-4 border-t border-white/10 bg-black/20">
          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-full px-4 py-3 text-sm font-bold text-red-300 rounded-xl hover:bg-red-500/20 transition-all duration-200 group border-2 border-red-500/30 hover:border-red-400"
          >
            <LogOut className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
            Logout
          </button>
        </div>
      </aside>

      {/* Admin Main Content */}
      <div className="lg:pl-80">
        {/* Admin Top Bar */}
        <header className="sticky top-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-lg border-b-2 border-indigo-100 dark:border-indigo-900/50 transition-colors">
          <div className="flex items-center justify-between h-20 px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all"
              >
                <Menu className="w-6 h-6" />
              </button>

              {/* Admin Breadcrumb */}
              <div className="flex items-center gap-2 text-sm">
                <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <span className="font-bold text-gray-500 dark:text-gray-400">Admin</span>
                <span className="text-gray-400 dark:text-gray-600">/</span>
                <span className="font-semibold text-gray-900 dark:text-white capitalize">
                  {location.pathname.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') || 'Dashboard'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Quick Actions Dropdown */}
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/admin"
                  className="px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/children"
                  className="px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
                >
                  Children
                </Link>
                <Link
                  to="/admin/donations"
                  className="px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
                >
                  Donations
                </Link>
                <Link
                  to="/admin/reports"
                  className="px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-all"
                >
                  Reports
                </Link>
              </div>

              <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 hidden lg:block" />

              {/* Search Bar */}
              <div className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search admin panel..."
                  className="pl-10 pr-4 py-2 w-64 rounded-xl bg-gray-100 dark:bg-gray-800 border-2 border-transparent focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-0 text-sm text-gray-900 dark:text-white placeholder-gray-500 transition-all"
                />
              </div>

              {/* Theme Toggle */}
              <button 
                onClick={toggleTheme}
                className="p-2.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all duration-300 group"
                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDark ? (
                  <Sun className="w-5 h-5 text-yellow-500 group-hover:rotate-180 transition-transform duration-500" />
                ) : (
                  <Moon className="w-5 h-5 text-indigo-600 group-hover:-rotate-12 transition-transform duration-300" />
                )}
              </button>

              {/* Notifications */}
              <button className="relative p-2.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              </button>
              
              {/* Settings */}
              <button className="p-2.5 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all">
                <Settings className="w-5 h-5" />
              </button>

              {/* User Menu */}
              <div className="flex items-center gap-3 pl-3 border-l border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/30">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{user?.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Admin Page Content */}
        <main className="p-6 lg:p-8">
          <Outlet />
        </main>
      </div>

      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </div>
  );
}
