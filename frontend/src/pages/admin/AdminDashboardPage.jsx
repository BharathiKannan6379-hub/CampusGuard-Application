import React, { useEffect, useState } from 'react';
import {
  Users,
  UserCog,
  ClipboardList,
  Clock,
  SearchCheck,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const PIE_COLORS = ['#64748B', '#F59E0B', '#0284C7', '#0D9488', '#10B981', '#DC2626'];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get('/admin/dashboard');
        setStats(res.data);
      } catch {
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) return <LoadingSpinner label="Loading administrator analytics..." />;

  const categoryData = Object.entries(stats?.reportsByCategory || {}).map(([name, value]) => ({
    name: name.replace(/_/g, ' '),
    count: value,
  }));

  const statusData = Object.entries(stats?.reportsByStatus || {})
    .filter(([, value]) => value > 0)
    .map(([name, value]) => ({
      name: name.replace(/_/g, ' '),
      value,
    }));

  const monthlyData = Object.entries(stats?.monthlyIncidents || {}).map(([month, count]) => ({
    month,
    incidents: count,
  }));

  return (
    <div className="space-y-6">
      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard title="Total Students" value={stats?.totalStudents ?? 0} icon={Users} accent="bg-indigo-50 text-indigo-600" />
        <KpiCard title="Total Staff" value={stats?.totalStaff ?? 0} icon={UserCog} accent="bg-teal-50 text-[#0D9488]" />
        <KpiCard title="Total Incidents" value={stats?.totalReports ?? 0} icon={ClipboardList} accent="bg-[#142B4A]/10 text-[#142B4A]" />
        <KpiCard title="Pending" value={stats?.pendingReports ?? 0} icon={Clock} accent="bg-amber-50 text-amber-600" />
        <KpiCard title="Investigating" value={stats?.underInvestigationReports ?? 0} icon={SearchCheck} accent="bg-sky-50 text-sky-600" />
        <KpiCard title="Resolved" value={stats?.resolvedReports ?? 0} icon={CheckCircle2} accent="bg-emerald-50 text-emerald-600" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-[#142B4A] mb-4">
            Reports by Category
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -15, bottom: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" interval={0} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#142B4A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-[#142B4A] mb-4">
            Reports by Status
          </h3>
          <div className="h-72">
            {statusData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No incident data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                  >
                    {statusData.map((_, idx) => (
                      <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Monthly Incident Statistics */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-display font-semibold text-[#142B4A] mb-4">
          Monthly Incident Statistics
        </h3>
        <div className="h-64">
          {monthlyData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-400">
              No monthly incident records yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="incidents"
                  stroke="#0D9488"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#142B4A' }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ title, value, icon: Icon, accent }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wide">{title}</p>
        <p className="font-display text-2xl font-bold text-[#142B4A] mt-1 tabular-nums">{value}</p>
      </div>
      <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${accent}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
}
