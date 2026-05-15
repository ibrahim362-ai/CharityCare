import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Search, Calendar, CheckCircle, XCircle, Clock, Users, RefreshCw, Sparkles, User } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AttendancePage() {
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch attendance statistics
  const { data: statsData } = useQuery(
    ['attendance-stats', selectedDate],
    () => api.get(`/attendance/statistics?date=${selectedDate}`)
  );

  // Fetch attendance log
  const { data: attendanceData, isLoading } = useQuery(
    ['attendance-log', selectedDate, searchTerm],
    () => {
      const params = new URLSearchParams();
      params.append('date', selectedDate);
      if (searchTerm) params.append('search', searchTerm);
      return api.get(`/attendance?${params.toString()}`);
    }
  );

  // Check-in mutation
  const checkInMutation = useMutation(
    (staffId) => api.post('/attendance/check-in', { staff_id: staffId, date: selectedDate }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('attendance-log');
        queryClient.invalidateQueries('attendance-stats');
        toast.success('Checked in successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to check in');
      }
    }
  );

  // Check-out mutation
  const checkOutMutation = useMutation(
    (attendanceId) => api.put(`/attendance/${attendanceId}/check-out`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('attendance-log');
        queryClient.invalidateQueries('attendance-stats');
        toast.success('Checked out successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to check out');
      }
    }
  );

  const stats = statsData?.data?.statistics || {
    present: 0,
    absent: 0,
    total_staff: 0
  };

  const attendanceLog = attendanceData?.data?.attendance || [];

  const formatTime = (timeString) => {
    if (!timeString) return '—';
    return new Date(timeString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateHours = (checkIn, checkOut) => {
    if (!checkIn || !checkOut) return '—';
    const diff = new Date(checkOut) - new Date(checkIn);
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <RefreshCw className="w-12 h-12 text-green-500 animate-spin mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Loading attendance...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 rounded-3xl shadow-2xl shadow-green-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-teal-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                  <CheckCircle className="w-10 h-10 text-white" />
                </div>
                Attendance
              </h1>
              <p className="text-white/90 text-lg font-medium">
                Track staff check-in and check-out for {new Date(selectedDate).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={() => {
                queryClient.invalidateQueries('attendance-log');
                queryClient.invalidateQueries('attendance-stats');
              }}
              className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30"
            >
              <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
              <span className="font-semibold">Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <CheckCircle className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{stats.present}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Present Today</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-pink-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 shadow-lg shadow-red-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <XCircle className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{stats.absent}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Absent Today</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Users className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{stats.total_staff}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Total Staff</p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      {/* Filters */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10"></div>
        <div className="relative p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search staff member..."
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="date"
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-900 dark:text-white font-medium transition-all duration-300"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Log */}
      <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10"></div>
        <div className="relative p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Attendance Log</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">{attendanceLog.length} staff members</p>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Status</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Hours</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {attendanceLog.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12">
                      <Users className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                      <p className="text-gray-500 dark:text-gray-400 font-medium">No attendance records found</p>
                    </td>
                  </tr>
                ) : (
                  attendanceLog.map((record) => (
                    <tr key={record.id || record.staff_id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30">
                            <span className="text-white font-bold text-lg">
                              {record.staff_name?.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {record.staff_name}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                              {record.staff_role}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        {record.status === 'not recorded' ? (
                          <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg shadow-gray-500/30">
                            Not Recorded
                          </span>
                        ) : record.check_out ? (
                          <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30">
                            Checked Out
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg shadow-blue-500/30">
                            Checked In
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900 dark:text-white">
                            {formatTime(record.check_in)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900 dark:text-white">
                            {formatTime(record.check_out)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <span className="font-bold text-gray-900 dark:text-white">
                          {calculateHours(record.check_in, record.check_out)}
                        </span>
                      </td>
                      <td className="text-right">
                        {record.status === 'not recorded' ? (
                          <button
                            onClick={() => checkInMutation.mutate(record.staff_id)}
                            disabled={checkInMutation.isLoading}
                            className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all duration-300 flex items-center gap-2 font-semibold group disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
                          >
                            <CheckCircle className="w-4 h-4 group-hover:scale-110 transition-transform" />
                            Check In
                          </button>
                        ) : !record.check_out ? (
                          <button
                            onClick={() => checkOutMutation.mutate(record.id)}
                            disabled={checkOutMutation.isLoading}
                            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-xl hover:shadow-lg hover:shadow-orange-500/30 transition-all duration-300 flex items-center gap-2 font-semibold group disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
                          >
                            <Clock className="w-4 h-4 group-hover:scale-110 transition-transform" />
                            Check Out
                          </button>
                        ) : (
                          <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">Completed</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
