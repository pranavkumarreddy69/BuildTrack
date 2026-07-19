import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { useNotification } from '../context/NotificationContext.jsx';
import Button from '../components/Button.jsx';
import { CalendarCheck, Save, CheckCircle, XCircle, Search, Filter, Trash2, ArrowUpDown } from 'lucide-react';

const Attendance = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [sites, setSites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [workers, setWorkers] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState({}); // { [userId]: { status, checkInTime, checkOutTime } }
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('name-asc');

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
      showNotification('Failed to fetch construction sites list.', 'error');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSites();
  }, []);

  const fetchAttendanceSheet = async () => {
    if (!selectedSiteId) return;

    try {
      setLoading(true);
      // 1. Get site engineers/workers
      const siteRes = await api.get(`/sites/${selectedSiteId}`);
      const siteEngineers = siteRes.data.data.engineers || [];
      setWorkers(siteEngineers);

      // 2. Fetch existing logs for this date
      const attendanceRes = await api.get(`/attendance/site/${selectedSiteId}?date=${selectedDate}`);
      const existingLogs = attendanceRes.data.data || [];

      // 3. Merge logs
      const records = {};
      siteEngineers.forEach((w) => {
        const logged = existingLogs.find((log) => log.user?._id === w._id);
        records[w._id] = {
          status: logged ? logged.status : 'Present',
          checkInTime: logged ? logged.checkInTime || '08:00' : '08:00',
          checkOutTime: logged ? logged.checkOutTime || '17:00' : '17:00',
          existsInDb: !!logged,
          recordId: logged ? logged._id : null,
        };
      });

      setAttendanceRecords(records);
    } catch (err) {
      console.error('Error loading attendance logs:', err);
      showNotification('Failed to retrieve daily attendance sheet.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceSheet();
  }, [selectedSiteId, selectedDate]);

  const handleStatusChange = (userId, newStatus) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        status: newStatus,
      },
    }));
  };

  const handleTimeChange = (userId, field, value) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [userId]: {
        ...prev[userId],
        [field]: value,
      },
    }));
  };

  const handleSaveAttendance = async () => {
    setSubmitting(true);

    try {
      const recordsArray = Object.keys(attendanceRecords).map((userId) => ({
        user: userId,
        status: attendanceRecords[userId].status,
        checkInTime: attendanceRecords[userId].checkInTime,
        checkOutTime: attendanceRecords[userId].checkOutTime,
      }));

      const payload = {
        site: selectedSiteId,
        date: selectedDate,
        records: recordsArray,
      };

      const res = await api.post('/attendance/mark', payload);
      if (res.data.success) {
        showNotification('Attendance marked and logged successfully.', 'success');
        fetchAttendanceSheet();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to record attendance', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Search & Filter & Sort Logic
  const filteredWorkers = workers
    .filter((w) => {
      const matchesSearch =
        w.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.email.toLowerCase().includes(searchTerm.toLowerCase());
      const record = attendanceRecords[w._id] || { status: 'Present' };
      const matchesStatus = statusFilter === 'All' || record.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name);
      return 0;
    });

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
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Workforce & Attendance
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Select site and calendar date to register workforce check-in and check-out events.
        </p>
      </div>

      {/* Select Controls bar */}
      <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-zinc-900 p-4 border border-zinc-200 dark:border-zinc-800 rounded-xl">
        <div className="flex-1">
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
            Select Site
          </label>
          <select
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
            className="input-field cursor-pointer"
          >
            {sites.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1.5">
            Log Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="input-field cursor-pointer"
          />
        </div>
      </div>

      {/* Filters & search toolbar */}
      {selectedSiteId && (
        <div className="flex flex-col md:flex-row gap-4 p-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by worker name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-zinc-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field cursor-pointer !py-1.5 text-xs w-36"
            >
              <option value="All">All statuses</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Leave">Leave</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-zinc-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field cursor-pointer !py-1.5 text-xs w-36"
            >
              <option value="name-asc">Name (A-Z)</option>
              <option value="name-desc">Name (Z-A)</option>
            </select>
          </div>
        </div>
      )}

      {/* Logs Table / Empty state */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="w-6 h-6 border-4 border-zinc-300 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin"></div>
        </div>
      ) : filteredWorkers.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6">
          <CalendarCheck className="w-12 h-12 text-zinc-300 dark:text-zinc-700 mx-auto mb-4" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">No Workers Listed</h3>
          <p className="text-xs text-zinc-400 mt-1.5 max-w-sm mx-auto">
            {searchTerm || statusFilter !== 'All'
              ? 'No matching workers match selected criteria.'
              : 'Add site engineers to this construction site first to manage their daily attendance sheet.'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm overflow-hidden animate-in fade-in duration-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 text-xs font-semibold uppercase bg-zinc-50/50 dark:bg-zinc-900/50">
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Status Toggle</th>
                  <th className="px-6 py-4">Check-In</th>
                  <th className="px-6 py-4">Check-Out</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                {filteredWorkers.map((worker) => {
                  const record = attendanceRecords[worker._id] || {
                    status: 'Present',
                    checkInTime: '08:00',
                    checkOutTime: '17:00',
                  };
                  return (
                    <tr key={worker._id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-900/10 text-xs">
                      <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-zinc-100">
                        {worker.name}
                      </td>
                      <td className="px-6 py-4 text-xs text-zinc-500">{worker.email}</td>
                      <td className="px-6 py-4">
                        <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 p-0.5 bg-zinc-100/50 dark:bg-zinc-900">
                          {['Present', 'Absent', 'Leave'].map((st) => (
                            <button
                              key={st}
                              onClick={() => handleStatusChange(worker._id, st)}
                              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                                record.status === st
                                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 shadow-sm border border-zinc-200 dark:border-zinc-700/60'
                                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          disabled={record.status !== 'Present'}
                          value={record.checkInTime}
                          onChange={(e) => handleTimeChange(worker._id, 'checkInTime', e.target.value)}
                          className="w-20 bg-transparent border border-zinc-250 dark:border-zinc-800 rounded px-2.5 py-1 text-xs focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 disabled:opacity-40"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          disabled={record.status !== 'Present'}
                          value={record.checkOutTime}
                          onChange={(e) => handleTimeChange(worker._id, 'checkOutTime', e.target.value)}
                          className="w-20 bg-transparent border border-zinc-250 dark:border-zinc-800 rounded px-2.5 py-1 text-xs focus:ring-1 focus:ring-zinc-400 dark:focus:ring-zinc-600 disabled:opacity-40"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end p-5 bg-zinc-50/50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800">
            <Button
              onClick={handleSaveAttendance}
              disabled={submitting}
              className="flex items-center gap-1.5 h-9"
            >
              <Save className="w-4 h-4" />
              {submitting ? 'Saving...' : 'Save Attendance'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
