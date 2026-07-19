import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useNotification } from '../context/NotificationContext.jsx';
import Button from '../components/Button.jsx';
import {
  ClipboardList,
  Plus,
  X,
  ShieldAlert,
  Image,
  Eye,
  Trash,
  Tag,
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

const Progress = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [blockerFilter, setBlockerFilter] = useState('All'); // All | Has Blockers
  const [sortBy, setSortBy] = useState('date-desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Dialog Modals State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  // Form Fields State
  const [workDone, setWorkDone] = useState('');
  const [laborCount, setLaborCount] = useState('');
  const [blockers, setBlockers] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [photosFiles, setPhotosFiles] = useState([]);
  const [materialsUsed, setMaterialsUsed] = useState([]);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      console.error('Error loading sites details:', err);
      showNotification('Failed to load construction sites.', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSites();
  }, []);

  const fetchLogs = async () => {
    if (!selectedSiteId) return;
    try {
      setLoading(true);
      const res = await api.get(`/progress/site/${selectedSiteId}`);
      setLogs(res.data.data);
    } catch (err) {
      console.error('Error fetching progress logs:', err);
      showNotification('Failed to retrieve progress log history.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [selectedSiteId]);

  const handleOpenCreate = () => {
    setWorkDone('');
    setLaborCount('');
    setBlockers('');
    setDate(new Date().toISOString().split('T')[0]);
    setPhotosFiles([]);
    setMaterialsUsed([]);
    setSubmitError('');
    setShowCreateModal(true);
  };

  const handleCreateProgress = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('site', selectedSiteId);
      formData.append('date', date);
      formData.append('workDone', workDone);
      formData.append('laborCount', laborCount);
      formData.append('blockers', blockers);

      const filteredMaterials = materialsUsed.filter((m) => m.materialName && m.quantity);
      formData.append('materialsUsed', JSON.stringify(filteredMaterials));

      photosFiles.forEach((file) => {
        formData.append('photos', file);
      });

      const res = await api.post('/progress', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        setShowCreateModal(false);
        showNotification('Daily progress report logged successfully.', 'success');
        fetchLogs();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit progress log');
      showNotification('Failed to log progress.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (log) => {
    setSelectedLog(log);
    setWorkDone(log.workDone || '');
    setLaborCount(log.laborCount || '');
    setBlockers(log.blockers || '');
    setDate(log.date ? new Date(log.date).toISOString().split('T')[0] : '');
    setPhotosFiles([]);
    setMaterialsUsed(log.materialsUsed || []);
    setSubmitError('');
    setShowEditModal(true);
  };

  const handleEditProgress = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('date', date);
      formData.append('workDone', workDone);
      formData.append('laborCount', laborCount);
      formData.append('blockers', blockers);

      const filteredMaterials = materialsUsed.filter((m) => m.materialName && m.quantity);
      formData.append('materialsUsed', JSON.stringify(filteredMaterials));

      photosFiles.forEach((file) => {
        formData.append('photos', file);
      });

      const res = await api.put(`/progress/${selectedLog._id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        setShowEditModal(false);
        showNotification('Daily progress log updated successfully.', 'success');
        fetchLogs();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to update progress log');
      showNotification('Failed to update progress log.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDelete = (log) => {
    setSelectedLog(log);
    setShowDeleteModal(true);
  };

  const handleDeleteProgress = async () => {
    try {
      const res = await api.delete(`/progress/${selectedLog._id}`);
      if (res.data.success) {
        setShowDeleteModal(false);
        showNotification('Daily progress report deleted.', 'success');
        fetchLogs();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to delete progress log.', 'error');
    }
  };

  const handleAddMaterialRow = () => {
    setMaterialsUsed((prev) => [...prev, { materialName: '', quantity: '', unit: 'bags' }]);
  };

  const handleRemoveMaterialRow = (idx) => {
    setMaterialsUsed((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMaterialRowChange = (idx, field, val) => {
    setMaterialsUsed((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + photosFiles.length > 5) {
      alert('You can attach a maximum of 5 photos.');
      return;
    }
    setPhotosFiles((prev) => [...prev, ...files]);
  };

  const handleRemoveFile = (idx) => {
    setPhotosFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  // Search & Filters Logic
  const filteredLogs = logs
    .filter((log) => {
      const matchesSearch =
        log.workDone.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.reportedBy?.name && log.reportedBy.name.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesBlocker = blockerFilter === 'All' || (blockerFilter === 'Blockers Only' && log.blockers);
      return matchesSearch && matchesBlocker;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'labor-desc') return b.laborCount - a.laborCount;
      if (sortBy === 'labor-asc') return a.laborCount - b.laborCount;
      return 0;
    });

  // Pagination Logic
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLogs = filteredLogs.slice(indexOfFirstItem, indexOfLastItem);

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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Daily Progress Logs
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            File logs detailing labor turnouts, blockers, and upload progress snapshots.
          </p>
        </div>

        {selectedSiteId && (
          <Button onClick={handleOpenCreate} className="flex items-center gap-1.5 h-9">
            <Plus className="w-4 h-4" />
            Log Progress
          </Button>
        )}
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

      {/* Filter toolbar */}
      {selectedSiteId && (
        <div className="flex flex-col md:flex-row gap-4 p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search logs by keyword or reporter..."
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
              value={blockerFilter}
              onChange={(e) => {
                setBlockerFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field cursor-pointer !py-1.5 text-xs w-36"
            >
              <option value="All">All Diaries</option>
              <option value="Blockers Only">Blockers Only</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field cursor-pointer !py-1.5 text-xs w-40"
            >
              <option value="date-desc">Date (Newest First)</option>
              <option value="date-asc">Date (Oldest First)</option>
              <option value="labor-desc">Labor Count (High-Low)</option>
              <option value="labor-asc">Labor Count (Low-High)</option>
            </select>
          </div>
        </div>
      )}

      {/* Logs History / Empty State */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="w-6 h-6 border-4 border-zinc-300 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin"></div>
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6">
          <ClipboardList className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">No Progress Reports Found</h3>
          <p className="text-xs text-zinc-400 mt-1.5 mb-6 max-w-sm mx-auto">
            {searchTerm || blockerFilter !== 'All'
              ? 'No matching daily progress summaries discovered. Try broadening search queries.'
              : "Log today's operations details to begin tracking construction site velocity."}
          </p>
          {selectedSiteId && (
            <Button onClick={handleOpenCreate} className="mx-auto flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              File Progress Log
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="relative border-l border-zinc-250 dark:border-zinc-800 ml-4 space-y-8 py-2">
            {currentLogs.map((log) => {
              const canEdit = user.role === 'Administrator' || log.reportedBy?._id === user._id;
              return (
                <div key={log._id} className="relative pl-6">
                  {/* Dot */}
                  <div className="absolute -left-[6.5px] top-1.5 h-3 w-3 rounded-full border-2 border-zinc-950 bg-white dark:border-zinc-50 dark:bg-zinc-950"></div>

                  <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-5 rounded-xl space-y-4 max-w-3xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-xs font-bold text-zinc-500 uppercase font-mono">
                          {new Date(log.date).toLocaleDateString(undefined, {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          Reported by: {log.reportedBy?.name || 'Unknown'} ({log.reportedBy?.role})
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex px-2 py-0.5 rounded bg-zinc-150 dark:bg-zinc-800 text-[10px] font-semibold text-zinc-700 dark:text-zinc-300">
                          Labor: {log.laborCount}
                        </span>
                        {canEdit && (
                          <div className="flex items-center gap-1 ml-2">
                            <button
                              onClick={() => handleOpenEdit(log)}
                              className="p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                              title="Edit Log"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleOpenDelete(log)}
                              className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-400 hover:text-red-500"
                              title="Delete Log"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                      {log.workDone}
                    </div>

                    {log.materialsUsed && log.materialsUsed.length > 0 && (
                      <div className="border-t border-zinc-100 dark:border-zinc-850 pt-3">
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase mb-2">Materials Spent:</h4>
                        <div className="flex flex-wrap gap-2">
                          {log.materialsUsed.map((m, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 bg-zinc-50/50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-2 py-1 rounded text-[10px] font-semibold text-zinc-700 dark:text-zinc-350"
                            >
                              <Tag className="w-2.5 h-2.5 text-zinc-400" />
                              {m.materialName} ({m.quantity} {m.unit})
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {log.blockers && (
                      <div className="flex items-start gap-2 bg-red-50/50 dark:bg-red-950/10 border border-red-200/20 dark:border-red-900/20 p-3 rounded-lg text-xs text-red-700 dark:text-red-400">
                        <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-[10px] uppercase block mb-0.5">Identified Blockers:</span>
                          {log.blockers}
                        </div>
                      </div>
                    )}

                    {log.photos && log.photos.length > 0 && (
                      <div className="border-t border-zinc-100 dark:border-zinc-850 pt-3">
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase mb-2">Snapshots:</h4>
                        <div className="grid grid-cols-5 gap-2">
                          {log.photos.map((photo, pIdx) => (
                            <a
                              key={pIdx}
                              href={photo}
                              target="_blank"
                              rel="noreferrer"
                              className="relative group border border-zinc-100 dark:border-zinc-850 rounded-lg overflow-hidden block aspect-square"
                            >
                              <img
                                src={photo}
                                alt="Site snaps"
                                className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
                                <Eye className="w-4 h-4 text-white" />
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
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
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
              Submit Daily Progress Log
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleCreateProgress} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Log Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Labor Headcount</label>
                  <input
                    type="number"
                    placeholder="25"
                    value={laborCount}
                    onChange={(e) => setLaborCount(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Work Accomplished</label>
                <textarea
                  required
                  placeholder="Completed reinforcement bindings on layer 3..."
                  value={workDone}
                  onChange={(e) => setWorkDone(e.target.value)}
                  className="input-field min-h-[90px]"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-zinc-500 uppercase">Materials Consumed Today</label>
                  <button
                    type="button"
                    onClick={handleAddMaterialRow}
                    className="text-[10px] font-bold text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-150 transition-colors uppercase"
                  >
                    + Add Row
                  </button>
                </div>

                <div className="space-y-2 max-h-[120px] overflow-y-auto border border-zinc-150 dark:border-zinc-800 p-2.5 rounded-lg">
                  {materialsUsed.length === 0 ? (
                    <span className="text-[10px] text-zinc-400 italic block text-center py-1">No materials reported consumed.</span>
                  ) : (
                    materialsUsed.map((row, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Portland Cement"
                          value={row.materialName}
                          onChange={(e) => handleMaterialRowChange(idx, 'materialName', e.target.value)}
                          className="input-field !py-1 text-xs flex-1"
                        />
                        <input
                          type="number"
                          required
                          placeholder="25"
                          value={row.quantity}
                          onChange={(e) => handleMaterialRowChange(idx, 'quantity', e.target.value)}
                          className="input-field !py-1 text-xs w-20"
                        />
                        <select
                          value={row.unit}
                          onChange={(e) => handleMaterialRowChange(idx, 'unit', e.target.value)}
                          className="input-field !py-1 text-xs w-20 cursor-pointer"
                        >
                          <option value="bags">bags</option>
                          <option value="tons">tons</option>
                          <option value="meters">meters</option>
                          <option value="pieces">pieces</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveMaterialRow(idx)}
                          className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-red-500"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Blockers / Issues (Optional)</label>
                <textarea
                  placeholder="Crane breakdown delayed placement..."
                  value={blockers}
                  onChange={(e) => setBlockers(e.target.value)}
                  className="input-field min-h-[60px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Upload Snapshots (Max 5)</label>
                <div className="flex flex-col gap-2 p-3 border border-dashed border-zinc-200 dark:border-zinc-850 rounded-lg">
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-medium text-zinc-650 dark:text-zinc-350 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                      <Image className="w-4 h-4 text-zinc-450" />
                      Browse Images
                      <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                    <span className="text-[10px] text-zinc-400 font-medium">Selected: {photosFiles.length} / 5</span>
                  </div>

                  {photosFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-150 dark:border-zinc-800">
                      {photosFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-850 text-[10px] px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          <span className="max-w-[100px] truncate">{file.name}</span>
                          <button type="button" onClick={() => handleRemoveFile(idx)} className="text-red-500 hover:text-red-750 ml-1">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="secondary" onClick={() => setShowCreateModal(false)} disabled={submitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Reporting...' : 'Submit Log'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8 max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
              Edit Daily Progress Log
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleEditProgress} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Log Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Labor Headcount</label>
                  <input
                    type="number"
                    value={laborCount}
                    onChange={(e) => setLaborCount(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Work Accomplished</label>
                <textarea
                  required
                  value={workDone}
                  onChange={(e) => setWorkDone(e.target.value)}
                  className="input-field min-h-[90px]"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-zinc-500 uppercase">Materials Consumed Today</label>
                  <button
                    type="button"
                    onClick={handleAddMaterialRow}
                    className="text-[10px] font-bold text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-150 transition-colors uppercase"
                  >
                    + Add Row
                  </button>
                </div>

                <div className="space-y-2 max-h-[120px] overflow-y-auto border border-zinc-150 dark:border-zinc-800 p-2.5 rounded-lg">
                  {materialsUsed.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Portland Cement"
                        value={row.materialName}
                        onChange={(e) => handleMaterialRowChange(idx, 'materialName', e.target.value)}
                        className="input-field !py-1 text-xs flex-1"
                      />
                      <input
                        type="number"
                        required
                        placeholder="25"
                        value={row.quantity}
                        onChange={(e) => handleMaterialRowChange(idx, 'quantity', e.target.value)}
                        className="input-field !py-1 text-xs w-20"
                      />
                      <select
                        value={row.unit}
                        onChange={(e) => handleMaterialRowChange(idx, 'unit', e.target.value)}
                        className="input-field !py-1 text-xs w-20 cursor-pointer"
                      >
                        <option value="bags">bags</option>
                        <option value="tons">tons</option>
                        <option value="meters">meters</option>
                        <option value="pieces">pieces</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveMaterialRow(idx)}
                        className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded text-red-500"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Blockers / Issues (Optional)</label>
                <textarea
                  value={blockers}
                  onChange={(e) => setBlockers(e.target.value)}
                  className="input-field min-h-[60px]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Add More Snapshots (Max 5)</label>
                <div className="flex flex-col gap-2 p-3 border border-dashed border-zinc-200 dark:border-zinc-850 rounded-lg">
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 text-xs font-medium text-zinc-650 dark:text-zinc-355 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors">
                      <Image className="w-4 h-4 text-zinc-450" />
                      Browse Images
                      <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
                    </label>
                    <span className="text-[10px] text-zinc-400 font-medium font-mono">Selected: {photosFiles.length} / 5</span>
                  </div>

                  {photosFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-150 dark:border-zinc-800">
                      {photosFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-850 text-[10px] px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          <span className="max-w-[100px] truncate">{file.name}</span>
                          <button type="button" onClick={() => handleRemoveFile(idx)} className="text-red-500 hover:text-red-750 ml-1">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="secondary" onClick={() => setShowEditModal(false)} disabled={submitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Changes'}
                </Button>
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
              Delete Progress Log?
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
              Confirm you want to delete this construction site diary entry.
            </p>

            <div className="flex justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
              <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteProgress}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Progress;
