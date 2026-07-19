import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useNotification } from '../context/NotificationContext.jsx';
import Button from '../components/Button.jsx';
import {
  PackageOpen,
  Plus,
  X,
  AlertTriangle,
  Sparkles,
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
} from 'lucide-react';

const Materials = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  
  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('All'); // All | Low Stock
  const [sortBy, setSortBy] = useState('name-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Dialog Modals State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // Form Fields State
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('bags');
  const [minimumRequired, setMinimumRequired] = useState('');
  const [submitError, setSubmitError] = useState('');

  // AI Prediction State
  const [aiReport, setAiReport] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const fetchSites = async () => {
    try {
      setLoading(true);
      const res = await api.get('/sites');
      setSites(res.data.data);
      if (res.data.data.length > 0) {
        setSelectedSiteId(res.data.data[0]._id);
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error('Error fetching sites:', err);
      showNotification('Failed to load construction sites list.', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSites();
  }, []);

  const fetchInventory = async () => {
    if (!selectedSiteId) return;
    try {
      setLoading(true);
      const res = await api.get(`/materials/site/${selectedSiteId}`);
      setMaterials(res.data.data);
      setAiReport(null); // Clear previous site prediction
    } catch (err) {
      console.error('Error loading inventory:', err);
      showNotification('Failed to retrieve inventory details.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [selectedSiteId]);

  const handleOpenCreate = () => {
    setName('');
    setQuantity('');
    setUnit('bags');
    setMinimumRequired('');
    setSubmitError('');
    setShowCreateModal(true);
  };

  const handleCreateMaterial = async (e) => {
    e.preventDefault();
    setSubmitError('');

    try {
      const payload = {
        site: selectedSiteId,
        name,
        quantity: quantity ? parseFloat(quantity) : 0,
        unit,
        minimumRequired: minimumRequired ? parseFloat(minimumRequired) : 0,
      };

      const res = await api.post('/materials', payload);
      if (res.data.success) {
        setShowCreateModal(false);
        showNotification('Material registered successfully.', 'success');
        fetchInventory();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to register material');
      showNotification('Failed to register material.', 'error');
    }
  };

  const handleOpenEdit = (material) => {
    setSelectedMaterial(material);
    setName(material.name || '');
    setQuantity(material.quantity || '');
    setUnit(material.unit || 'bags');
    setMinimumRequired(material.minimumRequired || '');
    setSubmitError('');
    setShowEditModal(true);
  };

  const handleEditMaterial = async (e) => {
    e.preventDefault();
    setSubmitError('');

    try {
      const payload = {
        name,
        quantity: quantity ? parseFloat(quantity) : 0,
        unit,
        minimumRequired: minimumRequired ? parseFloat(minimumRequired) : 0,
      };

      const res = await api.put(`/materials/${selectedMaterial._id}`, payload);
      if (res.data.success) {
        setShowEditModal(false);
        showNotification('Material details updated successfully.', 'success');
        fetchInventory();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to update stock');
      showNotification('Failed to update material details.', 'error');
    }
  };

  const handleOpenDelete = (material) => {
    setSelectedMaterial(material);
    setShowDeleteModal(true);
  };

  const handleDeleteMaterial = async () => {
    try {
      const res = await api.delete(`/materials/${selectedMaterial._id}`);
      if (res.data.success) {
        setShowDeleteModal(false);
        showNotification('Material removed from inventory.', 'success');
        fetchInventory();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to delete material.', 'error');
    }
  };

  const handleQuickAdjust = async (id, currentQty, amount) => {
    try {
      const targetQuantity = Math.max(0, currentQty + amount);
      const res = await api.put(`/materials/${id}`, { quantity: targetQuantity });
      if (res.data.success) {
        setMaterials((prev) =>
          prev.map((item) => (item._id === id ? { ...item, quantity: targetQuantity } : item))
        );
        showNotification('Stock quantity adjusted.', 'success');
      }
    } catch (err) {
      console.error('Failed to quick adjust stock:', err);
      showNotification('Failed to adjust stock level.', 'error');
    }
  };

  const runAiShortagePrediction = async () => {
    if (!selectedSiteId) return;
    setAiLoading(true);
    setAiReport(null);
    try {
      const res = await api.get(`/ai/inventory-prediction/${selectedSiteId}`);
      setAiReport(res.data.data);
      showNotification('AI stock audit forecast completed.', 'success');
    } catch (err) {
      console.error('AI Shortage Forecasting error:', err);
      showNotification('AI analysis failed. Fallback loaded.', 'warning');
    } finally {
      setAiLoading(false);
    }
  };

  // Filtering, Search, Sorting
  const filteredMaterials = materials
    .filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const isLow = item.quantity <= item.minimumRequired;
      const matchesFilter = stockFilter === 'All' || (stockFilter === 'Low Stock' && isLow);
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'qty-desc') return b.quantity - a.quantity;
      if (sortBy === 'qty-asc') return a.quantity - b.quantity;
      return 0;
    });

  // Pagination
  const totalPages = Math.ceil(filteredMaterials.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentMaterials = filteredMaterials.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  if (loading && sites.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 border-4 border-zinc-300 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Inventory & Materials
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Supervise stocks, cross-reference warning safety limits, and run supply predictions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedSiteId && (
            <Button
              onClick={runAiShortagePrediction}
              disabled={aiLoading || materials.length === 0}
              variant="secondary"
              className="flex items-center gap-1.5 h-9"
            >
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500/20" />
              {aiLoading ? 'Forecasting...' : 'Predict Shortages'}
            </Button>
          )}
          {selectedSiteId && (
            <Button onClick={handleOpenCreate} className="flex items-center gap-1.5 h-9">
              <Plus className="w-4 h-4" />
              Add Item
            </Button>
          )}
        </div>
      </div>

      {/* Select Site filter */}
      <div className="bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl">
        <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
          Filter by Construction Site
        </label>
        <select
          value={selectedSiteId}
          onChange={(e) => {
            setSelectedSiteId(e.target.value);
            setCurrentPage(1);
          }}
          className="input-field cursor-pointer max-w-md"
        >
          {sites.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* AI Prediction Report Panel */}
      {aiReport && (
        <div className="bg-gradient-to-r from-amber-500/5 to-orange-500/5 dark:from-amber-500/10 dark:to-orange-500/10 border border-amber-500/20 rounded-xl p-6 space-y-4 animate-in fade-in duration-300">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-semibold text-sm">
            <Sparkles className="w-4.5 h-4.5 text-amber-500" />
            <span>Gemini AI Stock Shortage Prediction</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <div className="md:col-span-2 space-y-3">
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                <span className="font-semibold block text-[10px] text-zinc-400 uppercase mb-1">Risk Assessment:</span>
                {aiReport.riskAssessment}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                <span className="font-semibold block text-[10px] text-zinc-400 uppercase mb-1">Action Plan:</span>
                {aiReport.actionPlan}
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-950 p-4 border border-zinc-200/60 dark:border-zinc-800 rounded-lg">
              <h4 className="text-[10px] font-bold text-zinc-400 uppercase mb-3">Re-order volume:</h4>
              {aiReport.criticalAlerts && aiReport.criticalAlerts.length > 0 ? (
                <div className="space-y-2 max-h-[100px] overflow-y-auto">
                  {aiReport.criticalAlerts.map((alert, idx) => (
                    <div key={idx} className="flex justify-between items-center text-xs border-b border-zinc-100 dark:border-zinc-800 pb-2">
                      <span className="font-medium text-zinc-700 dark:text-zinc-350">{alert.materialName}</span>
                      <span className="font-mono font-bold text-red-500">+{alert.orderRecommendation} units</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="text-xs text-zinc-400 italic">No critical shortages predicted.</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toolbar */}
      {selectedSiteId && (
        <div className="flex flex-col md:flex-row gap-4 p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search material items..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-zinc-400" />
            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field cursor-pointer !py-1.5 text-xs w-36"
            >
              <option value="All">All Stocks</option>
              <option value="Low Stock">Low Stock Warnings</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field cursor-pointer !py-1.5 text-xs w-40"
            >
              <option value="name-asc">Material Name (A-Z)</option>
              <option value="name-desc">Material Name (Z-A)</option>
              <option value="qty-desc">Quantity (High to Low)</option>
              <option value="qty-asc">Quantity (Low to High)</option>
            </select>
          </div>
        </div>
      )}

      {/* Materials Inventory Table / Empty State */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="w-6 h-6 border-4 border-zinc-300 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin"></div>
        </div>
      ) : filteredMaterials.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6">
          <PackageOpen className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">No Materials Found</h3>
          <p className="text-xs text-zinc-400 mt-1.5 mb-6 max-w-sm mx-auto">
            {searchTerm || stockFilter !== 'All'
              ? 'No matching materials found in stock logs. Try adjusting filters.'
              : 'Add your first inventory material for this construction site.'}
          </p>
          {selectedSiteId && (
            <Button onClick={handleOpenCreate} className="mx-auto flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              Register Material
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 text-xs font-semibold uppercase bg-zinc-50/50 dark:bg-zinc-900/50">
                    <th className="px-6 py-4">Material Name</th>
                    <th className="px-6 py-4">Unit Type</th>
                    <th className="px-6 py-4">Warning Limit</th>
                    <th className="px-6 py-4">Current Stock</th>
                    <th className="px-6 py-4 text-center">Quick Adjust</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                  {currentMaterials.map((item) => {
                    const isLow = item.quantity <= item.minimumRequired;
                    return (
                      <tr key={item._id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-900/10">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{item.name}</span>
                            {isLow && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200/30 dark:border-red-900/30">
                                <AlertTriangle className="w-2.5 h-2.5 animate-pulse" />
                                Low Stock
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-xs text-zinc-500 uppercase font-medium">{item.unit}</td>
                        <td className="px-6 py-4 font-mono text-xs">{item.minimumRequired}</td>
                        <td className={`px-6 py-4 font-mono font-bold text-sm ${isLow ? 'text-red-500' : 'text-zinc-800 dark:text-zinc-200'}`}>
                          {item.quantity}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleQuickAdjust(item._id, item.quantity, -10)}
                              className="w-7 h-7 rounded border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold text-zinc-505 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-xs"
                            >
                              -10
                            </button>
                            <button
                              onClick={() => handleQuickAdjust(item._id, item.quantity, 10)}
                              className="w-7 h-7 rounded border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-bold text-zinc-505 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-xs"
                            >
                              +10
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                              title="Edit Item Details"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenDelete(item)}
                              className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-500 hover:text-red-600 transition-colors"
                              title="Remove Item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="px-3 py-1.5 text-xs rounded border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pgNum) => (
                <button
                  key={pgNum}
                  onClick={() => handlePageChange(pgNum)}
                  className={`px-3 py-1.5 text-xs rounded border ${
                    currentPage === pgNum
                      ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-zinc-900 dark:border-zinc-100 font-semibold'
                      : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {pgNum}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-3 py-1.5 text-xs rounded border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
              Register Material Item
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleCreateMaterial} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Material Name</label>
                <input
                  type="text"
                  required
                  placeholder="Concrete Portland Type I"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Initial Quantity</label>
                  <input
                    type="number"
                    required
                    placeholder="100"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Unit of Measure</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="bags">bags</option>
                    <option value="tons">tons</option>
                    <option value="meters">meters</option>
                    <option value="pieces">pieces</option>
                    <option value="liters">liters</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Minimum Required Threshold</label>
                <input
                  type="number"
                  required
                  placeholder="50"
                  value={minimumRequired}
                  onChange={(e) => setMinimumRequired(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Item</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
              Edit Material Stock
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleEditMaterial} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Material Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Unit of Measure</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="bags">bags</option>
                    <option value="tons">tons</option>
                    <option value="meters">meters</option>
                    <option value="pieces">pieces</option>
                    <option value="liters">liters</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Minimum Safety Limit</label>
                <input
                  type="number"
                  required
                  value={minimumRequired}
                  onChange={(e) => setMinimumRequired(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="secondary" onClick={() => setShowEditModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6">
            <h3 className="font-semibold text-sm text-red-650 flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5" />
              Delete Inventory Item?
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
              Confirm you want to delete <strong>{selectedMaterial?.name}</strong> from stock levels. This action is irreversible.
            </p>

            <div className="flex justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
              <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteMaterial}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Materials;
