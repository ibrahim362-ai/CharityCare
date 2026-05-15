import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  UserPlus,
  Baby,
  Users,
  Heart,
  Home,
  RefreshCw,
  Sparkles,
  Calendar,
  Filter,
  Image as ImageIcon
} from 'lucide-react';
import { childrenService } from '../../services/childrenService';
import toast from 'react-hot-toast';

export default function ManageChildrenPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ page: 1, limit: 10, status: '', gender: '', search: '' });
  const [showModal, setShowModal] = useState(false);
  const [editingChild, setEditingChild] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    dob: '',
    gender: 'male',
    health_status: '',
    education_status: '',
    background_story: '',
    special_needs: '',
    status: 'active'
  });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  const { data, isLoading, refetch } = useQuery(
    ['children-admin', filters], 
    () => childrenService.getAll(filters)
  );

  const createMutation = useMutation(
    (formData) => childrenService.create(formData),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('children-admin');
        toast.success('Child registered successfully');
        setShowModal(false);
        resetForm();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to register child');
      }
    }
  );

  const updateMutation = useMutation(
    ({ id, data }) => childrenService.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('children-admin');
        toast.success('Child updated successfully');
        setShowModal(false);
        resetForm();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update child');
      }
    }
  );

  const deleteMutation = useMutation(
    (id) => childrenService.delete(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('children-admin');
        toast.success('Child deleted successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete child');
      }
    }
  );

  const resetForm = () => {
    setFormData({
      name: '',
      dob: '',
      gender: 'male',
      health_status: '',
      education_status: '',
      background_story: '',
      special_needs: '',
      status: 'active'
    });
    setPhotoFile(null);
    setPhotoPreview(null);
    setEditingChild(null);
  };

  const handleOpenModal = (child = null) => {
    if (child) {
      setEditingChild(child);
      setFormData({
        name: child.name,
        dob: child.dob?.split('T')[0] || '',
        gender: child.gender || 'male',
        health_status: child.health_status || '',
        education_status: child.education_status || '',
        background_story: child.background_story || '',
        special_needs: child.special_needs || '',
        status: child.status || 'active'
      });
      setPhotoPreview(child.profile_photo);
    } else {
      resetForm();
    }
    setShowModal(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const submitData = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key]) {
        submitData.append(key, formData[key]);
      }
    });
    
    if (photoFile) {
      submitData.append('profile_photo', photoFile);
    }

    if (editingChild) {
      updateMutation.mutate({ id: editingChild.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleDelete = (child) => {
    if (window.confirm(`Are you sure you want to delete ${child.name}?`)) {
      deleteMutation.mutate(child.id);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: 'badge-success',
      adopted: 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 border border-blue-200 dark:from-blue-900/50 dark:to-blue-800/50 dark:text-blue-300 dark:border-blue-700',
      fostered: 'badge-warning',
      inactive: 'bg-gradient-to-r from-gray-50 to-gray-100 text-gray-700 border border-gray-200 dark:from-gray-900/50 dark:to-gray-800/50 dark:text-gray-300 dark:border-gray-700'
    };
    return badges[status] || badges.active;
  };

  const stats = {
    total: data?.data?.children?.length || 0,
    active: data?.data?.children?.filter(c => c.status === 'active').length || 0,
    adopted: data?.data?.children?.filter(c => c.status === 'adopted').length || 0,
    fostered: data?.data?.children?.filter(c => c.status === 'fostered').length || 0,
  };

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-pink-500 via-rose-600 to-red-600 rounded-3xl shadow-2xl shadow-pink-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-rose-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-red-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
              <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                <Baby className="w-10 h-10 text-white" />
              </div>
              Manage Children
            </h1>
            <p className="text-white/90 text-lg font-medium">
              {stats.total} children registered
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => refetch()}
              className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30"
            >
              <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
              <span className="font-semibold">Refresh</span>
            </button>
            <button
              onClick={() => handleOpenModal()}
              className="px-6 py-3 bg-white text-pink-600 rounded-2xl hover:bg-white/90 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl font-semibold"
            >
              <UserPlus className="w-5 h-5" />
              Register Child
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500 to-rose-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg shadow-pink-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Baby className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{stats.total}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Total Children</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Heart className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{stats.active}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Active</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Home className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{stats.adopted}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Adopted</p>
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
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{stats.fostered}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Fostered</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      {/* Filters */}
      <div className="card relative overflow-hidden">
        <div className="absolute top-6 right-6 p-3 bg-gradient-to-br from-pink-500 to-rose-600 rounded-2xl shadow-lg shadow-pink-500/30">
          <Filter className="w-6 h-6 text-white" />
        </div>
        
        <div className="mb-6">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
            Search & Filter
          </h3>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Find children by name, status, or gender</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search children..." 
              className="input pl-10"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            />
          </div>
          <select
            className="input"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="adopted">Adopted</option>
            <option value="fostered">Fostered</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            className="input"
            value={filters.gender}
            onChange={(e) => setFilters({ ...filters, gender: e.target.value, page: 1 })}
          >
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      {/* Children Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Photo</th>
                <th>Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="6" className="text-center py-12">
                  <div className="spinner w-8 h-8 mx-auto"></div>
                  <p className="text-gray-500 dark:text-gray-400 mt-2">Loading children...</p>
                </td></tr>
              ) : data?.data?.children?.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-12 text-gray-500 dark:text-gray-400">
                  <Baby className="w-12 h-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
                  No children found
                </td></tr>
              ) : (
                data?.data?.children?.map((child) => (
                  <tr key={child.id} className="group">
                    <td>
                      <div className="w-14 h-14 rounded-full overflow-hidden bg-gradient-to-br from-pink-500 to-rose-600 shadow-lg">
                        <img 
                          src={child.profile_photo || '/placeholder.jpg'} 
                          alt={child.name} 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                    </td>
                    <td>
                      <p className="font-semibold text-gray-900 dark:text-white">{child.name}</p>
                    </td>
                    <td>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{child.age || 'N/A'}</p>
                    </td>
                    <td>
                      <p className="text-sm text-gray-700 dark:text-gray-300 capitalize">{child.gender}</p>
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(child.status)}`}>
                        {child.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleOpenModal(child)}
                          className="p-2 text-blue-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 dark:hover:from-blue-900/30 dark:hover:to-blue-800/30 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20" 
                          title="Edit"
                        >
                          <Edit className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(child)}
                          className="p-2 text-red-600 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 dark:hover:from-red-900/30 dark:hover:to-red-800/30 rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-red-500/20" 
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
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

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-up border border-gray-100 dark:border-gray-700">
            <div className="relative overflow-hidden bg-gradient-to-br from-pink-500 via-rose-600 to-red-600 p-6">
              {/* Animated background blur orbs */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-rose-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
              
              <div className="relative">
                <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                  <div className="p-2 bg-white/20 backdrop-blur-xl rounded-xl">
                    {editingChild ? <Edit className="w-7 h-7 text-white" /> : <UserPlus className="w-7 h-7 text-white" />}
                  </div>
                  {editingChild ? 'Edit Child' : 'Register New Child'}
                </h2>
              </div>
            </div>
            
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Photo Upload */}
                <div className="flex flex-col items-center">
                  <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-pink-500 to-rose-600 shadow-2xl mb-4 border-4 border-white dark:border-gray-700">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white">
                        <ImageIcon className="w-12 h-12" />
                      </div>
                    )}
                  </div>
                  <label className="px-6 py-3 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 text-gray-800 dark:text-gray-100 rounded-xl hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-600 dark:hover:to-gray-700 transition-all duration-300 font-semibold shadow-sm hover:shadow-md cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                    Upload Photo
                  </label>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      className="input"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Date of Birth *
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="date"
                        required
                        className="input pl-10"
                        value={formData.dob}
                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Gender *
                    </label>
                    <select
                      required
                      className="input"
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Status
                    </label>
                    <select
                      className="input"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="active">Active</option>
                      <option value="adopted">Adopted</option>
                      <option value="fostered">Fostered</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Health Status
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., Good, Needs attention"
                      value={formData.health_status}
                      onChange={(e) => setFormData({ ...formData, health_status: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Education Status
                    </label>
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g., Grade 5, Not enrolled"
                      value={formData.education_status}
                      onChange={(e) => setFormData({ ...formData, education_status: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Background Story
                    </label>
                    <textarea
                      className="input"
                      rows="3"
                      placeholder="Tell us about this child's background..."
                      value={formData.background_story}
                      onChange={(e) => setFormData({ ...formData, background_story: e.target.value })}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Special Needs
                    </label>
                    <textarea
                      className="input"
                      rows="2"
                      placeholder="Any special needs or requirements..."
                      value={formData.special_needs}
                      onChange={(e) => setFormData({ ...formData, special_needs: e.target.value })}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="px-6 py-3 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 text-gray-800 dark:text-gray-100 rounded-xl hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-600 dark:hover:to-gray-700 transition-all duration-300 font-semibold shadow-sm hover:shadow-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createMutation.isLoading || updateMutation.isLoading}
                    className="px-6 py-3 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-xl hover:from-rose-600 hover:to-pink-500 transition-all duration-300 font-semibold shadow-lg shadow-pink-500/30 hover:shadow-xl hover:shadow-pink-500/40 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {createMutation.isLoading || updateMutation.isLoading
                      ? 'Saving...'
                      : editingChild
                      ? 'Update Child'
                      : 'Register Child'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
