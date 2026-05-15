import { useState } from 'react';
import { 
  User, 
  Settings, 
  Clock, 
  FileText, 
  Calendar,
  Bell,
  Lock,
  Heart,
  Package,
  Stethoscope,
  ShieldCheck,
  Edit,
  Save,
  Camera,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Award,
  Activity
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';

export default function StaffProfilePage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user?.name || 'Abebe Kebede',
    email: user?.email || 'abebe.kebede@staff.com',
    phone: '+251911234567',
    address: 'Addis Ababa, Ethiopia',
    emergency_contact: '+251922345678',
    id_number: 'ID-2024-001',
    role: user?.role || 'caregiver',
    bio: 'Dedicated caregiver with 5 years of experience in child care.',
    joined_date: '2024-01-15'
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'tasks', label: 'My Tasks', icon: FileText },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const getRoleInfo = (role) => {
    const roles = {
      caregiver: { label: 'Caregiver (Joollee Eegu)', icon: Heart, color: 'green' },
      inventory_manager: { label: 'Inventory Manager', icon: Package, color: 'blue' },
      nurse: { label: 'Nurse (Hojjetaa Fayyaa)', icon: Stethoscope, color: 'red' },
      security: { label: 'Security (Zabanyaa)', icon: ShieldCheck, color: 'gray' }
    };
    return roles[role] || roles.caregiver;
  };

  const roleInfo = getRoleInfo(profileData.role);
  const RoleIcon = roleInfo.icon;

  const handleSaveProfile = () => {
    // API call to update profile
    toast.success('Profile updated successfully!');
    setIsEditing(false);
  };

  const renderProfileTab = () => (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 text-white">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <RoleIcon className="w-12 h-12" />
            </div>
            <button className="absolute bottom-0 right-0 p-2 bg-white text-blue-600 rounded-full shadow-lg hover:bg-gray-100">
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-3xl font-bold">{profileData.name}</h2>
            <p className="text-blue-100 mt-1">{roleInfo.label}</p>
            <div className="flex items-center gap-4 mt-3">
              <span className="px-3 py-1 bg-white/20 rounded-full text-sm backdrop-blur-sm">
                ID: {profileData.id_number}
              </span>
              <span className="px-3 py-1 bg-green-500/30 rounded-full text-sm backdrop-blur-sm">
                ● Active
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-6 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 flex items-center gap-2"
          >
            {isEditing ? <Save className="w-5 h-5" /> : <Edit className="w-5 h-5" />}
            {isEditing ? 'Save' : 'Edit Profile'}
          </button>
        </div>
      </div>

      {/* Profile Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Personal Information
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400">Full Name</label>
              {isEditing ? (
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                  className="w-full mt-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white mt-1">{profileData.name}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Mail className="w-4 h-4" /> Email
              </label>
              {isEditing ? (
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  className="w-full mt-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white mt-1">{profileData.email}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Phone className="w-4 h-4" /> Phone
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                  className="w-full mt-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white mt-1">{profileData.phone}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <MapPin className="w-4 h-4" /> Address
              </label>
              {isEditing ? (
                <textarea
                  value={profileData.address}
                  onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                  rows="2"
                  className="w-full mt-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white mt-1">{profileData.address}</p>
              )}
            </div>
          </div>
        </div>

        {/* Work Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-blue-600" />
            Work Information
          </h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400">Role</label>
              <p className="font-medium text-gray-900 dark:text-white mt-1">{roleInfo.label}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400">Employee ID</label>
              <p className="font-medium text-gray-900 dark:text-white mt-1">{profileData.id_number}</p>
            </div>
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400">Joined Date</label>
              <p className="font-medium text-gray-900 dark:text-white mt-1">
                {new Date(profileData.joined_date).toLocaleDateString()}
              </p>
            </div>
            <div>
              <label className="text-sm text-gray-600 dark:text-gray-400">Emergency Contact</label>
              {isEditing ? (
                <input
                  type="tel"
                  value={profileData.emergency_contact}
                  onChange={(e) => setProfileData({ ...profileData, emergency_contact: e.target.value })}
                  className="w-full mt-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white mt-1">{profileData.emergency_contact}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">About Me</h3>
        {isEditing ? (
          <textarea
            value={profileData.bio}
            onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
            rows="4"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          />
        ) : (
          <p className="text-gray-700 dark:text-gray-300">{profileData.bio}</p>
        )}
      </div>

      {isEditing && (
        <div className="flex justify-end gap-3">
          <button
            onClick={() => setIsEditing(false)}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveProfile}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 flex items-center gap-2"
          >
            <Save className="w-5 h-5" />
            Save Changes
          </button>
        </div>
      )}
    </div>
  );

  const renderAttendanceTab = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-blue-600" />
          Attendance History
        </h3>
        
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
            <p className="text-sm text-green-600 dark:text-green-400">Present Days</p>
            <p className="text-2xl font-bold text-green-700 dark:text-green-300 mt-1">24</p>
          </div>
          <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
            <p className="text-sm text-red-600 dark:text-red-400">Absent Days</p>
            <p className="text-2xl font-bold text-red-700 dark:text-red-300 mt-1">2</p>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
            <p className="text-sm text-blue-600 dark:text-blue-400">Total Hours</p>
            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">192</p>
          </div>
          <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
            <p className="text-sm text-purple-600 dark:text-purple-400">Avg Hours/Day</p>
            <p className="text-2xl font-bold text-purple-700 dark:text-purple-300 mt-1">8</p>
          </div>
        </div>

        {/* Recent Attendance */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Check In</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Check Out</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Hours</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {[1, 2, 3, 4, 5].map((i) => (
                <tr key={i}>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                    {new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">08:00 AM</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">05:00 PM</td>
                  <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">8h</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                      Present
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderTasksTab = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-600" />
          My Tasks
        </h3>
        
        <div className="space-y-4">
          {[
            { title: 'Morning child care routine', status: 'completed', priority: 'high' },
            { title: 'Prepare lunch for children', status: 'in-progress', priority: 'high' },
            { title: 'Afternoon activities', status: 'pending', priority: 'medium' },
            { title: 'Evening cleanup', status: 'pending', priority: 'low' }
          ].map((task, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="flex items-center gap-3">
                <input type="checkbox" checked={task.status === 'completed'} className="w-5 h-5 text-blue-600 rounded" />
                <div>
                  <p className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                    {task.title}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Priority: <span className={`font-semibold ${
                      task.priority === 'high' ? 'text-red-600' : 
                      task.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>{task.priority}</span>
                  </p>
                </div>
              </div>
              <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                task.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                task.status === 'in-progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
                'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
              }`}>
                {task.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderScheduleTab = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          Work Schedule
        </h3>
        
        <div className="grid grid-cols-7 gap-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-center font-semibold text-gray-700 dark:text-gray-300 py-2">
              {day}
            </div>
          ))}
          {Array.from({ length: 35 }, (_, i) => (
            <div
              key={i}
              className={`aspect-square flex items-center justify-center rounded-lg ${
                i % 7 === 0 || i % 7 === 6
                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                  : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 cursor-pointer'
              }`}
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-blue-600" />
          Notifications
        </h3>
        
        <div className="space-y-3">
          {[
            { title: 'New task assigned', time: '2 hours ago', type: 'info', unread: true },
            { title: 'Attendance marked', time: '5 hours ago', type: 'success', unread: true },
            { title: 'Schedule updated', time: '1 day ago', type: 'warning', unread: false },
            { title: 'Profile updated successfully', time: '2 days ago', type: 'success', unread: false }
          ].map((notif, i) => (
            <div
              key={i}
              className={`p-4 rounded-lg border ${
                notif.unread
                  ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                  : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className={`font-medium ${notif.unread ? 'text-blue-900 dark:text-blue-300' : 'text-gray-900 dark:text-white'}`}>
                    {notif.title}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{notif.time}</p>
                </div>
                {notif.unread && (
                  <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSettingsTab = () => (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-blue-600" />
          Change Password
        </h3>
        
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Current Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              New Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirm New Password
            </label>
            <input
              type="password"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <button className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700">
            Update Password
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Notification Preferences</h3>
        
        <div className="space-y-3">
          {[
            { label: 'Email notifications', checked: true },
            { label: 'SMS notifications', checked: false },
            { label: 'Task reminders', checked: true },
            { label: 'Schedule updates', checked: true }
          ].map((pref, i) => (
            <label key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer">
              <span className="text-gray-900 dark:text-white">{pref.label}</span>
              <input
                type="checkbox"
                defaultChecked={pref.checked}
                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg mb-6 overflow-x-auto">
          <div className="flex border-b border-gray-200 dark:border-gray-700">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'profile' && renderProfileTab()}
        {activeTab === 'attendance' && renderAttendanceTab()}
        {activeTab === 'tasks' && renderTasksTab()}
        {activeTab === 'schedule' && renderScheduleTab()}
        {activeTab === 'notifications' && renderNotificationsTab()}
        {activeTab === 'settings' && renderSettingsTab()}
      </div>
    </div>
  );
}
