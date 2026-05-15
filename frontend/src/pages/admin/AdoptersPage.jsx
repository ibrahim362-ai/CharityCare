import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Search, Plus, Eye, Edit2, Trash2, Heart, Users, CheckCircle, Clock, RefreshCw, Sparkles, User, Mail, Phone, Calendar, FileText } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const BG_CHECK = {
  passed:      { label: 'Passed',      cls: 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30' },
  in_progress: { label: 'In Progress', cls: 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-yellow-500 to-orange-600 text-white shadow-lg shadow-yellow-500/30' },
  not_started: { label: 'Not Started', cls: 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg shadow-gray-500/30' },
  failed:      { label: 'Failed',      cls: 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg shadow-red-500/30' },
};

const DOC_STATUS = {
  verified: { label: 'Verified', cls: 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30' },
  pending:  { label: 'Pending',  cls: 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-yellow-500 to-orange-600 text-white shadow-lg shadow-yellow-500/30' },
  rejected: { label: 'Rejected', cls: 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg shadow-red-500/30' },
};

const EMPTY = {
  full_name:'', username:'', email:'', phone:'',
  marital_status:'single', background_check:'not_started',
  documents_status:'pending', status:'pending',
  registered_at: new Date().toISOString().split('T')[0], notes:''
};

const avatarColor = (name) => {
  const colors = ['bg-red-400','bg-blue-400','bg-green-400','bg-yellow-400','bg-purple-400','bg-pink-400','bg-indigo-400','bg-teal-400'];
  let h = 0; for (let c of (name||'')) h = c.charCodeAt(0) + ((h<<5)-h);
  return colors[Math.abs(h) % colors.length];
};
const initials = (name) => (name||'?').split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);

export default function AdoptersPage() {
  const qc = useQueryClient();
  const [search, setSearch]       = useState('');
  const [showModal, setShowModal] = useState(false);
  const [viewItem, setViewItem]   = useState(null);
  const [editing, setEditing]     = useState(null);
  const [form, setForm]           = useState(EMPTY);

  const { data, isLoading } = useQuery(
    ['adopters', search],
    () => api.get(`/adopters?search=${search}`)
  );

  const adopters = data?.data?.adopters || [];
  const stats    = data?.data?.statistics || {};

  const createMut = useMutation(d => api.post('/adopters', d), {
    onSuccess: () => { qc.invalidateQueries('adopters'); toast.success('Adopter registered'); closeModal(); },
    onError:   e => toast.error(e.response?.data?.message || 'Failed'),
  });
  const updateMut = useMutation(({id,d}) => api.put(`/adopters/${id}`, d), {
    onSuccess: () => { qc.invalidateQueries('adopters'); toast.success('Adopter updated'); closeModal(); },
    onError:   e => toast.error(e.response?.data?.message || 'Failed'),
  });
  const deleteMut = useMutation(id => api.delete(`/adopters/${id}`), {
    onSuccess: () => { qc.invalidateQueries('adopters'); toast.success('Adopter deleted'); },
    onError:   e => toast.error(e.response?.data?.message || 'Failed'),
  });

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit   = (a) => {
    setEditing(a);
    setForm({ full_name:a.full_name||'', username:a.username||'', email:a.email||'', phone:a.phone||'',
      marital_status:a.marital_status||'single', background_check:a.background_check||'not_started',
      documents_status:a.documents_status||'pending', status:a.status||'pending',
      registered_at:a.registered_at?.split('T')[0]||'', notes:a.notes||'' });
    setShowModal(true);
  };
  const closeModal = () => { setShowModal(false); setEditing(null); setForm(EMPTY); };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) updateMut.mutate({ id: editing.id, d: form });
    else         createMut.mutate(form);
  };

  const statCards = [
    { label: 'Total Adopters', value: stats.total || 0, icon: Users, gradient: 'from-purple-500 to-pink-600' },
    { label: 'Pending', value: stats.pending || 0, icon: Clock, gradient: 'from-yellow-500 to-orange-600' },
    { label: 'Approved', value: stats.approved || 0, icon: CheckCircle, gradient: 'from-green-500 to-emerald-600' },
    { label: 'Completed', value: stats.completed || 0, icon: Heart, gradient: 'from-pink-500 to-rose-600' },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <RefreshCw className="w-12 h-12 text-purple-500 animate-spin mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading adopters...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 rounded-3xl shadow-2xl shadow-purple-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-rose-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                  <Heart className="w-10 h-10 text-white" />
                </div>
                Adopters & Adoption Applicants
              </h1>
              <p className="text-white/90 text-lg font-medium">
                {stats.total || 0} registered adopters
              </p>
            </div>
            <button
              onClick={openCreate}
              className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30 hover:scale-105"
            >
              <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
              <span className="font-semibold">Register Adopter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {statCards.map(c => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
              <div className={`absolute inset-0 bg-gradient-to-br ${c.gradient} opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity`}></div>
              <div className="relative p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${c.gradient} shadow-lg shadow-${c.gradient.split('-')[1]}-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                </div>
                <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{c.value}</p>
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{c.label}</p>
              </div>
              <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${c.gradient} opacity-0 group-hover:opacity-100 transition-opacity`}></div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-600 opacity-5 dark:opacity-10"></div>
        <div className="relative p-6">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search adopters..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-600 opacity-5 dark:opacity-10"></div>
        <div className="relative p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg shadow-purple-500/30">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Adopters List</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">{adopters.length} adopters</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Adopter</th>
                  <th>Marital Status</th>
                  <th>Background Check</th>
                  <th>Documents</th>
                  <th>Adoptions</th>
                  <th>Registered</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {adopters.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-12">
                      <Heart className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-500 dark:text-gray-400 font-medium">No adopters found</p>
                    </td>
                  </tr>
                ) : (
                  adopters.map(a => (
                    <tr key={a.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/30`}>
                            <span className="text-white font-bold text-lg">{initials(a.full_name)}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">{a.full_name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">@{a.username || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="font-medium text-gray-900 dark:text-white capitalize">{a.marital_status}</span>
                      </td>
                      <td>
                        <span className={BG_CHECK[a.background_check]?.cls || 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg shadow-gray-500/30'}>
                          {BG_CHECK[a.background_check]?.label || a.background_check}
                        </span>
                      </td>
                      <td>
                        <span className={DOC_STATUS[a.documents_status]?.cls || 'px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg shadow-gray-500/30'}>
                          {DOC_STATUS[a.documents_status]?.label || a.documents_status}
                        </span>
                      </td>
                      <td>
                        <span className="font-bold text-gray-900 dark:text-white">{a.adoptions_count}</span>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900 dark:text-white">
                            {a.registered_at ? new Date(a.registered_at).toLocaleDateString() : '—'}
                          </span>
                        </div>
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setViewItem(a)}
                            className="p-2 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all duration-300"
                            title="View"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEdit(a)}
                            className="p-2 text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 rounded-xl hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-all duration-300"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => window.confirm(`Delete ${a.full_name}?`) && deleteMut.mutate(a.id)}
                            className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-300"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700">
            {/* Modal Header with Gradient */}
            <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 p-6">
              {/* Animated background blur orbs */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
              
              <div className="relative flex items-center gap-3">
                <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">
                  {editing ? 'Edit Adopter' : 'Register New Adopter'}
                </h2>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        required
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        value={form.full_name}
                        onChange={e => setForm({ ...form, full_name: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Username</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        placeholder="auto-generated"
                        value={form.username}
                        onChange={e => setForm({ ...form, username: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        value={form.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Phone</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        value={form.phone}
                        onChange={e => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Marital Status</label>
                    <div className="relative">
                      <Heart className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        value={form.marital_status}
                        onChange={e => setForm({ ...form, marital_status: e.target.value })}
                      >
                        {['single', 'married', 'divorced', 'widowed'].map(v => (
                          <option key={v} value={v} className="capitalize">
                            {v.charAt(0).toUpperCase() + v.slice(1)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Background Check</label>
                    <div className="relative">
                      <CheckCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        value={form.background_check}
                        onChange={e => setForm({ ...form, background_check: e.target.value })}
                      >
                        <option value="not_started">Not Started</option>
                        <option value="in_progress">In Progress</option>
                        <option value="passed">Passed</option>
                        <option value="failed">Failed</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Documents Status</label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        value={form.documents_status}
                        onChange={e => setForm({ ...form, documents_status: e.target.value })}
                      >
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Status</label>
                    <div className="relative">
                      <CheckCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <select
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        value={form.status}
                        onChange={e => setForm({ ...form, status: e.target.value })}
                      >
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="completed">Completed</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Registered Date</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="date"
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        value={form.registered_at}
                        onChange={e => setForm({ ...form, registered_at: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Notes</label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                      <textarea
                        className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                        rows="2"
                        value={form.notes}
                        onChange={e => setForm({ ...form, notes: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createMut.isLoading || updateMut.isLoading}
                    className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 flex items-center gap-2 font-semibold group disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                  >
                    <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                    {createMut.isLoading || updateMut.isLoading ? 'Saving...' : editing ? 'Update Adopter' : 'Register Adopter'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Modal */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-700">
            {/* Modal Header with Gradient */}
            <div className="relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 p-6">
              {/* Animated background blur orbs */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
              
              <div className="relative flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-2xl">{initials(viewItem.full_name)}</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{viewItem.full_name}</h2>
                  <p className="text-white/80 font-medium">@{viewItem.username || '—'}</p>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <div className="space-y-3">
                {[
                  { icon: Mail, label: 'Email', value: viewItem.email || '—' },
                  { icon: Phone, label: 'Phone', value: viewItem.phone || '—' },
                  { icon: Heart, label: 'Marital Status', value: viewItem.marital_status },
                  { icon: CheckCircle, label: 'Background Check', value: BG_CHECK[viewItem.background_check]?.label || viewItem.background_check },
                  { icon: FileText, label: 'Documents', value: DOC_STATUS[viewItem.documents_status]?.label || viewItem.documents_status },
                  { icon: CheckCircle, label: 'Status', value: viewItem.status },
                  { icon: Users, label: 'Adoptions', value: viewItem.adoptions_count },
                  { icon: Calendar, label: 'Registered', value: viewItem.registered_at ? new Date(viewItem.registered_at).toLocaleDateString() : '—' },
                  { icon: FileText, label: 'Notes', value: viewItem.notes || '—' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white capitalize">{value}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => {
                    setViewItem(null);
                    openEdit(viewItem);
                  }}
                  className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-300 font-semibold"
                >
                  Edit
                </button>
                <button
                  onClick={() => setViewItem(null)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 flex items-center gap-2 font-semibold group hover:scale-105"
                >
                  <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
