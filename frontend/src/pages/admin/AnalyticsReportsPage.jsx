import React, { useEffect, useState } from 'react';
import { Download, Printer, Filter } from 'lucide-react';
import api from '../../services/api';
import { StatusBadge, CategoryBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const CATEGORIES = [
  'RAGGING',
  'HARASSMENT',
  'BULLYING',
  'SECURITY_ISSUE',
  'DRUGS_AND_ALCOHOL',
  'EMERGENCY',
  'INFRASTRUCTURE_PROBLEM',
  'OTHER',
];

const STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'INVESTIGATION_IN_PROGRESS',
  'ACTION_TAKEN',
  'RESOLVED',
  'REJECTED',
];

export default function AnalyticsReportsPage() {
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    category: '',
    status: '',
  });
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.fromDate) params.fromDate = filters.fromDate;
      if (filters.toDate) params.toDate = filters.toDate;
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;

      const [statsRes, reportsRes] = await Promise.all([
        api.get('/admin/dashboard', { params }),
        api.get('/admin/reports', { params }),
      ]);
      setStats(statsRes.data);
      setReports(reportsRes.data);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    loadAnalytics();
  };

  const handleExportCsv = async () => {
    const params = {};
    if (filters.fromDate) params.fromDate = filters.fromDate;
    if (filters.toDate) params.toDate = filters.toDate;
    if (filters.category) params.category = filters.category;
    if (filters.status) params.status = filters.status;

    const res = await api.get('/admin/analytics/export', {
      params,
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'campus-safety-reports.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Filter & Export Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="no-print bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-end gap-3"
      >
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">From Date</label>
          <input
            type="date"
            value={filters.fromDate}
            onChange={(e) => setFilters({ ...filters, fromDate: e.target.value })}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">To Date</label>
          <input
            type="date"
            value={filters.toDate}
            onChange={(e) => setFilters({ ...filters, toDate: e.target.value })}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#142B4A] text-white text-sm font-semibold cursor-pointer"
        >
          <Filter className="h-4 w-4" /> Apply
        </button>

        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            <Printer className="h-4 w-4" /> Print Report
          </button>
        </div>
      </form>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <SummaryBox label="Matching Incidents" value={stats?.totalReports ?? 0} />
        <SummaryBox label="Pending" value={stats?.pendingReports ?? 0} />
        <SummaryBox label="Investigating" value={stats?.underInvestigationReports ?? 0} />
        <SummaryBox label="Resolved" value={stats?.resolvedReports ?? 0} />
      </div>

      {/* Printable Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display font-bold text-[#142B4A]">
            Campus Safety Incident Summary Report
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Generated on {new Date().toLocaleString()}
          </p>
        </div>

        {loading ? (
          <LoadingSpinner label="Generating summary report..." />
        ) : reports.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No incidents match the selected filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Reporter</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reports.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0D9488]">{r.reportCode}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{r.title}</td>
                    <td className="py-3 px-4"><CategoryBadge category={r.category} /></td>
                    <td className="py-3 px-4 text-slate-600 tabular-nums">{r.incidentDate}</td>
                    <td className="py-3 px-4 text-slate-600">{r.location}</td>
                    <td className="py-3 px-4 text-slate-600">{r.reporterName}</td>
                    <td className="py-3 px-4"><StatusBadge status={r.status} /></td>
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

function SummaryBox({ label, value }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-500 uppercase">{label}</p>
      <p className="font-display text-2xl font-bold text-[#142B4A] mt-1 tabular-nums">{value}</p>
    </div>
  );
}
