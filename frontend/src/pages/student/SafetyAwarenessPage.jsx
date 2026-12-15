import React, { useEffect, useState } from 'react';
import {
  PhoneCall,
  ShieldAlert,
  BookOpenCheck,
  Megaphone,
  AlertTriangle,
} from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

const EMERGENCY_CONTACTS = [
  { label: '24/7 Campus Security Control Room', phone: '+1 (800) 555-0199', badge: 'Emergency' },
  { label: 'Anti-Ragging National Helpline', phone: '1800-180-5522', badge: 'Anti-Ragging' },
  { label: 'Campus Medical & Ambulance', phone: '+1 (800) 555-0144', badge: 'Medical' },
  { label: 'Student Counseling & Welfare Cell', phone: '+1 (800) 555-0177', badge: 'Support' },
];

const SAFETY_TIPS = [
  'Use well-lit campus walkways and buddy-up during late evening hours.',
  'Never share hostel access cards, OTPs, or personal passwords with anyone.',
  'Report suspicious activity, broken lighting, or malfunctioning CCTV cameras immediately.',
  'Save Campus Security Dispatch in your speed-dial for urgent emergencies.',
];

const GUIDELINES = [
  'Zero-tolerance policy against ragging, bullying, harassment, and substance abuse.',
  'All anonymous reports are strictly protected; reporter identity is masked from investigators.',
  'Submit accurate incident dates, locations, and photo evidence (under 300 KB) when available.',
  'False or malicious reporting is subject to disciplinary review under the campus code of conduct.',
];

export default function SafetyAwarenessPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnnouncements = async () => {
      try {
        const res = await api.get('/announcements');
        setAnnouncements(res.data);
      } catch {
        setAnnouncements([]);
      } finally {
        setLoading(false);
      }
    };
    loadAnnouncements();
  }, []);

  return (
    <div className="space-y-6">
      {/* Emergency Contacts */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h2 className="font-display text-lg font-bold text-[#142B4A] flex items-center gap-2 mb-4">
          <PhoneCall className="h-5 w-5 text-red-600" />
          Emergency Contact Information
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {EMERGENCY_CONTACTS.map((c) => (
            <div
              key={c.label}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70"
            >
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-red-100 text-red-700">
                {c.badge}
              </span>
              <p className="text-sm font-semibold text-[#142B4A] mt-2">{c.label}</p>
              <p className="font-mono text-sm font-bold text-[#0D9488] mt-1">{c.phone}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Tips & Guidelines */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-display text-base font-bold text-[#142B4A] flex items-center gap-2 mb-4">
            <ShieldAlert className="h-5 w-5 text-[#0D9488]" />
            Campus Safety Tips
          </h3>
          <ul className="space-y-3 text-sm text-slate-700">
            {SAFETY_TIPS.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="h-5 w-5 rounded-full bg-teal-50 text-[#0D9488] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h3 className="font-display text-base font-bold text-[#142B4A] flex items-center gap-2 mb-4">
            <BookOpenCheck className="h-5 w-5 text-[#142B4A]" />
            Campus Safety Guidelines
          </h3>
          <ul className="space-y-3 text-sm text-slate-700">
            {GUIDELINES.map((g, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="h-5 w-5 rounded-full bg-[#142B4A]/10 text-[#142B4A] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Published Announcements */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-display text-lg font-bold text-[#142B4A] flex items-center gap-2 mb-4">
          <Megaphone className="h-5 w-5 text-[#0D9488]" />
          Published Campus Safety Announcements
        </h3>
        {loading ? (
          <LoadingSpinner label="Loading announcements..." />
        ) : announcements.length === 0 ? (
          <p className="text-sm text-slate-500">No announcements published yet.</p>
        ) : (
          <div className="space-y-4">
            {announcements.map((a) => (
              <div
                key={a.id}
                className={`p-4 rounded-xl border ${
                  a.priority === 'URGENT'
                    ? 'bg-red-50/50 border-red-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display font-semibold text-[#142B4A] flex items-center gap-2">
                    {a.priority === 'URGENT' && (
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                    )}
                    {a.title}
                  </h4>
                  <span className="text-xs text-slate-400">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-slate-700 mt-1.5 whitespace-pre-line">{a.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
