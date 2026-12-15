import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  FileWarning,
  EyeOff,
  Activity,
  BellRing,
  ArrowRight,
  PhoneCall,
  Lock,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function PublicLandingPage() {
  const { user } = useAuth();

  const dashboardPath =
    user?.role === 'ADMIN'
      ? '/admin/dashboard'
      : user?.role === 'STAFF'
      ? '/staff/dashboard'
      : '/student/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Emergency Top Strip */}
      <div className="bg-[#142B4A] text-white text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-medium">
            <PhoneCall className="h-3.5 w-3.5 text-red-400" />
            24/7 Campus Emergency Dispatch: <strong className="font-mono">+1 (800) 555-0199</strong>
          </span>
          <span className="text-slate-300">Confidential &amp; Anonymous Reporting Available</span>
        </div>
      </div>

      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[#142B4A] flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-[#2DD4BF]" />
            </div>
            <div>
              <span className="font-display font-bold text-lg text-[#142B4A] leading-none block">
                CampusGuard
              </span>
              <span className="text-[11px] text-slate-500">Smart Campus Safety System</span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0D9488] text-white text-sm font-semibold hover:bg-[#0F766E] transition-colors"
              >
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-[#142B4A] hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg bg-[#142B4A] text-white text-sm font-semibold hover:bg-[#1E3A5F] transition-colors"
                >
                  Student Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[#142B4A] via-[#1B3960] to-[#0F233D] text-white py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#5EEAD4] text-xs font-semibold tracking-wide uppercase mb-5">
              <Lock className="h-3.5 w-3.5" /> Secure Campus Prevention Portal
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight tracking-tight">
              A Safer Campus Starts With Transparent Reporting.
            </h1>
            <p className="mt-4 text-slate-200 text-base sm:text-lg leading-relaxed max-w-xl">
              Report ragging, harassment, bullying, security hazards, or emergencies in seconds.
              Track every investigation stage in real time with complete privacy protection.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={user ? dashboardPath : '/register'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0D9488] text-white font-semibold text-sm hover:bg-[#0F766E] transition-colors shadow-lg shadow-teal-950/30"
              >
                {user ? 'Open My Portal' : 'Register as Student'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 text-white font-semibold text-sm hover:bg-white/20 transition-colors border border-white/20"
              >
                Staff &amp; Admin Sign In
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <FeatureCard
              icon={EyeOff}
              title="Anonymous Reporting"
              desc="Hide your identity from staff and administrators while still tracking your own report status."
            />
            <FeatureCard
              icon={Activity}
              title="Live Status Tracker"
              desc="Follow every stage from Submitted to Under Review, Investigation, Action Taken, and Resolved."
            />
            <FeatureCard
              icon={FileWarning}
              title="Evidence Upload"
              desc="Attach verified photo evidence (up to 300 KB) securely with unique CPS-YYYY-XXXX tracking IDs."
            />
            <FeatureCard
              icon={BellRing}
              title="Instant Alerts"
              desc="Receive real-time in-app notifications on status updates and urgent campus safety advisories."
            />
          </div>
        </div>
      </section>

      <footer className="mt-auto bg-white border-t border-slate-200 py-6 px-4 text-center text-xs text-slate-500">
        Smart Online Campus Safety and Prevention Management System &copy; {new Date().getFullYear()} CampusGuard
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-5">
      <div className="h-10 w-10 rounded-lg bg-[#0D9488]/20 text-[#5EEAD4] flex items-center justify-center mb-3">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-display font-semibold text-base text-white">{title}</h3>
      <p className="mt-1.5 text-xs text-slate-200 leading-relaxed">{desc}</p>
    </div>
  );
}
