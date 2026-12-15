import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Clock,
  EyeOff,
  UserCheck,
  History,
  Image as ImageIcon,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import { StatusBadge, CategoryBadge } from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';

const STATUS_OPTIONS = [
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'INVESTIGATION_IN_PROGRESS', label: 'Investigation in Progress' },
  { value: 'ACTION_TAKEN', label: 'Action Taken' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export default function AdminIncidentDetailsPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [staffId, setStaffId] = useState('');
  const [newStatus, setNewStatus] = useState('UNDER_REVIEW');
  const [remarks, setRemarks] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadData = async () => {
      try {
        const [repRes, deptRes, staffRes] = await Promise.all([
          api.get(`/admin/reports/${id}`),
          api.get('/departments'),
          api.get('/admin/staff-members'),
        ]);
        setReport(repRes.data);
        setDepartments(deptRes.data);
        setStaffMembers(staffRes.data);
        setDepartmentId(repRes.data.assignedDepartmentId || '');
        setStaffId(repRes.data.assignedStaffId || '');
        if (!['SUBMITTED', 'RESOLVED', 'REJECTED'].includes(repRes.data.status)) {
          setNewStatus(repRes.data.status);
        }
      } catch (err) {
        setFeedback({ type: 'error', text: err.response?.data?.message || 'Unable to load report.' });
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleAssign = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    setSaving(true);
    try {
      const res = await api.patch(`/admin/reports/${id}/assign`, {
        departmentId: departmentId ? Number(departmentId) : null,
        staffId: staffId ? Number(staffId) : null,
      });
      setReport(res.data);
      setFeedback({ type: 'success', text: 'Department and staff assignment saved.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Assignment failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', text: '' });
    if (newStatus === 'REJECTED' && !rejectionReason.trim()) {
      setFeedback({ type: 'error', text: 'Rejection reason is mandatory.' });
      return;
    }
    setSaving(true);
    try {
      const res = await api.patch(`/admin/reports/${id}/status`, {
        status: newStatus,
        remarks: remarks.trim(),
        rejectionReason: newStatus === 'REJECTED' ? rejectionReason.trim() : null,
      });
      setReport(res.data);
      setRemarks('');
      setRejectionReason('');
      setFeedback({ type: 'success', text: 'Incident status updated.' });
    } catch (err) {
      setFeedback({ type: 'error', text: err.response?.data?.message || 'Status update failed.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading incident details..." />;
  if (!report) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-6 text-red-700 text-sm">
        {feedback.text || 'Report not found.'}
      </div>
    );
  }

  const isClosed = report.status === 'RESOLVED' || report.status === 'REJECTED';

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Link
        to="/admin/incidents"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#142B4A] hover:text-[#0D9488]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Incident Management
      </Link>

      {feedback.text && (
        <div
          className={`p-4 rounded-xl border flex items-center gap-2.5 text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Details Card */}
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
                  <EyeOff className="h-3 w-3" /> Anonymous Identity Protected
                </span>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#142B4A] mt-3">{report.title}</h2>
            <p className="text-xs text-slate-500 mt-1">
              Reporter: <strong className="text-slate-700">{report.reporterName}</strong>
              {!report.isAnonymous && report.reporterEmail ? ` (${report.reporterEmail})` : ''}
            </p>
          </div>
          <StatusBadge status={report.status} />
        </div>

        <div className="mt-5 grid sm:grid-cols-3 gap-4 text-sm text-slate-600 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" /> {report.location}</div>
          <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-slate-400" /> {report.incidentDate}</div>
          <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-slate-400" /> {report.incidentTime}</div>
        </div>

        <p className="mt-5 pt-4 border-t border-slate-100 text-sm text-slate-700 whitespace-pre-line">
          {report.description}
        </p>

        {report.evidenceFileUrl && (
          <div className="mt-5 pt-4 border-t border-slate-100">
            <p className="text-sm font-semibold text-[#142B4A] flex items-center gap-2 mb-3">
              <ImageIcon className="h-4 w-4 text-[#0D9488]" /> Evidence ({report.evidenceFileName})
            </p>
            <img
              src={report.evidenceFileUrl}
              alt="Evidence"
              className="max-h-72 rounded-xl border border-slate-200 object-contain bg-slate-50"
            />
          </div>
        )}
      </div>

      {/* Admin Controls */}
      <div className="grid md:grid-cols-2 gap-6">
        <form onSubmit={handleAssign} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit">
          <h3 className="font-display font-semibold text-[#142B4A] flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-[#0D9488]" />
            Assign Department &amp; Staff Member
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Department</label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">Assign to Staff</label>
            <select
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="">Select Staff Member</option>
              {staffMembers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} {s.departmentName ? `(${s.departmentName})` : ''}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 px-4 rounded-lg bg-[#142B4A] hover:bg-[#1E3A5F] text-white text-sm font-semibold cursor-pointer"
          >
            Save Assignment
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-display font-semibold text-[#142B4A] mb-4">Update Status &amp; Remarks</h3>
          {isClosed ? (
            <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-200">
              This report is closed ({report.status}).
            </p>
          ) : (
            <form onSubmit={handleStatusUpdate} className="space-y-4">
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>

              {newStatus === 'REJECTED' && (
                <textarea
                  required
                  rows={2}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Mandatory rejection reason..."
                  className="w-full px-3.5 py-2 rounded-lg border border-red-300 text-sm"
                />
              )}

              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Investigation remarks..."
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
              />

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold cursor-pointer"
              >
                Update Status
              </button>
            </form>
          )}
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-display font-semibold text-[#142B4A] flex items-center gap-2 mb-4">
          <History className="h-4 w-4 text-[#0D9488]" /> Investigation History
        </h3>
        <div className="space-y-3">
          {report.history?.map((h) => (
            <div key={h.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={h.newStatus} />
                  <span className="text-xs text-slate-500">
                    by <strong>{h.updatedByName}</strong> ({h.updatedByRole})
                  </span>
                </div>
                {h.remarks && <p className="text-sm text-slate-700 mt-1.5">{h.remarks}</p>}
              </div>
              <span className="text-xs text-slate-400 tabular-nums shrink-0">
                {new Date(h.updatedAt).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
