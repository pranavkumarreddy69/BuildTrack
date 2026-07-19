import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useNotification } from '../context/NotificationContext.jsx';
import Button from '../components/Button.jsx';
import {
  Plus,
  X,
  FolderKanban,
  Calendar,
  DollarSign,
  UserCheck,
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

const Projects = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();
  const [projects, setProjects] = useState([]);
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Dialog Modals State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Form Fields State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [clientName, setClientName] = useState('');
  const [managerId, setManagerId] = useState('');
  const [status, setStatus] = useState('Planning');
  const [submitError, setSubmitError] = useState('');

  const fetchProjectsAndManagers = async () => {
    try {
      setLoading(true);
      const projRes = await api.get('/projects');
      setProjects(projRes.data.data);

      if (['Administrator', 'Site Manager'].includes(user.role)) {
        const usersRes = await api.get('/auth/users');
        const siteManagers = usersRes.data.data.filter((u) => u.role === 'Site Manager');
        setManagers(siteManagers);
      }
    } catch (err) {
      console.error('Error loading projects catalog:', err);
      showNotification('Failed to load projects. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectsAndManagers();
  }, [user.role]);

  const handleOpenCreate = () => {
    setName('');
    setDescription('');
    setLocation('');
    setStartDate('');
    setEndDate('');
    setBudget('');
    setClientName('');
    setManagerId('');
    setStatus('Planning');
    setSubmitError('');
    setShowCreateModal(true);
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setSubmitError('');

    try {
      const payload = {
        name,
        description,
        location,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        budget: budget ? parseFloat(budget) : 0,
        clientName,
        manager: managerId || undefined,
        status,
      };

      const res = await api.post('/projects', payload);
      if (res.data.success) {
        setShowCreateModal(false);
        showNotification('Project created successfully.', 'success');
        fetchProjectsAndManagers();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to create project');
      showNotification('Failed to create project.', 'error');
    }
  };

  const handleOpenEdit = (project) => {
    setSelectedProject(project);
    setName(project.name || '');
    setDescription(project.description || '');
    setLocation(project.location || '');
    setStartDate(project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '');
    setEndDate(project.endDate ? new Date(project.endDate).toISOString().split('T')[0] : '');
    setBudget(project.budget || '');
    setClientName(project.clientName || '');
    setManagerId(project.manager?._id || '');
    setStatus(project.status || 'Planning');
    setSubmitError('');
    setShowEditModal(true);
  };

  const handleEditProject = async (e) => {
    e.preventDefault();
    setSubmitError('');

    try {
      const payload = {
        name,
        description,
        location,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        budget: budget ? parseFloat(budget) : 0,
        clientName,
        manager: managerId || undefined,
        status,
      };

      const res = await api.put(`/projects/${selectedProject._id}`, payload);
      if (res.data.success) {
        setShowEditModal(false);
        showNotification('Project details updated successfully.', 'success');
        fetchProjectsAndManagers();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to update project');
      showNotification('Failed to update project.', 'error');
    }
  };

  const handleOpenDelete = (project) => {
    setSelectedProject(project);
    setShowDeleteModal(true);
  };

  const handleDeleteProject = async () => {
    try {
      const res = await api.delete(`/projects/${selectedProject._id}`);
      if (res.data.success) {
        setShowDeleteModal(false);
        showNotification('Project deleted successfully.', 'success');
        fetchProjectsAndManagers();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to delete project.', 'error');
    }
  };

  // Filter, Search, and Sort Logic
  const filteredProjects = projects
    .filter((p) => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.location && p.location.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.clientName && p.clientName.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      if (sortBy === 'budget-desc') return b.budget - a.budget;
      if (sortBy === 'budget-asc') return a.budget - b.budget;
      if (sortBy === 'date-desc') return new Date(b.startDate || 0) - new Date(a.startDate || 0);
      if (sortBy === 'date-asc') return new Date(a.startDate || 0) - new Date(b.startDate || 0);
      return 0;
    });

  // Pagination Logic
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstItem, indexOfLastItem);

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
            Projects Catalog
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Browse and manage all registered building contracts and operations.
          </p>
        </div>

        {['Administrator', 'Site Manager'].includes(user.role) && (
          <Button onClick={handleOpenCreate} className="flex items-center gap-1.5 h-9">
            <Plus className="w-4 h-4" />
            Add Project
          </Button>
        )}
      </div>

      {/* Filters and Controls Toolbar */}
      <div className="flex flex-col md:flex-row gap-4 p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-xl shadow-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by project, client, or location..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field pl-9"
          />
        </div>

        {/* Status Filter */}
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
            <option value="Planning">Planning</option>
            <option value="In Progress">In Progress</option>
            <option value="On Hold">On Hold</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-4 h-4 text-zinc-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field cursor-pointer !py-1.5 text-xs w-44"
          >
            <option value="name-asc">Alphabetical (A-Z)</option>
            <option value="name-desc">Alphabetical (Z-A)</option>
            <option value="budget-desc">Budget (High to Low)</option>
            <option value="budget-asc">Budget (Low to High)</option>
            <option value="date-desc">Start Date (Newest)</option>
            <option value="date-asc">Start Date (Oldest)</option>
          </select>
        </div>
      </div>

      {/* Grid Content / Empty State */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6">
          <FolderKanban className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">No Projects Found</h3>
          <p className="text-xs text-zinc-400 mt-1.5 mb-6 max-w-sm mx-auto">
            {searchTerm || statusFilter !== 'All'
              ? "We couldn't find matching records. Try adjusting your search queries or filters."
              : 'Add your first construction project to begin monitoring site budgets.'}
          </p>
          {['Administrator', 'Site Manager'].includes(user.role) && (
            <Button onClick={handleOpenCreate} className="mx-auto flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              Create Project
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentProjects.map((proj) => (
              <div
                key={proj._id}
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 text-sm truncate" title={proj.name}>
                      {proj.name}
                    </h3>
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold leading-none ${
                        proj.status === 'In Progress'
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 border border-blue-200/20'
                          : proj.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300 border border-emerald-200/20'
                          : proj.status === 'On Hold'
                          ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300 border border-amber-200/20'
                          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-350'
                      }`}
                    >
                      {proj.status}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2.5 line-clamp-2 h-8">
                    {proj.description || 'No description provided.'}
                  </p>

                  <div className="mt-5 space-y-2 text-xs border-t border-zinc-100 dark:border-zinc-850 pt-4 text-zinc-600 dark:text-zinc-400">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Budget:</span>
                      </div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-100 font-mono">
                        ${proj.budget?.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Timelines:</span>
                      </div>
                      <span className="font-medium">
                        {proj.startDate ? new Date(proj.startDate).toLocaleDateString() : 'TBD'} -{' '}
                        {proj.endDate ? new Date(proj.endDate).toLocaleDateString() : 'TBD'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <UserCheck className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Project Manager:</span>
                      </div>
                      <span className="font-semibold text-zinc-900 dark:text-zinc-200 truncate max-w-[120px]">
                        {proj.manager?.name || 'Unassigned'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Operations buttons */}
                {['Administrator', 'Site Manager'].includes(user.role) && (
                  <div className="mt-6 border-t border-zinc-100 dark:border-zinc-850 pt-4 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleOpenEdit(proj)}
                      className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                      title="Edit Project"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    {user.role === 'Administrator' && (
                      <button
                        onClick={() => handleOpenDelete(proj)}
                        className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-500 hover:text-red-600 transition-colors"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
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
              Add New Project
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="Apex Commercial Center"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Description</label>
                <textarea
                  placeholder="Details about building construction layers..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Location</label>
                  <input
                    type="text"
                    placeholder="New York"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Client Name</label>
                  <input
                    type="text"
                    placeholder="Apex Development"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Project Budget ($)</label>
                  <input
                    type="number"
                    placeholder="500000"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Assign Manager</label>
                  <select
                    value={managerId}
                    onChange={(e) => setManagerId(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="">Select Site Manager</option>
                    {managers.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Project</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
              Edit Project Details
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleEditProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Project Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field min-h-[80px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Client Name</label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Budget ($)</label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              {user.role === 'Administrator' && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Assign Manager</label>
                  <select
                    value={managerId}
                    onChange={(e) => setManagerId(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="">Select Site Manager</option>
                    {managers.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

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
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400 mb-4">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="font-semibold text-sm">Delete Project?</h3>
            </div>
            
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6 leading-relaxed">
              Are you sure you want to delete <strong>{selectedProject?.name}</strong>? This action will permanently remove this project and all associated data.
            </p>

            <div className="flex justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
              <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteProject}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
