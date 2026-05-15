import { useState, useEffect } from 'react';
import { 
  Search, 
  ArrowRight, 
  AlertTriangle, 
  Package,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Box,
  Archive,
  ShoppingBag
} from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function StockTransferPage() {
  const [inventory, setInventory] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [transferData, setTransferData] = useState({
    from: 'main',
    to: 'weekly',
    quantity: 0
  });

  useEffect(() => {
    fetchInventory();
    fetchStatistics();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await api.get('/inventory');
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

  const getCategoryColor = (category) => {
    const colors = {
      food: 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white shadow-lg shadow-blue-500/30',
      clothes: 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30',
      medicine: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/30',
      supplies: 'bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/30',
    };
    return colors[category] || 'bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-lg shadow-gray-500/30';
  };

  const getProgressPercentage = (current, total) => {
    if (!total || total === 0) return 0;
    return Math.min((current / total) * 100, 100);
  };

  const getStockStatus = (qty, threshold) => {
    if (qty <= 0) return { text: 'Out of Stock', color: 'text-gray-500' };
    if (qty <= threshold) return { text: 'Low Stock', color: 'text-red-500' };
    return { text: '', color: '' };
  };

  const handleTransfer = (item, from, to) => {
    setSelectedItem(item);
    setTransferData({ from, to, quantity: 0 });
    setShowTransferModal(true);
  };

  const executeTransfer = async () => {
    if (!selectedItem || transferData.quantity <= 0) {
      toast.error('Please enter a valid quantity');
      return;
    }

    try {
      await api.post(`/stock-transfer/${selectedItem.id}/transfer`, {
        from: transferData.from,
        to: transferData.to,
        quantity: parseFloat(transferData.quantity)
      });
      
      toast.success('Stock transferred successfully');
      setShowTransferModal(false);
      refetchAll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Transfer failed');
    }
  };

  const filteredInventory = inventory.filter(item =>
    item.item_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const mainWarehouse = filteredInventory;
  const weeklyStore = filteredInventory.filter(item => parseFloat(item.weekly_qty) > 0);
  const dailyStore = filteredInventory.filter(item => parseFloat(item.daily_qty) > 0);
  const lowDailyItems = filteredInventory.filter(item => item.daily_level === 'low' || parseFloat(item.daily_qty) <= 0);

  return (
    <div className="space-y-6 animate-slide-in">
      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-3xl shadow-2xl shadow-indigo-500/30 p-8 mb-8">
        {/* Animated background blur orbs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-5xl font-bold text-white mb-3 flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                  <TrendingUp className="w-10 h-10 text-white" />
                </div>
                Stock Transfer
              </h1>
              <p className="text-white/90 text-lg font-medium">
                Move stock across Main Warehouse → Weekly Store → Daily Store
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
          
          {lowDailyItems.length > 0 && (
            <div className="flex items-center gap-3 px-6 py-3 bg-red-500/20 backdrop-blur-xl border border-red-400/30 rounded-2xl shadow-lg inline-flex">
              <AlertTriangle className="w-5 h-5 text-red-300" />
              <span className="text-white font-semibold">{lowDailyItems.length} items low in Daily Store</span>
            </div>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Archive className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{mainWarehouse.length}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Main Warehouse</p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              {mainWarehouse.reduce((sum, item) => sum + parseFloat(item.main_qty || 0), 0).toFixed(0)} units total
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-indigo-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <Box className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{weeklyStore.length}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Weekly Store</p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              {weeklyStore.reduce((sum, item) => sum + parseFloat(item.weekly_qty || 0), 0).toFixed(0)} units total
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>

        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group cursor-pointer border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity"></div>
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <ShoppingBag className="w-7 h-7 text-white" />
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-1">{dailyStore.length}</p>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-2">Daily Store</p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              {dailyStore.reduce((sum, item) => sum + parseFloat(item.daily_qty || 0), 0).toFixed(0)} units total
            </p>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </div>

      {/* Search */}
      <div className="card">
        <div className="relative">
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

      {/* Three Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Warehouse */}
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-cyan-600 opacity-5 dark:opacity-10"></div>
          <div className="relative p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30">
                <Archive className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Main Warehouse</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">{mainWarehouse.length} items · {mainWarehouse.reduce((sum, item) => sum + parseFloat(item.main_qty || 0), 0).toFixed(0)} units total</p>
              </div>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {loading ? (
                <div className="text-center py-12">
                  <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 font-medium">Loading items...</p>
                </div>
              ) : mainWarehouse.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 font-medium">No items in warehouse</p>
                </div>
              ) : (
                mainWarehouse.map((item) => (
                  <div key={item.id} className="relative overflow-hidden bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-300 group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{item.item_name}</h3>
                          <span className={`inline-block px-3 py-1 rounded-lg text-xs font-semibold ${getCategoryColor(item.category)}`}>
                            {item.category}
                          </span>
                        </div>
                        <button
                          onClick={() => handleTransfer(item, 'main', 'weekly')}
                          className="px-3 py-2 text-xs font-semibold bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-lg hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 flex items-center gap-2 group/btn"
                        >
                          <span>To Weekly</span>
                          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                      </div>
                      <div className="text-lg font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-2">
                        {parseFloat(item.main_qty).toFixed(0)} {item.main_unit}
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-cyan-600 h-2.5 rounded-full transition-all duration-500 shadow-lg shadow-blue-500/30"
                          style={{ width: `${getProgressPercentage(item.main_qty, item.max_threshold || 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Weekly Store */}
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-indigo-600 opacity-5 dark:opacity-10"></div>
          <div className="relative p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-500/30">
                <Box className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">Weekly Store</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">{weeklyStore.length} items · {weeklyStore.reduce((sum, item) => sum + parseFloat(item.weekly_qty || 0), 0).toFixed(0)} units total</p>
              </div>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {weeklyStore.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 font-medium">No items in weekly store</p>
                </div>
              ) : (
                weeklyStore.map((item) => (
                  <div key={item.id} className="relative overflow-hidden bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg hover:border-purple-300 dark:hover:border-purple-600 transition-all duration-300 group">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{item.item_name}</h3>
                          <span className={`inline-block px-3 py-1 rounded-lg text-xs font-semibold ${getCategoryColor(item.category)}`}>
                            {item.category}
                          </span>
                        </div>
                        <button
                          onClick={() => handleTransfer(item, 'weekly', 'daily')}
                          className="px-3 py-2 text-xs font-semibold bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/30 transition-all duration-300 flex items-center gap-2 group/btn"
                        >
                          <span>To Daily</span>
                          <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                        </button>
                      </div>
                      <div className="text-lg font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                        {parseFloat(item.weekly_qty).toFixed(0)} {item.weekly_unit}
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-purple-500 to-indigo-600 h-2.5 rounded-full transition-all duration-500 shadow-lg shadow-purple-500/30"
                          style={{ width: `${getProgressPercentage(item.weekly_qty, item.main_qty)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Daily Store */}
        <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-5 dark:opacity-10"></div>
          <div className="relative p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Daily Store</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">{dailyStore.length} items · {dailyStore.reduce((sum, item) => sum + parseFloat(item.daily_qty || 0), 0).toFixed(0)} units total</p>
              </div>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredInventory.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400 font-medium">No items in daily store</p>
                </div>
              ) : (
                filteredInventory.map((item) => {
                  const status = getStockStatus(item.daily_qty, item.min_threshold);
                  const isLowStock = parseFloat(item.daily_qty) <= item.min_threshold;
                  const isOutOfStock = parseFloat(item.daily_qty) <= 0;
                  
                  return (
                    <div key={item.id} className={`relative overflow-hidden bg-gray-50 dark:bg-gray-900/50 border rounded-xl p-4 hover:shadow-lg transition-all duration-300 group ${
                      isOutOfStock ? 'border-gray-300 dark:border-gray-600' :
                      isLowStock ? 'border-red-300 dark:border-red-600' :
                      'border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600'
                    }`}>
                      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity ${
                        isOutOfStock ? 'bg-gradient-to-br from-gray-500/5 to-gray-500/5' :
                        isLowStock ? 'bg-gradient-to-br from-red-500/5 to-pink-500/5' :
                        'bg-gradient-to-br from-green-500/5 to-emerald-500/5'
                      }`}></div>
                      <div className="relative">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-gray-900 dark:text-white">{item.item_name}</h3>
                              {isLowStock && (
                                <div className="p-1 rounded-lg bg-gradient-to-r from-red-500 to-pink-600 shadow-lg shadow-red-500/30">
                                  <AlertTriangle className="w-3 h-3 text-white" />
                                </div>
                              )}
                            </div>
                            <span className={`inline-block px-3 py-1 rounded-lg text-xs font-semibold ${getCategoryColor(item.category)}`}>
                              {item.category}
                            </span>
                          </div>
                        </div>
                        <div className={`text-lg font-bold mb-2 ${
                          isOutOfStock ? 'text-gray-500 dark:text-gray-400' :
                          isLowStock ? 'bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent' :
                          'bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent'
                        }`}>
                          {parseFloat(item.daily_qty).toFixed(0)} {item.daily_unit}
                          {status.text && <span className="ml-2 text-xs font-semibold">{status.text}</span>}
                        </div>
                        {item.min_threshold && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">
                            Min threshold: {item.min_threshold} {item.daily_unit}
                          </div>
                        )}
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-2.5 rounded-full transition-all duration-500 ${
                              isOutOfStock ? 'bg-gray-400 shadow-lg shadow-gray-400/30' :
                              isLowStock ? 'bg-gradient-to-r from-red-500 to-pink-600 shadow-lg shadow-red-500/30' :
                              'bg-gradient-to-r from-green-500 to-emerald-600 shadow-lg shadow-green-500/30'
                            }`}
                            style={{ width: `${getProgressPercentage(item.daily_qty, item.weekly_qty)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Modal */}
      {showTransferModal && selectedItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="relative overflow-hidden bg-white dark:bg-gray-800 rounded-3xl max-w-lg w-full shadow-2xl border border-gray-200 dark:border-gray-700 animate-scale-in">
            {/* Animated background blur orbs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
            <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
            
            {/* Header */}
            <div className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-xl rounded-2xl shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Transfer Stock</h2>
                  <p className="text-white/80 text-sm font-medium">Move items between stores</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="relative p-6 space-y-6">
              {/* Item Info Card */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900/50 dark:to-gray-800/50 rounded-2xl p-5 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30">
                    <Package className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Item Name</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{selectedItem.item_name}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">From</p>
                    <p className="text-sm font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent capitalize">{transferData.from} Store</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">To</p>
                    <p className="text-sm font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent capitalize">{transferData.to} Store</p>
                  </div>
                </div>
              </div>

              {/* Quantity Input */}
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">
                  Quantity to Transfer
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={transferData.quantity}
                    onChange={(e) => setTransferData({ ...transferData, quantity: e.target.value })}
                    className="w-full px-5 py-4 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white font-semibold text-lg transition-all duration-300"
                    placeholder="Enter quantity"
                  />
                </div>
                <div className="mt-3 flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                  <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <p className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                    Available: {
                      transferData.from === 'main' ? parseFloat(selectedItem.main_qty).toFixed(0) :
                      transferData.from === 'weekly' ? parseFloat(selectedItem.weekly_qty).toFixed(0) :
                      parseFloat(selectedItem.daily_qty).toFixed(0)
                    } {
                      transferData.from === 'main' ? selectedItem.main_unit :
                      transferData.from === 'weekly' ? selectedItem.weekly_unit :
                      selectedItem.daily_unit
                    }
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowTransferModal(false)}
                  className="flex-1 px-6 py-4 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 font-bold text-gray-700 dark:text-gray-300 transition-all duration-300 hover:scale-105"
                >
                  Cancel
                </button>
                <button
                  onClick={executeTransfer}
                  className="flex-1 px-6 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-xl hover:shadow-2xl hover:shadow-indigo-500/50 font-bold transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 group"
                >
                  <span>Transfer Stock</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
