import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Star, ArrowRight, Building, ShieldCheck } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { tickets } = useData();

  // Only verified feedback from real database tickets
  const verifiedReviews = tickets.filter(
    (t) => Boolean(t.clientFeedback && t.clientFeedback.trim()) || Boolean(t.clientRating)
  );

  return (
    <div className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-semibold text-emerald-600 uppercase tracking-widest">
          Enterprise Proof
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Verified Client Resolution Feedback
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Authentic post-incident sign-off reviews recorded directly from completed tickets in the TechRescue database.
        </p>
      </div>

      {verifiedReviews.length === 0 ? (
        <div className="max-w-2xl mx-auto p-10 rounded-2xl card-3d-static text-center space-y-4">
          <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            No Client Reviews Published Yet
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            TechRescue only displays real, verified feedback submitted by clients after ticket resolution in our database. Once organizations confirm completed incidents, their ratings and remarks appear here automatically.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {verifiedReviews.map((t) => (
            <div
              key={t.id}
              className="p-7 rounded-2xl card-3d-static flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{t.clientCompany || t.clientName}</span>
                  </span>
                  {t.clientRating && (
                    <div className="flex items-center text-emerald-600 shrink-0">
                      {Array.from({ length: t.clientRating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-emerald-50/70 p-3 rounded-lg border border-emerald-100">
                  <span className="font-mono text-xs font-bold text-emerald-700 block">
                    {t.ticketNumber} · {t.category}
                  </span>
                  <span className="text-[11px] text-slate-600 font-medium block mt-0.5 line-clamp-1">
                    {t.title}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed italic">
                  &ldquo;{t.clientFeedback || 'Resolution verified and confirmed by client.'}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <span className="font-bold text-xs text-slate-900 block">{t.clientName}</span>
                <span className="text-[11px] text-slate-500 block">{t.environment}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center pt-2">
        <button
          onClick={() => navigate(isAuthenticated ? '/client/dashboard' : '/auth/login')}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold btn-3d-green rounded-lg cursor-pointer"
        >
          <span>{isAuthenticated ? 'Open Client Console' : 'Sign In to Portal'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
