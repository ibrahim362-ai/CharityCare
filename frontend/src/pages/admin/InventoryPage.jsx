import { useState, useEffect } from 'react';
import { 
  Search, 
  Package, 
  AlertTriangle, 
  TrendingDown, 
  Calendar,
  RefreshCw,
  Sparkles,
  Filter,
  Box,
  ShoppingCart,
  Archive,
  Plus
} from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function InventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchInventory();
    fetchStatistics();
  }, [filter]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filter !== 'all') {
        params.level = filter;
      }
      const response = await api.get('/inventory', { params });
      setInventory(response.data.items || []);
    } catch (error) {
      toast.error('Failed to load inventory');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await api.get('/inventory/statistics');
      setStatistics(response.data);
    } catch (error) {
      console.error('Failed to load statistics:', error);
    }
  };

  const refetchAll = () => {
    fetchInventory();
    fetchStatistics();
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'low': return 'text-red-600 bg-red-100';
      case 'out': return 'text-gray-600 bg-gray-100';
      default: return 'text-green-600 bg-green-100';
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      food: 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg shadow-blue-500/30',
      clothes: 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30',
      medicine: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30',
      supplies: 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/30',
    };
    return colors[category] || 'bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg shadow-gray-500/30';
  };

  const getProgressPercentage = (daily, weekly) => {
    if (!weekly || weekly === 0) return 0;
    return Math.min((daily / weekly) * 100, 100);
  };

  const filteredInventory = inventory.filter(item =>
    item.item_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-amber-600 to-yellow-600 rounded-3xl shadow-2xl shadow-orange-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-yellow-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative flex items-center justify-between">
          <div>
            <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
              <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                <Package className="w-10 h-10 text-white" />
              </div>
              Inventory Management
            </h1>
            <p className="text-white/90 text-lg font-medium">
              Three-tier stock overview and management
            </p>
          </div>
          <button
            onClick={refetchAll}
            className="px-6 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl hover:bg-white/30 transition-all duration-300 flex items-center gap-3 group shadow-lg hover:shadow-xl border border-white/30"
          >
            <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
            <span className="font-semibold">Refresh</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <Package className="w-7 h-7 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.total_items || 0}</p>
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Total Items</p>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>

          <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-red-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 shadow-lg shadow-orange-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <AlertTriangle className="w-7 h-7 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.low_daily || 0}</p>
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Low Daily Stock</p>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>

          <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-indigo-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <TrendingDown className="w-7 h-7 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.out_of_stock || 0}</p>
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Out of Stock</p>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>

          <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
            <div className="absolute inset-0 bg-gradient-to-br from-red-500 to-pink-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
            <div className="relative p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 shadow-lg shadow-red-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                  <Calendar className="w-7 h-7 text-white" />
                </div>
              </div>
              <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{statistics.low_stock || 0}</p>
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">Low Stock Items</p>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card relative overflow-hidden">
        <div className="absolute top-6 right-6 p-3 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl shadow-lg shadow-orange-500/30">
          <Filter className="w-6 h-6 text-white" />
        </div>
        
        <div className="mb-6">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-2">
            Filter & Search
          </h3>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Find items by name or stock level</p>
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white shadow-lg shadow-orange-500/30'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              All Items
            </button>
            <button
              onClick={() => setFilter('low')}
              className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
                filter === 'low'
                  ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg shadow-red-500/30'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
              Low Daily ({statistics?.low_daily || 0})
            </button>
          </div>

          <div className="flex-1 w-full relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10 w-full"
            />
          </div>
        </div>
      </div>

      {/* Inventory Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="spinner w-8 h-8 mx-auto"></div>
            <p className="text-gray-500 dark:text-gray-400 mt-2">Loading inventory...</p>
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="p-12 text-center text-gray-500 dark:text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-2 text-gray-300 dark:text-gray-600" />
            No items found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Main Qty</th>
                  <th>Weekly Qty</th>
                  <th>Daily Qty</th>
                  <th>Daily Level</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map((item) => (
                  <tr key={item.id} className="group">
                    <td>
                      <div className="flex items-center gap-3">
                        {item.daily_level === 'low' && (
                          <div className="p-2 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg shadow-lg shadow-red-500/30">
                            <AlertTriangle className="w-4 h-4 text-white" />
                          </div>
                        )}
                        <span className="font-semibold text-gray-900 dark:text-white">{item.item_name}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${getCategoryColor(item.category)}`}>
                        {item.category}
                      </span>
                    </td>
                    <td>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {item.main_qty} {item.main_unit}
                      </p>
                    </td>
                    <td>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {item.weekly_qty} {item.weekly_unit}
                      </p>
                    </td>
                    <td>
                      <div>
                        <p className={`text-sm font-bold ${item.daily_level === 'low' ? 'text-red-600' : 'text-green-600'}`}>
                          {item.daily_qty} {item.daily_unit}
                        </p>
                        <p className={`text-xs font-medium ${item.daily_level === 'low' ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                          {item.daily_level === 'low' ? 'Low Stock' : 'Normal'}
                        </p>
                      </div>
                    </td>
                    <td>
                      <div className="w-full">
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-3 rounded-full transition-all duration-300 ${
                              item.daily_level === 'low' 
                                ? 'bg-gradient-to-r from-red-500 to-pink-600' 
                                : 'bg-gradient-to-r from-green-500 to-emerald-600'
                            }`}
                            style={{ width: `${getProgressPercentage(item.daily_qty, item.weekly_qty)}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {Math.round(getProgressPercentage(item.daily_qty, item.weekly_qty))}%
                        </p>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {new Date(item.updated_at).toLocaleDateString()}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl hover:from-cyan-600 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-xl flex items-center gap-1">
                          <Plus className="w-3 h-3" />
                          Weekly
                        </button>
                        <button className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-emerald-600 hover:to-green-500 transition-all duration-300 shadow-lg shadow-green-500/30 hover:shadow-xl flex items-center gap-1">
                          <Plus className="w-3 h-3" />
                          Daily
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
