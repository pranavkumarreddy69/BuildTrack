import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import {
  FolderKanban,
  HardHat,
  Receipt,
  TrendingUp,
  AlertTriangle,
  FileSpreadsheet,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    projectsCount: 0,
    sitesCount: 0,
    expensesTotal: 0,
    lowStockCount: 0
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentExpenses, setRecentExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Parallel API calls
        const [projectsRes, sitesRes, expensesRes] = await Promise.all([
          api.get('/projects'),
          api.get('/sites'),
          api.get('/expenses')
        ]);

        const projects = projectsRes.data.data;
        const sites = sitesRes.data.data;
        const expenses = expensesRes.data.data;

        // Calculate metrics
        const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

        // For low stock count, let's fetch inventory details for each site
        let lowStockItems = 0;
        try {
          const inventoryPromises = sites.map(site => api.get(`/materials/site/${site._id}`));
          const inventories = await Promise.all(inventoryPromises);
          inventories.forEach(inv => {
            const materials = inv.data.data;
            materials.forEach(item => {
              if (item.quantity <= item.minimumRequired) {
                lowStockItems++;
              }
            });
          });
        } catch (err) {
          console.error("Failed to compile inventory stock counts:", err);
        }

        setStats({
          projectsCount: projects.length,
          sitesCount: sites.length,
          expensesTotal: totalSpent,
          lowStockCount: lowStockItems
        });

        setRecentProjects(projects.slice(0, 5));
        setRecentExpenses(expenses.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="w-8 h-8 border-4 border-zinc-300 border-t-zinc-900 dark:border-t-zinc-100 rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Projects',
      value: stats.projectsCount,
      icon: FolderKanban,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400',
      description: 'Active contracts & plans'
    },
    {
      title: 'Active Sites',
      value: stats.sitesCount,
      icon: HardHat,
      color: 'bg-orange-50 text-orange-600 dark:bg-orange-950/20 dark:text-orange-400',
      description: 'Supervised operations'
    },
    {
      title: 'Total Expenses',
      value: `$${stats.expensesTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: Receipt,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400',
      description: 'Approved & pending logs'
    },
    {
      title: 'Low Stock Alerts',
      value: stats.lowStockCount,
      icon: AlertTriangle,
      color: stats.lowStockCount > 0 
        ? 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400 animate-pulse'
        : 'bg-zinc-50 text-zinc-600 dark:bg-zinc-900/20 dark:text-zinc-400',
      description: 'Items below thresholds'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header Greeting */}
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Hello, {user?.name}
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Here is an operational overview of your construction sites for today.
        </p>
      </div>

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`p-2 rounded-lg ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4">
                <span className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
                  {card.value}
                </span>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1.5 font-medium">
                  {card.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Projects list */}
        <div className="lg:col-span-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">
              Recent Projects
            </h3>
            {user?.role !== 'Site Engineer' && (
              <Link
                to="/projects"
                className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                New Project
              </Link>
            )}
          </div>

          {recentProjects.length === 0 ? (
            <p className="text-sm text-zinc-400 py-6 text-center">No projects registered yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 text-xs font-semibold uppercase">
                    <th className="pb-3">Project Name</th>
                    <th className="pb-3">Location</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Budget</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                  {recentProjects.map((proj) => (
                    <tr key={proj._id} className="text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30">
                      <td className="py-3.5 font-medium text-zinc-900 dark:text-zinc-100">
                        {proj.name}
                      </td>
                      <td className="py-3.5 text-xs">{proj.location || 'N/A'}</td>
                      <td className="py-3.5 text-xs">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full font-medium ${
                            proj.status === 'In Progress'
                              ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300 border border-blue-200/30'
                              : proj.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300 border border-emerald-200/30'
                              : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                          }`}
                        >
                          {proj.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right font-mono font-medium text-zinc-950 dark:text-zinc-100">
                        ${proj.budget?.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Expenses */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 rounded-xl p-6 shadow-sm flex flex-col">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm mb-6">
            Recent Expenses
          </h3>

          {recentExpenses.length === 0 ? (
            <p className="text-sm text-zinc-400 py-6 text-center my-auto">No expenses reported.</p>
          ) : (
            <div className="space-y-4 flex-1 overflow-y-auto">
              {recentExpenses.map((exp) => (
                <div
                  key={exp._id}
                  className="flex items-center justify-between p-3 rounded-lg border border-zinc-100 dark:border-zinc-800 bg-zinc-50/30 dark:bg-zinc-900/20"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">
                      {exp.description}
                    </p>
                    <p className="text-[10px] text-zinc-400 mt-1 uppercase font-medium">
                      {exp.category} • {new Date(exp.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 font-mono">
                      ${exp.amount.toFixed(2)}
                    </span>
                    <span
                      className={`block text-[9px] font-semibold mt-1 uppercase ${
                        exp.status === 'Approved'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : exp.status === 'Rejected'
                          ? 'text-red-500'
                          : 'text-zinc-400'
                      }`}
                    >
                      {exp.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
