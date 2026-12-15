import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  EyeOff,
  Building2,
  UserCheck,
  AlertOctagon,
  CheckCircle2,
  History,
  Image as ImageIcon,
} from 'lucide-react';
import api from '../../services/api';
import { StatusBadge, CategoryBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const PIPELINE_STEPS = [
  { key: 'SUBMITTED', label: 'Submitted' },
  { key: 'UNDER_REVIEW', label: 'Under Review' },
  { key: 'INVESTIGATION_IN_PROGRESS', label: 'Investigation' },
  { key: 'ACTION_TAKEN', label: 'Action Taken' },
  { key: 'RESOLVED', label: 'Resolved' },
];

export default function ReportDetailsPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReport = async () => {
      try {
        const res = await api.get(`/student/reports/${id}`);
        setReport(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load report details.');
      } finally {
        setLoading(false);
      }
    };
    loadReport();
  }, [id]);

  if (loading) return <LoadingSpinner label="Loading report details..." />;

  if (error || !report) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6 text-red-700 text-sm">
        {error || 'Report not found.'}
      </div>
    );
  }

  const currentStepIdx = PIPELINE_STEPS.findIndex((s) => s.key === report.status);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Link
        to="/student/my-reports"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B4A] hover:text-[#0D9488]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Reports
      </Link>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-[#0D9488] bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
                {report.reportCode}
              </span>
              <CategoryBadge category={report.category} />
              {report.isAnonymous && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                  <EyeOff className="h-3 w-3" /> Anonymous
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#142B4A] mt-3">
              {report.title}
            </h2>
          </div>
          <StatusBadge status={report.status} />
        </div>

        <div className="mt-5 grid sm:grid-cols-3 gap-4 text-sm text-slate-600 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span>{report.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-slate-400" />
            <span className="tabular-nums">{report.incidentDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-slate-400" />
            <span className="tabular-nums">{report.incidentTime}</span>
          </div>
        </div>
      </div>

      {/* Progress Tracker */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-display font-semibold text-[#142B4A] mb-4">
          Report Progress Tracker
        </h3>

        {report.status === 'REJECTED' ? (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800">
            <AlertOctagon className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-sm">Report Rejected</p>
              <p className="text-sm mt-1">
                Reason: {report.rejectionReason || 'No reason provided.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {PIPELINE_STEPS.map((step, index) => {
              const completed = currentStepIdx >= index;
              const active = currentStepIdx === index;
              return (
                <div
                  key={step.key}
                  className={`p-3 rounded-xl border text-center transition-colors ${
                    active
                      ? 'bg-[#0D9488] text-white border-[#0D9488]'
                      : completed
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 mx-auto mb-1" />
                  <p className="text-xs font-semibold">{step.label}</p>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-slate-100 grid sm:grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2 text-slate-600">
            <Building2 className="h-4 w-4 text-[#0D9488]" />
            <span>
              Department:{' '}
              <strong className="text-slate-800">
                {report.assignedDepartmentName || 'Pending Assignment'}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <UserCheck className="h-4 w-4 text-[#0D9488]" />
            <span>
              Assigned Staff:{' '}
              <strong className="text-slate-800">
                {report.assignedStaffName || 'Pending Assignment'}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Description & Evidence */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="font-display font-semibold text-[#142B4A]">Incident Description</h3>
        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
          {report.description}
        </p>

        {report.evidenceFileUrl && (
          <div className="pt-4 border-t border-slate-100">
            <p className="text-sm font-semibold text-[#142B4A] flex items-center gap-2 mb-3">
              <ImageIcon className="h-4 w-4 text-[#0D9488]" />
              Attached Evidence ({report.evidenceFileName})
            </p>
            <img
              src={report.evidenceFileUrl}
              alt="Incident evidence"
              className="max-h-80 rounded-xl border border-slate-200 object-contain bg-slate-50"
            />
          </div>
        )}
      </div>

      {/* Status History & Investigation Remarks */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-display font-semibold text-[#142B4A] flex items-center gap-2 mb-4">
          <History className="h-4 w-4 text-[#0D9488]" />
          Investigation Remarks &amp; Status History
        </h3>

        {!report.history || report.history.length === 0 ? (
          <p className="text-sm text-slate-500">No status history recorded yet.</p>
        ) : (
          <div className="space-y-4">
            {report.history.map((h) => (
              <div
                key={h.id}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={h.newStatus} />
                    <span className="text-xs text-slate-500">
                      by <strong className="text-slate-700">{h.updatedByName}</strong> (
                      {h.updatedByRole})
                    </span>
                  </div>
                  {h.remarks && (
                    <p className="text-sm text-slate-700 mt-1.5">{h.remarks}</p>
                  )}
                </div>
                <span className="text-xs text-slate-400 tabular-nums shrink-0">
                  {new Date(h.updatedAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
