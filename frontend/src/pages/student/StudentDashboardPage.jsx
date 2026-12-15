import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  SearchCheck,
  CheckCircle2,
  FilePlus2,
  Megaphone,
  Bell,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge, CategoryBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [statsRes, reportsRes, annRes, notifRes] = await Promise.all([
          api.get('/student/dashboard'),
          api.get('/student/reports'),
          api.get('/announcements'),
          api.get('/notifications'),
        ]);
        setStats(statsRes.data);
        setRecentReports(reportsRes.data.slice(0, 5));
        setAnnouncements(annRes.data.slice(0, 4));
        setNotifications(notifRes.data.slice(0, 5));
      } catch {
        // Handled gracefully with empty states
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading your safety dashboard..." />;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#142B4A] to-[#1E3A5F] rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
        <div>
          <p className="text-xs uppercase tracking-wider text-[#5EEAD4] font-semibold">
            Student Safety Portal
          </p>
          <h2 className="font-display text-2xl font-bold mt-1">
            Welcome back, {user?.fullName}
          </h2>
          <p className="text-sm text-slate-200 mt-1">
            {user?.course ? `${user.course} • ` : ''}Report campus safety concerns or track active investigations.
          </p>
        </div>
        <Link
          to="/student/report"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold transition-colors shrink-0 shadow-sm"
        >
          <FilePlus2 className="h-4 w-4" />
          Report an Incident
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Total Reports"
          value={stats?.totalReports ?? 0}
          icon={FileText}
          accent="bg-[#142B4A]/10 text-[#142B4A]"
        />
        <KpiCard
          title="Pending Review"
          value={stats?.pendingReports ?? 0}
          icon={Clock}
          accent="bg-amber-50 text-amber-600"
        />
        <KpiCard
          title="Under Investigation"
          value={stats?.underInvestigationReports ?? 0}
          icon={SearchCheck}
          accent="bg-sky-50 text-sky-600"
        />
        <KpiCard
          title="Resolved Reports"
          value={stats?.resolvedReports ?? 0}
          icon={CheckCircle2}
          accent="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Reports */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-display font-semibold text-[#142B4A]">Recent Reports</h3>
            <Link
              to="/student/my-reports"
              className="text-xs font-semibold text-[#0D9488] hover:underline inline-flex items-center gap-1"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentReports.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              You have not submitted any incident reports yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentReports.map((r) => (
                <Link
                  key={r.id}
                  to={`/student/reports/${r.id}`}
                  className="block px-5 py-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#0D9488] bg-teal-50 px-2 py-0.5 rounded">
                        {r.reportCode}
                      </span>
                      <span className="font-medium text-sm text-slate-800">{r.title}</span>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <CategoryBadge category={r.category} />
                    <span>{r.location}</span>
                    <span>• {r.incidentDate}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Announcements & Notifications */}
        <div className="space-y-6">
          {/* Safety Announcements */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#0D9488]" />
              <h3 className="font-display font-semibold text-[#142B4A]">Safety Announcements</h3>
            </div>
            {announcements.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No announcements published yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {announcements.map((a) => (
                  <div key={a.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">{a.title}</p>
                      {a.priority === 'URGENT' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 shrink-0">
                          <AlertTriangle className="h-3 w-3" /> URGENT
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{a.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#142B4A]" />
                <h3 className="font-display font-semibold text-[#142B4A]">Notifications</h3>
              </span>
              <Link to="/notifications" className="text-xs font-semibold text-[#0D9488] hover:underline">
                View All
              </Link>
            </div>
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">No notifications yet.</div>
            ) : (
              <div className="divide-y divide-slate-100">
                {notifications.map((n) => (
                  <div key={n.id} className={`p-4 ${!n.isRead ? 'bg-teal-50/40' : ''}`}>
                    <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ title, value, icon: Icon, accent }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
        <p className="font-display text-2xl font-bold text-[#142B4A] mt-1 tabular-nums">{value}</p>
      </div>
      <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${accent}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  );
}
