import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  Upload,
  AlertCircle,
  CheckCircle2,
  EyeOff,
  X,
} from 'lucide-react';
import api from '../../services/api';

const CATEGORIES = [
  { value: 'RAGGING', label: 'Ragging' },
  { value: 'HARASSMENT', label: 'Harassment' },
  { value: 'BULLYING', label: 'Bullying' },
  { value: 'SECURITY_ISSUE', label: 'Security Issue' },
  { value: 'DRUGS_AND_ALCOHOL', label: 'Drugs & Alcohol' },
  { value: 'EMERGENCY', label: 'Emergency' },
  { value: 'INFRASTRUCTURE_PROBLEM', label: 'Infrastructure Problem' },
  { value: 'OTHER', label: 'Other' },
];

const MAX_IMAGE_BYTES = 300 * 1024; // 300 KB

export default function ReportIncidentPage() {
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    title: '',
    category: 'SECURITY_ISSUE',
    incidentDate: today,
    incidentTime: '12:00',
    location: '',
    description: '',
    isAnonymous: false,
  });
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [submittedReport, setSubmittedReport] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) {
      setEvidenceFile(null);
      setPreviewUrl('');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('Evidence must be a valid image file (JPG, PNG, GIF, or WEBP).');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('Evidence image must not exceed 300 KB.');
      e.target.value = '';
      return;
    }

    setEvidenceFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const clearFile = () => {
    setEvidenceFile(null);
    setPreviewUrl('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmittedReport(null);

    if (form.title.trim().length < 5) {
      setError('Incident title must contain at least 5 characters.');
      return;
    }
    if (form.description.trim().length < 20) {
      setError('Detailed description must contain at least 20 characters.');
      return;
    }
    if (form.incidentDate > today) {
      setError('Incident date cannot be in the future.');
      return;
    }

    const payload = new FormData();
    payload.append(
      'report',
      new Blob(
        [
          JSON.stringify({
            title: form.title.trim(),
            category: form.category,
            incidentDate: form.incidentDate,
            incidentTime: form.incidentTime,
            location: form.location.trim(),
            description: form.description.trim(),
            isAnonymous: form.isAnonymous,
          }),
        ],
        { type: 'application/json' }
      )
    );
    if (evidenceFile) {
      payload.append('evidence', evidenceFile);
    }

    setSubmitting(true);
    try {
      const res = await api.post('/student/reports', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSubmittedReport(res.data);
      setForm({
        title: '',
        category: 'SECURITY_ISSUE',
        incidentDate: today,
        incidentTime: '12:00',
        location: '',
        description: '',
        isAnonymous: false,
      });
      clearFile();
    } catch (err) {
      const data = err.response?.data;
      if (data?.fieldErrors) {
        setError(Object.values(data.fieldErrors)[0] || data.message);
      } else {
        setError(data?.message || 'Failed to submit incident report.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {submittedReport && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h3 className="font-display font-semibold text-emerald-900">
              Incident Report Submitted Successfully
            </h3>
            <p className="text-sm text-emerald-800 mt-1">
              Your tracking ID is{' '}
              <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">
                {submittedReport.reportCode}
              </span>
              . Campus safety staff have been notified.
            </p>
            <div className="mt-3 flex gap-3">
              <Link
                to={`/student/reports/${submittedReport.id}`}
                className="text-xs font-semibold text-emerald-800 underline"
              >
                View Report Details
              </Link>
              <Link
                to="/student/my-reports"
                className="text-xs font-semibold text-emerald-800 underline"
              >
                Go to My Reports
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
          <div className="h-10 w-10 rounded-xl bg-[#142B4A] text-[#2DD4BF] flex items-center justify-center">
            <FilePlus2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#142B4A]">
              Report a Campus Safety Incident
            </h2>
            <p className="text-xs text-slate-500">
              Provide accurate details so our safety team can respond promptly.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Incident Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="title"
              required
              minLength={5}
              value={form.title}
              onChange={handleChange}
              placeholder="Brief summary (minimum 5 characters)"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Incident Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="incidentDate"
                required
                max={today}
                value={form.incidentDate}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Incident Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                name="incidentTime"
                required
                value={form.incidentTime}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Campus Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="location"
              required
              value={form.location}
              onChange={handleChange}
              placeholder="e.g., Block B Hostel Corridor, Central Library Parking"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-slate-700">
                Detailed Description <span className="text-red-500">*</span>
              </label>
              <span className="text-xs text-slate-400">
                {form.description.trim().length} / 20 min chars
              </span>
            </div>
            <textarea
              name="description"
              required
              minLength={20}
              rows={4}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what happened, people involved, and any immediate risks (minimum 20 characters)..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          {/* Anonymous Checkbox */}
          <label className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              name="isAnonymous"
              checked={form.isAnonymous}
              onChange={handleChange}
              className="mt-0.5 h-4 w-4 rounded text-[#0D9488] focus:ring-[#0D9488]"
            />
            <div>
              <span className="text-sm font-semibold text-[#142B4A] flex items-center gap-1.5">
                <EyeOff className="h-4 w-4 text-[#0D9488]" />
                Submit Anonymously
              </span>
              <p className="text-xs text-slate-600 mt-0.5">
                Your name, email, and course will be hidden from staff and administrators. You can
                still track this report under My Reports.
              </p>
            </div>
          </label>

          {/* Optional Image Upload */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Optional Evidence Image (Max 300 KB)
            </label>
            {!evidenceFile ? (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl p-6 hover:border-[#0D9488] transition-colors cursor-pointer bg-slate-50/50">
                <Upload className="h-6 w-6 text-slate-400 mb-2" />
                <span className="text-sm font-medium text-slate-700">
                  Click to upload image evidence
                </span>
                <span className="text-xs text-slate-500 mt-0.5">
                  JPG, PNG, GIF, or WEBP up to 300 KB
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50">
                <div className="flex items-center gap-3">
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="Evidence preview"
                      className="h-14 w-14 rounded-lg object-cover border border-slate-200"
                    />
                  )}
                  <div>
                    <p className="text-sm font-medium text-slate-800">{evidenceFile.name}</p>
                    <p className="text-xs text-slate-500">
                      {(evidenceFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearFile}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
                  title="Remove image"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Submitting Report...' : 'Submit Incident Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
