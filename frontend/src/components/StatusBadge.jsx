import React from 'react';

const STATUS_STYLES = {
  SUBMITTED: 'bg-slate-100 text-slate-700 border-slate-200',
  UNDER_REVIEW: 'bg-amber-50 text-amber-700 border-amber-200',
  INVESTIGATION_IN_PROGRESS: 'bg-sky-50 text-sky-700 border-sky-200',
  ACTION_TAKEN: 'bg-teal-50 text-teal-700 border-teal-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
};

const STATUS_LABELS = {
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under Review',
  INVESTIGATION_IN_PROGRESS: 'Investigation in Progress',
  ACTION_TAKEN: 'Action Taken',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = STATUS_LABELS[status] || status;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {label}
    </span>
  );
}

const CATEGORY_LABELS = {
  RAGGING: 'Ragging',
  HARASSMENT: 'Harassment',
  BULLYING: 'Bullying',
  SECURITY_ISSUE: 'Security Issue',
  DRUGS_AND_ALCOHOL: 'Drugs & Alcohol',
  EMERGENCY: 'Emergency',
  INFRASTRUCTURE_PROBLEM: 'Infrastructure',
  OTHER: 'Other',
};

export function CategoryBadge({ category }) {
  const isUrgent = category === 'EMERGENCY' || category === 'RAGGING';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
        isUrgent
          ? 'bg-red-50 text-red-700 border-red-200'
          : 'bg-[#142B4A]/5 text-[#142B4A] border-[#142B4A]/15'
      }`}
    >
      {CATEGORY_LABELS[category] || category}
    </span>
  );
}
