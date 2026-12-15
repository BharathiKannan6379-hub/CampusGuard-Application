import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Eye, EyeOff } from 'lucide-react';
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

export default function ManageIncidentsPage() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (status) params.status = status;
      const res = await api.get('/staff/reports', { params });
      setReports(res.data);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [category, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchReports();
  };

  return (
    <div className="space-y-5">
      {/* Search & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by report ID, title, or location..."
              className="w-full pl-10 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#142B4A] text-white text-sm font-medium hover:bg-[#1E3A5F] cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c.replace(/_/g, ' ')}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading campus incident reports..." />
        ) : reports.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No matching incident reports found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-3 px-4">Report ID</th>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Reporter</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0D9488]">
                      {r.reportCode}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">{r.title}</td>
                    <td className="py-3.5 px-4">
                      <CategoryBadge category={r.category} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        {r.isAnonymous && <EyeOff className="h-3.5 w-3.5 text-slate-400" />}
                        {r.reporterName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {r.assignedDepartmentName || 'Unassigned'}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/staff/incidents/${r.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#142B4A] hover:bg-[#1E3A5F] text-xs font-semibold text-white"
                      >
                        <Eye className="h-3.5 w-3.5" /> Investigate
                      </Link>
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
