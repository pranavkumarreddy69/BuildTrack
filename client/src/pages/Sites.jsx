import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useNotification } from '../context/NotificationContext.jsx';
import Button from '../components/Button.jsx';
import {
  HardHat,
  Plus,
  X,
  MapPin,
  Clipboard,
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

const Sites = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [sites, setSites] = useState([]);
  const [projects, setProjects] = useState([]);
  const [engineers, setEngineers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [projectFilter, setProjectFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Modals Dialog State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedSite, setSelectedSite] = useState(null);

  // Form Fields State
  const [name, setName] = useState('');
  const [projectId, setProjectId] = useState('');
  const [address, setAddress] = useState('');
  const [assignedEngineers, setAssignedEngineers] = useState([]);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('Active');
  const [submitError, setSubmitError] = useState('');

  const fetchSitesData = async () => {
    try {
      setLoading(true);
      const sitesRes = await api.get('/sites');
      setSites(sitesRes.data.data);

      if (['Administrator', 'Site Manager'].includes(user.role)) {
        const [projRes, usersRes] = await Promise.all([
          api.get('/projects'),
          api.get('/auth/users'),
        ]);
        setProjects(projRes.data.data);
        setEngineers(usersRes.data.data.filter((u) => u.role === 'Site Engineer'));
      }
    } catch (err) {
      console.error('Error fetching sites details:', err);
      showNotification('Failed to fetch construction sites.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSitesData();
  }, [user.role]);

  const handleOpenCreate = () => {
    setName('');
    setProjectId(projects.length > 0 ? projects[0]._id : '');
    setAddress('');
    setAssignedEngineers([]);
    setNotes('');
    setStatus('Active');
    setSubmitError('');
    setShowCreateModal(true);
  };

  const handleCreateSite = async (e) => {
    e.preventDefault();
    setSubmitError('');

    try {
      const payload = {
        name,
        project: projectId,
        address,
        engineers: assignedEngineers,
        notes,
        status,
      };

      const res = await api.post('/sites', payload);
      if (res.data.success) {
        setShowCreateModal(false);
        showNotification('Construction site registered successfully.', 'success');
        fetchSitesData();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to register construction site');
      showNotification('Failed to create site.', 'error');
    }
  };

  const handleOpenEdit = (site) => {
    setSelectedSite(site);
    setName(site.name || '');
    setProjectId(site.project?._id || '');
    setAddress(site.address || '');
    setAssignedEngineers((site.engineers || []).map((eng) => eng._id));
    setNotes(site.notes || '');
    setStatus(site.status || 'Active');
    setSubmitError('');
    setShowEditModal(true);
  };

  const handleEditSite = async (e) => {
    e.preventDefault();
    setSubmitError('');

    try {
      const payload = {
        name,
        project: projectId,
        address,
        engineers: assignedEngineers,
        notes,
        status,
      };

      const res = await api.put(`/sites/${selectedSite._id}`, payload);
      if (res.data.success) {
        setShowEditModal(false);
        showNotification('Construction site updated successfully.', 'success');
        fetchSitesData();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to update construction site');
      showNotification('Failed to update site.', 'error');
    }
  };

  const handleOpenDelete = (site) => {
    setSelectedSite(site);
    setShowDeleteModal(true);
  };

  const handleDeleteSite = async () => {
    try {
      const res = await api.delete(`/sites/${selectedSite._id}`);
      if (res.data.success) {
        setShowDeleteModal(false);
        showNotification('Construction site deleted successfully.', 'success');
        fetchSitesData();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to delete site.', 'error');
    }
  };

  const handleEngineerToggle = (engId) => {
    if (assignedEngineers.includes(engId)) {
      setAssignedEngineers((prev) => prev.filter((id) => id !== engId));
    } else {
      setAssignedEngineers((prev) => [...prev, engId]);
    }
  };

  // Filters, Search, and Sorting Logic
  const filteredSites = sites
    .filter((s) => {
      const matchesSearch =
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.address && s.address.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (s.project?.name && s.project.name.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      const matchesProject = projectFilter === 'All' || s.project?._id === projectFilter;
      return matchesSearch && matchesStatus && matchesProject;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'project-asc') return (a.project?.name || '').localeCompare(b.project?.name || '');
      return 0;
    });

  // Pagination Logic
  const totalPages = Math.ceil(filteredSites.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSites = filteredSites.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 border-4 border-zinc-300 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Construction Sites
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Track active field operations, assignments, and structural logs.
          </p>
        </div>

        {['Administrator', 'Site Manager'].includes(user.role) && (
          <Button onClick={handleOpenCreate} className="flex items-center gap-1.5 h-9">
            <Plus className="w-4 h-4" />
            Add Site
          </Button>
        )}
      </div>

      {/* Filter and Control Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-xl shadow-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by site, project, or address..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field pl-9"
          />
        </div>

        {/* Project filter */}
        {['Administrator', 'Site Manager'].includes(user.role) && (
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-zinc-400" />
            <select
              value={projectFilter}
              onChange={(e) => {
                setProjectFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="input-field cursor-pointer !py-1.5 text-xs w-36"
            >
              <option value="All">All Projects</option>
              {projects.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Status filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-zinc-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field cursor-pointer !py-1.5 text-xs w-36"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Sorting */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-zinc-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field cursor-pointer !py-1.5 text-xs w-40"
          >
            <option value="name-asc">Site Name (A-Z)</option>
            <option value="name-desc">Site Name (Z-A)</option>
            <option value="project-asc">Project Grouping</option>
          </select>
        </div>
      </div>

      {/* Grid Content / Empty State */}
      {filteredSites.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
          <HardHat className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">No Construction Sites Found</h3>
          <p className="text-xs text-zinc-400 mt-1.5 mb-6 max-w-sm mx-auto">
            {searchTerm || statusFilter !== 'All' || projectFilter !== 'All'
              ? 'No matching locations discovered. Try broadening your filter selections.'
              : 'Add your first construction site to deploy engineering resources.'}
          </p>
          {['Administrator', 'Site Manager'].includes(user.role) && (
            <Button onClick={handleOpenCreate} className="mx-auto flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              Create Construction Site
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {currentSites.map((site) => (
              <div
                key={site._id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 text-sm">
                        {site.name}
                      </h3>
                      <span className="text-[10px] text-zinc-400 font-semibold tracking-wide uppercase mt-1 block">
                        Project: {site.project?.name || 'Unlinked'}
                      </span>
                    </div>
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold leading-none ${
                        site.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-200/20'
                          : site.status === 'Completed'
                          ? 'bg-blue-50 text-blue-750 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-200/20'
                          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-350'
                      }`}
                    >
                      {site.status}
                    </span>
                  </div>

                  <div className="mt-5 space-y-3.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-zinc-400 flex-shrink-0" />
                      <span>{site.address}</span>
                    </div>

                    {site.notes && (
                      <div className="flex items-start gap-2 bg-zinc-50 dark:bg-zinc-900/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-850/50">
                        <Clipboard className="w-4 h-4 text-zinc-400 mt-0.5 flex-shrink-0" />
                        <span className="leading-relaxed">{site.notes}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 border-t border-zinc-100 dark:border-zinc-850 pt-4 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase">Engineers:</span>
                    <div className="flex -space-x-1.5 overflow-hidden">
                      {site.engineers && site.engineers.length > 0 ? (
                        site.engineers.map((eng) => (
                          <div
                            key={eng._id}
                            title={`${eng.name} (${eng.phone || 'No phone'})`}
                            className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-zinc-900 bg-zinc-200 dark:bg-zinc-850 text-[9px] font-semibold text-zinc-700 dark:text-zinc-300 flex items-center justify-center cursor-help"
                          >
                            {eng.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </div>
                        ))
                      ) : (
                        <span className="text-[10px] text-zinc-400 italic font-medium ml-1">None assigned</span>
                      )}
                    </div>
                  </div>

                  {['Administrator', 'Site Manager'].includes(user.role) && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(site)}
                        className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                        title="Edit Site Details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {user.role === 'Administrator' && (
                        <button
                          onClick={() => handleOpenDelete(site)}
                          className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-500 hover:text-red-650 transition-colors"
                          title="Delete Site"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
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
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8">
            <button
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
              Add New Construction Site
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleCreateSite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Site Name</label>
                <input
                  type="text"
                  required
                  placeholder="Apex Site A (Foundation & Shell)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Associated Project</label>
                  <select
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="">Select Project</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Site Address</label>
                  <input
                    type="text"
                    required
                    placeholder="404 Wall Street, Financial District"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1.5">Assign Site Engineers</label>
                <div className="grid grid-cols-2 gap-2 max-h-[110px] overflow-y-auto border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-lg">
                  {engineers.map((eng) => (
                    <label key={eng._id} className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={assignedEngineers.includes(eng._id)}
                        onChange={() => handleEngineerToggle(eng._id)}
                        className="rounded border-zinc-300 text-zinc-950 focus:ring-zinc-500 w-3.5 h-3.5"
                      />
                      <span>{eng.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Notes / Directives</label>
                <textarea
                  placeholder="E.g. grading done, concrete pouring scheduled next Tuesday..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-field min-h-[70px]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Site</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
              Edit Construction Site
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleEditSite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Site Name</label>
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
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Associated Project</label>
                  <select
                    required
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="">Select Project</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Site Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Site Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1.5">Assign Site Engineers</label>
                <div className="grid grid-cols-2 gap-2 max-h-[110px] overflow-y-auto border border-zinc-200 dark:border-zinc-800 p-2.5 rounded-lg">
                  {engineers.map((eng) => (
                    <label key={eng._id} className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={assignedEngineers.includes(eng._id)}
                        onChange={() => handleEngineerToggle(eng._id)}
                        className="rounded border-zinc-300 text-zinc-950 focus:ring-zinc-500 w-3.5 h-3.5"
                      />
                      <span>{eng.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Notes / Directives</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-field min-h-[70px]"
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
            <div className="flex items-center gap-3 text-red-650 dark:text-red-400 mb-4">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-semibold text-sm">Delete Site?</h3>
            </div>
            
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6 leading-relaxed">
              Are you sure you want to delete <strong>{selectedSite?.name}</strong>? This action will permanently remove this site record.
            </p>

            <div className="flex justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
              <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteSite}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sites;
