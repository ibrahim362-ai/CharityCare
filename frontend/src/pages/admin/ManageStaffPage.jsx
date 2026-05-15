import { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff,
  UserPlus,
  Shield,
  Heart,
  Package,
  Stethoscope,
  ShieldCheck,
  Copy,
  CheckCircle,
  X,
  AlertTriangle,
  Printer
} from 'lucide-react';
import toast from 'react-hot-toast';
import { staffAPI } from '../../services/staffService';

export default function ManageStaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [generatedCredentials, setGeneratedCredentials] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const staffRoles = [
    { value: 'caregiver', label: 'Caregiver (Joollee Eegu)', icon: Heart, color: 'green' },
    { value: 'inventory_manager', label: 'Inventory Manager', icon: Package, color: 'blue' },
    { value: 'nurse', label: 'Nurse (Hojjetaa Fayyaa)', icon: Stethoscope, color: 'red' },
    { value: 'security', label: 'Security (Zabanyaa)', icon: ShieldCheck, color: 'gray' }
  ];

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'caregiver',
    address: '',
    emergency_contact: '',
    id_number: ''
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const response = await staffAPI.getAll({ role: filterRole !== 'all' ? filterRole : undefined, search: searchTerm });
      setStaff(response.data);
    } catch (error) {
      console.error('Fetch staff error:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch staff');
    } finally {
      setLoading(false);
    }
  };

  const generateUsername = (name) => {
    return name.toLowerCase().replace(/\s+/g, '.');
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (selectedStaff) {
        // Update existing staff
        const response = await staffAPI.update(selectedStaff.id, formData);
        toast.success('Staff updated successfully!');
      } else {
        // Register new staff
        const response = await staffAPI.register(formData);
        setGeneratedCredentials({
          username: response.data.username,
          password: response.data.password
        });
        toast.success('Staff registered successfully!');
      }
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        role: 'caregiver',
        address: '',
        emergency_contact: '',
        id_number: ''
      });
      
      fetchStaff();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || 'Failed to save staff');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this staff member?')) return;
    
    try {
      await staffAPI.delete(id);
      toast.success('Staff deleted successfully');
      fetchStaff();
    } catch (error) {
      console.error('Delete error:', error);
      toast.error(error.response?.data?.message || 'Failed to delete staff');
    }
  };

  const handleEdit = (staffMember) => {
    setSelectedStaff(staffMember);
    setFormData({
      name: staffMember.name,
      email: staffMember.email,
      phone: staffMember.phone,
      role: staffMember.role,
      address: staffMember.address || '',
      emergency_contact: staffMember.emergency_contact || '',
      id_number: staffMember.id_number || ''
    });
    setShowModal(true);
  };

  const handleViewDetail = (staffMember) => {
    setSelectedStaff(staffMember);
    setShowPassword(false); // Reset password visibility when opening modal
    setShowDetailModal(true);
  };

  const handleResetPassword = async (staffMember) => {
    try {
      const response = await staffAPI.resetPassword(staffMember.id);
      
      // Update local state
      setStaff(staff.map(s => 
        s.id === staffMember.id 
          ? { ...s, password: response.data.password }
          : s
      ));
      
      setSelectedStaff({ ...staffMember, password: response.data.password });
      
      toast.success('Password reset successfully! New password copied to clipboard.');
      copyToClipboard(response.data.password);
    } catch (error) {
      console.error('Reset password error:', error);
      toast.error(error.response?.data?.message || 'Failed to reset password');
    }
  };

  const handlePrintCredentials = (staffMember) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Staff Credentials - ${staffMember.name}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 40px;
              max-width: 600px;
              margin: 0 auto;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 3px solid #2563eb;
              padding-bottom: 20px;
            }
            .logo {
              font-size: 24px;
              font-weight: bold;
              color: #2563eb;
              margin-bottom: 10px;
            }
            .credentials {
              background: #f3f4f6;
              padding: 30px;
              border-radius: 10px;
              margin: 20px 0;
            }
            .credential-item {
              margin: 15px 0;
              padding: 15px;
              background: white;
              border-radius: 5px;
            }
            .label {
              font-size: 12px;
              color: #6b7280;
              margin-bottom: 5px;
            }
            .value {
              font-size: 18px;
              font-weight: bold;
              font-family: 'Courier New', monospace;
              color: #1f2937;
            }
            .info {
              margin-top: 30px;
              padding: 20px;
              background: #fef3c7;
              border-left: 4px solid #f59e0b;
              border-radius: 5px;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              font-size: 12px;
              color: #6b7280;
            }
            @media print {
              body { padding: 20px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">CharityCare</div>
            <h2>Staff Login Credentials</h2>
          </div>
          
          <div style="margin-bottom: 20px;">
            <p><strong>Staff Name:</strong> ${staffMember.name}</p>
            <p><strong>Role:</strong> ${staffRoles.find(r => r.value === staffMember.role)?.label}</p>
            <p><strong>Employee ID:</strong> ${staffMember.id_number}</p>
            <p><strong>Date Issued:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
          
          <div class="credentials">
            <div class="credential-item">
              <div class="label">Username</div>
              <div class="value">${staffMember.username}</div>
            </div>
            <div class="credential-item">
              <div class="label">Password</div>
              <div class="value">${staffMember.password}</div>
            </div>
          </div>
          
          <div class="info">
            <strong>⚠️ Important Security Notice:</strong>
            <ul style="margin: 10px 0; padding-left: 20px;">
              <li>Keep these credentials secure and confidential</li>
              <li>Change your password after first login</li>
              <li>Do not share your credentials with anyone</li>
              <li>Contact admin if you forget your password</li>
            </ul>
          </div>
          
          <div class="footer">
            <p>CharityCare Staff Management System</p>
            <p>This document contains sensitive information. Handle with care.</p>
          </div>
          
          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const getRoleIcon = (role) => {
    const roleObj = staffRoles.find(r => r.value === role);
    return roleObj ? roleObj.icon : Users;
  };

  const getRoleColor = (role) => {
    const roleObj = staffRoles.find(r => r.value === role);
    return roleObj ? roleObj.color : 'gray';
  };

  const filteredStaff = staff.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         s.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || s.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Staff Management</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Register and manage staff members</p>
        </div>
        <button
          onClick={() => {
            setSelectedStaff(null);
            setFormData({
              name: '',
              email: '',
              phone: '',
              role: 'caregiver',
              address: '',
              emergency_contact: '',
              id_number: ''
            });
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
        >
          <UserPlus className="w-5 h-5" />
          Register Staff
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {staffRoles.map((role) => {
          const Icon = role.icon;
          const count = staff.filter(s => s.role === role.value).length;
          return (
            <div key={role.value} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">{role.label}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{count}</p>
                </div>
                <div className={`p-3 bg-${role.color}-100 dark:bg-${role.color}-900/20 rounded-lg`}>
                  <Icon className={`w-8 h-8 text-${role.color}-600`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search staff by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="all">All Roles</option>
            {staffRoles.map(role => (
              <option key={role.value} value={role.value}>{role.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Staff Member
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Role
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Username
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No staff members found
                  </td>
                </tr>
              ) : (
                filteredStaff.map((staffMember) => {
                  const Icon = getRoleIcon(staffMember.role);
                  const roleColor = getRoleColor(staffMember.role);
                  return (
                    <tr key={staffMember.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`w-10 h-10 bg-${roleColor}-100 dark:bg-${roleColor}-900/20 rounded-full flex items-center justify-center`}>
                            <Icon className={`w-5 h-5 text-${roleColor}-600`} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {staffMember.name}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {staffMember.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-${roleColor}-100 text-${roleColor}-800 dark:bg-${roleColor}-900/20 dark:text-${roleColor}-400`}>
                          {staffRoles.find(r => r.value === staffMember.role)?.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {staffMember.phone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                        {staffMember.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          staffMember.status === 'active' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' 
                            : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                        }`}>
                          {staffMember.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewDetail(staffMember)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400"
                            title="View Details"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleEdit(staffMember)}
                            className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400"
                            title="Edit"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(staffMember.id)}
                            className="text-red-600 hover:text-red-900 dark:text-red-400"
                            title="Delete"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {selectedStaff ? 'Edit Staff' : 'Register New Staff'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setGeneratedCredentials(null);
                  }}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {generatedCredentials && (
                <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h3 className="font-semibold text-green-900 dark:text-green-400">
                      Staff Registered Successfully!
                    </h3>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between bg-white dark:bg-gray-700 p-3 rounded">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Username</p>
                        <p className="font-mono font-semibold text-gray-900 dark:text-white">
                          {generatedCredentials.username}
                        </p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(generatedCredentials.username)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between bg-white dark:bg-gray-700 p-3 rounded">
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Password</p>
                        <p className="font-mono font-semibold text-gray-900 dark:text-white">
                          {generatedCredentials.password}
                        </p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(generatedCredentials.password)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400 mt-3">
                    ⚠️ Please save these credentials! They won't be shown again.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Role *
                    </label>
                    <select
                      required
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      {staffRoles.map(role => (
                        <option key={role.value} value={role.value}>{role.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      ID Number
                    </label>
                    <input
                      type="text"
                      value={formData.id_number}
                      onChange={(e) => setFormData({ ...formData, id_number: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Emergency Contact
                    </label>
                    <input
                      type="tel"
                      value={formData.emergency_contact}
                      onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Address
                  </label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setGeneratedCredentials(null);
                    }}
                    className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700"
                  >
                    {selectedStaff ? 'Update Staff' : 'Register Staff'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedStaff && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Staff Details
                </h2>
                <button
                  onClick={() => setShowDetailModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-4 pb-4 border-b dark:border-gray-700">
                  <div className={`w-16 h-16 bg-${getRoleColor(selectedStaff.role)}-100 dark:bg-${getRoleColor(selectedStaff.role)}-900/20 rounded-full flex items-center justify-center`}>
                    {(() => {
                      const Icon = getRoleIcon(selectedStaff.role);
                      return <Icon className={`w-8 h-8 text-${getRoleColor(selectedStaff.role)}-600`} />;
                    })()}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {selectedStaff.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {staffRoles.find(r => r.value === selectedStaff.role)?.label}
                    </p>
                  </div>
                </div>

                {/* Login Credentials Section */}
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-3 flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Login Credentials
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white dark:bg-gray-700 p-3 rounded-lg">
                      <div className="flex-1">
                        <p className="text-xs text-gray-600 dark:text-gray-400">Username</p>
                        <p className="font-mono font-semibold text-gray-900 dark:text-white">
                          {selectedStaff.username}
                        </p>
                      </div>
                      <button
                        onClick={() => copyToClipboard(selectedStaff.username)}
                        className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                        title="Copy Username"
                      >
                        <Copy className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between bg-white dark:bg-gray-700 p-3 rounded-lg">
                      <div className="flex-1">
                        <p className="text-xs text-gray-600 dark:text-gray-400">Password</p>
                        <p className="font-mono font-semibold text-gray-900 dark:text-white">
                          {showPassword ? (selectedStaff.password || '••••••••••••') : '••••••••••••'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="p-2 text-gray-600 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors"
                          title={showPassword ? "Hide Password" : "Show Password"}
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                        <button
                          onClick={() => copyToClipboard(selectedStaff.password || '')}
                          className="p-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded transition-colors"
                          title="Copy Password"
                        >
                          <Copy className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-3 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    Keep these credentials secure and share only with the staff member
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Email</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedStaff.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Phone</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedStaff.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Employee ID</p>
                    <p className="font-medium text-gray-900 dark:text-white">{selectedStaff.id_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Status</p>
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      selectedStaff.status === 'active' 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                    }`}>
                      {selectedStaff.status}
                    </span>
                  </div>
                  {selectedStaff.address && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Address</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedStaff.address}</p>
                    </div>
                  )}
                  {selectedStaff.emergency_contact && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Emergency Contact</p>
                      <p className="font-medium text-gray-900 dark:text-white">{selectedStaff.emergency_contact}</p>
                    </div>
                  )}
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Registered Date</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {new Date(selectedStaff.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between gap-3 pt-6 border-t dark:border-gray-700 mt-6">
                <div className="flex gap-3">
                  <button
                    onClick={() => handleResetPassword(selectedStaff)}
                    className="px-6 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex items-center gap-2"
                  >
                    <Shield className="w-5 h-5" />
                    Reset Password
                  </button>
                  <button
                    onClick={() => handlePrintCredentials(selectedStaff)}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  >
                    <Printer className="w-5 h-5" />
                    Print Credentials
                  </button>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setShowDetailModal(false);
                      handleEdit(selectedStaff);
                    }}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700"
                  >
                    Edit Staff
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
