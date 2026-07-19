import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useNotification } from '../context/NotificationContext.jsx';
import Button from '../components/Button.jsx';
import {
  Receipt,
  Plus,
  X,
  Eye,
  Check,
  Ban,
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  AlertTriangle,
} from 'lucide-react';

const Expenses = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [expenses, setExpenses] = useState([]);
  const [projects, setProjects] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterProjectId, setFilterProjectId] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Dialog Modals State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);

  // Form Fields State
  const [projectId, setProjectId] = useState('');
  const [siteId, setSiteId] = useState('');
  const [category, setCategory] = useState('Materials');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [receiptFile, setReceiptFile] = useState(null);
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchExpensesAndDetails = async () => {
    try {
      setLoading(true);
      const [projRes, sitesRes] = await Promise.all([api.get('/projects'), api.get('/sites')]);
      setProjects(projRes.data.data);
      setSites(sitesRes.data.data);

      let url = '/expenses';
      if (filterProjectId) {
        url += `?projectId=${filterProjectId}`;
      }
      const expRes = await api.get(url);
      setExpenses(expRes.data.data);
    } catch (err) {
      console.error('Error fetching expenses info:', err);
      showNotification('Failed to retrieve expense ledger logs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpensesAndDetails();
  }, [filterProjectId]);

  const handleOpenCreate = () => {
    setProjectId(projects.length > 0 ? projects[0]._id : '');
    setSiteId('');
    setCategory('Materials');
    setAmount('');
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
    setReceiptFile(null);
    setSubmitError('');
    setShowCreateModal(true);
  };

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('project', projectId);
      if (siteId) formData.append('site', siteId);
      formData.append('category', category);
      formData.append('amount', amount);
      formData.append('description', description);
      formData.append('date', date);
      if (receiptFile) {
        formData.append('receipt', receiptFile);
      }

      const res = await api.post('/expenses', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        setShowCreateModal(false);
        showNotification('Expense log created successfully.', 'success');
        fetchExpensesAndDetails();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to file expense report');
      showNotification('Failed to submit expense.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (exp) => {
    setSelectedExpense(exp);
    setProjectId(exp.project?._id || '');
    setSiteId(exp.site?._id || '');
    setCategory(exp.category || 'Materials');
    setAmount(exp.amount || '');
    setDescription(exp.description || '');
    setDate(exp.date ? new Date(exp.date).toISOString().split('T')[0] : '');
    setReceiptFile(null);
    setSubmitError('');
    setShowEditModal(true);
  };

  const handleEditExpense = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('project', projectId);
      formData.append('site', siteId || '');
      formData.append('category', category);
      formData.append('amount', amount);
      formData.append('description', description);
      formData.append('date', date);
      if (receiptFile) {
        formData.append('receipt', receiptFile);
      }

      const res = await api.put(`/expenses/${selectedExpense._id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data.success) {
        setShowEditModal(false);
        showNotification('Expense report updated successfully.', 'success');
        fetchExpensesAndDetails();
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to update expense');
      showNotification('Failed to update expense details.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDelete = (exp) => {
    setSelectedExpense(exp);
    setShowDeleteModal(true);
  };

  const handleDeleteExpense = async () => {
    try {
      const res = await api.delete(`/expenses/${selectedExpense._id}`);
      if (res.data.success) {
        setShowDeleteModal(false);
        showNotification('Expense report deleted successfully.', 'success');
        fetchExpensesAndDetails();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to delete expense.', 'error');
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      const res = await api.put(`/expenses/${id}/status`, { status });
      if (res.data.success) {
        setExpenses((prev) => prev.map((exp) => (exp._id === id ? { ...exp, status } : exp)));
        showNotification(`Expense status set to: ${status}`, 'success');
      }
    } catch (err) {
      console.error('Failed to update expense status:', err);
      showNotification('Failed to update expense status.', 'error');
    }
  };

  // Search & Filtering Logic
  const filteredExpenses = expenses
    .filter((exp) => {
      const matchesSearch = exp.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'All' || exp.category === filterCategory;
      const matchesStatus = filterStatus === 'All' || exp.status === filterStatus;
      return matchesSearch && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
      if (sortBy === 'amount-desc') return b.amount - a.amount;
      if (sortBy === 'amount-asc') return a.amount - b.amount;
      return 0;
    });

  // Pagination Logic
  const totalPages = Math.ceil(filteredExpenses.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentExpenses = filteredExpenses.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  if (loading && expenses.length === 0) {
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
            Expenses Ledger
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            File project receipts, track expenditures, and approve resource bills.
          </p>
        </div>

        <Button onClick={handleOpenCreate} className="flex items-center gap-1.5 h-9">
          <Plus className="w-4 h-4" />
          Log Expense
        </Button>
      </div>

      {/* Filter toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-xl shadow-sm">
        {/* Search description */}
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search descriptions..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field pl-9"
          />
        </div>

        {/* Project Selector */}
        <div>
          <select
            value={filterProjectId}
            onChange={(e) => {
              setFilterProjectId(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field cursor-pointer"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* Category filter */}
        <div>
          <select
            value={filterCategory}
            onChange={(e) => {
              setFilterCategory(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field cursor-pointer"
          >
            <option value="All">All Categories</option>
            <option value="Materials">Materials</option>
            <option value="Labor">Labor</option>
            <option value="Equipment">Equipment</option>
            <option value="Permits">Permits</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Status filter */}
        <div>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="input-field cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Sorting selection */}
        <div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field cursor-pointer"
          >
            <option value="date-desc">Date (Newest First)</option>
            <option value="date-asc">Date (Oldest First)</option>
            <option value="amount-desc">Amount (High to Low)</option>
            <option value="amount-asc">Amount (Low to High)</option>
          </select>
        </div>
      </div>

      {/* Grid Content / Table / Empty state */}
      {filteredExpenses.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6">
          <Receipt className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">No Expenses Found</h3>
          <p className="text-xs text-zinc-400 mt-1.5 mb-6 max-w-sm mx-auto">
            {searchTerm || filterCategory !== 'All' || filterStatus !== 'All'
              ? 'No matching expenses discovered. Try modifying filters.'
              : 'Add your first operational expense to track project budgets.'}
          </p>
          <Button onClick={handleOpenCreate} className="mx-auto flex items-center gap-1.5">
            <Plus className="w-4 h-4" />
            File Expense Report
          </Button>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 text-xs font-semibold uppercase bg-zinc-50/50 dark:bg-zinc-900/50">
                    <th className="px-6 py-4">Submitted By</th>
                    <th className="px-6 py-4">Project / Site</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Description</th>
                    <th className="px-6 py-4">Receipt</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                  {currentExpenses.map((exp) => {
                    const isPending = exp.status === 'Pending';
                    const canEdit =
                      user.role === 'Administrator' || (isPending && exp.submittedBy?._id === user._id);
                    const canApprove =
                      ['Administrator', 'Site Manager'].includes(user.role) && isPending;

                    return (
                      <tr key={exp._id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-900/10 text-xs">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-zinc-900 dark:text-zinc-100">{exp.submittedBy?.name}</p>
                          <p className="text-[10px] text-zinc-400 uppercase font-medium">{exp.submittedBy?.role}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-zinc-800 dark:text-zinc-200">{exp.project?.name}</p>
                          <p className="text-[10px] text-zinc-400">{exp.site?.name || 'Global Project Level'}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-350">
                            {exp.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 max-w-[150px] truncate" title={exp.description}>
                          {exp.description}
                        </td>
                        <td className="px-6 py-4">
                          {exp.receiptUrl ? (
                            <a
                              href={exp.receiptUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-100 border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 rounded transition-colors uppercase"
                            >
                              View
                            </a>
                          ) : (
                            <span className="text-zinc-400 italic">No receipt</span>
                          )}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                          ${exp.amount.toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                              exp.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400'
                                : exp.status === 'Rejected'
                                ? 'bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400'
                                : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                            }`}
                          >
                            {exp.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {canApprove && (
                              <>
                                <button
                                  onClick={() => handleStatusUpdate(exp._id, 'Approved')}
                                  className="p-1 rounded bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/30 text-emerald-600 border border-emerald-200/20"
                                  title="Approve Expense"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleStatusUpdate(exp._id, 'Rejected')}
                                  className="p-1 rounded bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/30 text-red-500 border border-red-200/20"
                                  title="Reject Expense"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                            {canEdit && (
                              <button
                                onClick={() => handleOpenEdit(exp)}
                                className="p-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                                title="Edit Expense"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canEdit && (
                              <button
                                onClick={() => handleOpenDelete(exp)}
                                className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-500 hover:text-red-650 transition-colors"
                                title="Delete Expense"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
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
              Log Operations Expense
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleCreateExpense} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Target Project</label>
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
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Target Site (Optional)</label>
                  <select
                    value={siteId}
                    onChange={(e) => setSiteId(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="">Global Project level</option>
                    {sites
                      .filter((s) => !projectId || s.project?._id === projectId)
                      .map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="Materials">Materials</option>
                    <option value="Labor">Labor</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Permits">Permits</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Amount Spent ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="1250.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Billing Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Receipt Attachment</label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setReceiptFile(e.target.files[0])}
                    className="w-full text-xs text-zinc-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-zinc-150 file:text-zinc-700 hover:file:bg-zinc-200 dark:file:bg-zinc-800 dark:file:text-zinc-350 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Description</label>
                <textarea
                  required
                  placeholder="Purchased 20 bags of Portland Cement for Foundation Site A..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field min-h-[75px]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="secondary" onClick={() => setShowCreateModal(false)} disabled={submitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Log Expense'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-6 md:p-8 animate-in zoom-in-95 duration-205">
            <button
              onClick={() => setShowEditModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 mb-5">
              Edit Expense details
            </h3>

            {submitError && (
              <div className="p-3 text-xs bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/30 rounded-lg mb-4">
                {submitError}
              </div>
            )}

            <form onSubmit={handleEditExpense} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Target Project</label>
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
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Target Site</label>
                  <select
                    value={siteId}
                    onChange={(e) => setSiteId(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="">Global Project level</option>
                    {sites
                      .filter((s) => !projectId || s.project?._id === projectId)
                      .map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input-field cursor-pointer"
                  >
                    <option value="Materials">Materials</option>
                    <option value="Labor">Labor</option>
                    <option value="Equipment">Equipment</option>
                    <option value="Permits">Permits</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Amount Spent ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="1250.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Billing Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Receipt Attachment</label>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={(e) => setReceiptFile(e.target.files[0])}
                    className="w-full text-xs text-zinc-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-zinc-150 file:text-zinc-700 hover:file:bg-zinc-200 dark:file:bg-zinc-800 dark:file:text-zinc-350 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Description</label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field min-h-[75px]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                <Button variant="secondary" onClick={() => setShowEditModal(false)} disabled={submitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Updating...' : 'Save Changes'}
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
              Delete Expense Entry?
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
              Confirm you want to delete this expense record: <strong>{selectedExpense?.description}</strong>.
            </p>

            <div className="flex justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
              <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDeleteExpense}>
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
