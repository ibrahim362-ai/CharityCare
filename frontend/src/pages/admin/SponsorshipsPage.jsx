import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Heart,
  Users,
  DollarSign,
  TrendingUp,
  Search,
  Filter,
  Download,
  FileText,
  Plus,
  Edit,
  Pause,
  Play,
  Trash2,
  X,
  Mail,
  Phone,
  RefreshCw,
  Sparkles,
  Calendar,
  User,
  Building2
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export default function SponsorshipsPage() {
  const [sponsorships, setSponsorships] = useState([]);
  const [statistics, setStatistics] = useState({
    active: 0,
    paused: 0,
    monthly_income: 0,
    total_sponsors: 0
  });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    frequency: ''
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingSponsorship, setEditingSponsorship] = useState(null);
  const [children, setChildren] = useState([]);
  const [formData, setFormData] = useState({
    child_id: '',
    sponsor_name: '',
    sponsor_email: '',
    sponsor_contact: '',
    sponsor_type: 'individual',
    amount: '',
    frequency: 'Monthly',
    status: 'active',
    start_date: new Date().toISOString().split('T')[0],
    payment_method: '',
    notes: ''
  });

  const frequencies = ['Monthly', 'Quarterly', 'Annually'];
  const sponsorTypes = ['individual', 'organization'];

  useEffect(() => {
    fetchData();
    fetchChildren();
  }, [filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [sponsorshipsRes, statsRes] = await Promise.all([
        axios.get(`${API_URL}/sponsorships`, { ...config, params: filters }),
        axios.get(`${API_URL}/sponsorships/statistics`, config)
      ]);

      setSponsorships(sponsorshipsRes.data.data.sponsorships);
      setStatistics(statsRes.data.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChildren = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/children?limit=100`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setChildren(response.data.data.children);
    } catch (error) {
      console.error('Failed to load children:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      if (editingSponsorship) {
        await axios.put(`${API_URL}/sponsorships/${editingSponsorship.id}`, formData, config);
      } else {
        await axios.post(`${API_URL}/sponsorships`, formData, config);
      }

      setShowAddModal(false);
      setEditingSponsorship(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Failed to save sponsorship:', error);
      alert('Failed to save sponsorship');
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`${API_URL}/sponsorships/${id}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchData();
    } catch (error) {
      console.error('Failed to toggle status:', error);
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this sponsorship?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/sponsorships/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (error) {
      console.error('Failed to delete sponsorship:', error);
      alert('Failed to delete sponsorship');
    }
  };

  const handleEdit = (sponsorship) => {
    setEditingSponsorship(sponsorship);
    setFormData({
      child_id: sponsorship.child_id,
      sponsor_name: sponsorship.sponsor_name,
      sponsor_email: sponsorship.sponsor_email,
      sponsor_contact: sponsorship.sponsor_contact || '',
      sponsor_type: sponsorship.sponsor_type,
      amount: sponsorship.amount,
      frequency: sponsorship.frequency,
      status: sponsorship.status,
      start_date: sponsorship.start_date?.split('T')[0] || '',
      payment_method: sponsorship.payment_method || '',
      notes: sponsorship.notes || ''
    });
    setShowAddModal(true);
  };

  const resetForm = () => {
    setFormData({
      child_id: '',
      sponsor_name: '',
      sponsor_email: '',
      sponsor_contact: '',
      sponsor_type: 'individual',
      amount: '',
      frequency: 'Monthly',
      status: 'active',
      start_date: new Date().toISOString().split('T')[0],
      payment_method: '',
      notes: ''
    });
  };

  const getStatusColor = (status) => {
    return status === 'active' 
      ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30' 
      : 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white shadow-lg shadow-yellow-500/30';
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <RefreshCw className="w-12 h-12 text-pink-500 animate-spin mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading sponsorships...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-pink-600 via-rose-600 to-red-600 rounded-3xl shadow-2xl shadow-pink-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-red-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                  <Heart className="w-10 h-10 text-white" />
                </div>
                Child Sponsorships
              </h1>
              <p className="text-white/90 text-lg font-medium">
                {statistics.active} active sponsorships making a difference
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={fetchData}
                className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30"
              >
                <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                <span className="font-semibold">Refresh</span>
              </button>
              <button className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30">
                <Download className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                <span className="font-semibold">Excel</span>
              </button>
              <button className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30">
                <FileText className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="font-semibold">PDF</span>
              </button>
              <button
                onClick={() => {
                  setEditingSponsorship(null);
                  resetForm();
                  setShowAddModal(true);
                }}
                className="px-6 py-3 bg-white text-pink-600 rounded-2xl hover:bg-white/90 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl font-bold"
              >
                <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                <span>New Sponsorship</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Heart className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.active}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Active Sponsorships</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-500 to-orange-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-600 shadow-lg shadow-yellow-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Pause className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.paused}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Paused</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-yellow-500 to-orange-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <DollarSign className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">${statistics.monthly_income.toLocaleString()}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Monthly Income</p>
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
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.total_sponsors}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Total Sponsors</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      {/* Filters */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500 to-rose-600 opacity-5 dark:opacity-10"></div>
        <div className="relative p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search sponsor or child..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
              />
            </div>

            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>

            <select
              value={filters.frequency}
              onChange={(e) => setFilters({ ...filters, frequency: e.target.value })}
              className="px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
            >
              <option value="">All Frequencies</option>
              {frequencies.map((freq) => (
                <option key={freq} value={freq}>{freq}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Sponsorships Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sponsorships.map((sponsorship) => (
          <div key={sponsorship.id} className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 group">
            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-rose-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative p-6">
              {/* Sponsor Info */}
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center shadow-lg shadow-pink-500/30 group-hover:scale-110 transition-transform duration-300">
                    <Heart className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-lg">{sponsorship.sponsor_name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Mail className="w-3 h-3 text-gray-400" />
                      <p className="text-sm text-gray-500 dark:text-gray-400">{sponsorship.sponsor_email}</p>
                    </div>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${getStatusColor(sponsorship.status)}`}>
                  {sponsorship.status}
                </span>
              </div>

              {/* Child Info */}
              <div className="flex items-center gap-3 mb-5 p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-500/30">
                  {sponsorship.child_name?.charAt(0) || 'C'}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Sponsored Child</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">{sponsorship.child_name}</p>
                </div>
              </div>

              {/* Amount & Frequency */}
              <div className="flex items-center justify-between mb-5 p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border border-green-100 dark:border-green-800">
                <div>
                  <p className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    ${parseFloat(sponsorship.amount).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">/ {sponsorship.frequency}</p>
                </div>
                <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(sponsorship)}
                    className="px-4 py-2 text-sm bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 flex items-center gap-2 font-semibold group/btn"
                  >
                    <Edit className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleToggleStatus(sponsorship.id, sponsorship.status)}
                    className={`px-4 py-2 text-sm rounded-xl flex items-center gap-2 font-semibold transition-all duration-300 group/btn ${
                      sponsorship.status === 'active'
                        ? 'bg-gradient-to-r from-yellow-500 to-orange-600 text-white hover:shadow-lg hover:shadow-yellow-500/30'
                        : 'bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:shadow-lg hover:shadow-green-500/30'
                    }`}
                  >
                    {sponsorship.status === 'active' ? (
                      <>
                        <Pause className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                        Resume
                      </>
                    )}
                  </button>
                </div>
                <button
                  onClick={() => handleDelete(sponsorship.id)}
                  className="p-2 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 text-white hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 group/btn"
                >
                  <Trash2 className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-200 dark:border-gray-700 animate-scale-in">
            {/* Animated background blur orbs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-rose-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-red-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            
            {/* Header */}
            <div className="relative bg-gradient-to-r from-pink-600 via-rose-600 to-red-600 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                    <Heart className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {editingSponsorship ? 'Edit Sponsorship' : 'New Sponsorship'}
                    </h2>
                    <p className="text-white/80 text-sm font-medium">
                      {editingSponsorship ? 'Update sponsorship details' : 'Create a new child sponsorship'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingSponsorship(null);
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Child *
                  </label>
                  <select
                    required
                    value={formData.child_id}
                    onChange={(e) => setFormData({ ...formData, child_id: e.target.value })}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                  >
                    <option value="">Select a child</option>
                    {children.map((child) => (
                      <option key={child.id} value={child.id}>
                        {child.name} - Age {child.age}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Sponsor Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={formData.sponsor_name}
                      onChange={(e) => setFormData({ ...formData, sponsor_name: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                      placeholder="Enter sponsor name"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Email *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      required
                      value={formData.sponsor_email}
                      onChange={(e) => setFormData({ ...formData, sponsor_email: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                      placeholder="sponsor@email.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Contact
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      value={formData.sponsor_contact}
                      onChange={(e) => setFormData({ ...formData, sponsor_contact: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                      placeholder="Phone number"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Sponsor Type *
                  </label>
                  <select
                    required
                    value={formData.sponsor_type}
                    onChange={(e) => setFormData({ ...formData, sponsor_type: e.target.value })}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                  >
                    {sponsorTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Amount *
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Frequency *
                  </label>
                  <select
                    required
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                  >
                    {frequencies.map((freq) => (
                      <option key={freq} value={freq}>{freq}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Start Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      required
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-500 text-gray-900 dark:text-white font-medium transition-all duration-300 resize-none"
                    placeholder="Additional notes..."
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingSponsorship(null);
                    resetForm();
                  }}
                  className="px-6 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 font-bold text-gray-700 dark:text-gray-300 transition-all duration-300 hover:scale-105"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-4 bg-gradient-to-r from-pink-600 via-rose-600 to-red-600 text-white rounded-xl hover:shadow-2xl hover:shadow-pink-500/50 font-bold transition-all duration-300 hover:scale-105 flex items-center gap-2 group"
                >
                  <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                  <span>{editingSponsorship ? 'Update' : 'Create'} Sponsorship</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
