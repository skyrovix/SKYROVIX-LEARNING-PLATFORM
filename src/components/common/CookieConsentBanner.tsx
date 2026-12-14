import React, { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

const CONSENT_STORAGE_KEY = 'skyrovix_course_cookie_consent_v1';

const ADSENSE_ALLOWED_VIEWS = new Set([
  'home',
  'catalog',
  'course-details',
  'about',
  'learn-hub',
  'text-reader',
  'success-stories',
]);

export const CookieConsentBanner: React.FC = () => {
  const { currentView, setCurrentView } = usePlatform();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(CONSENT_STORAGE_KEY)) {
        setVisible(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (!visible || !ADSENSE_ALLOWED_VIEWS.has(currentView)) {
    return null;
  }

  const saveChoice = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // Ignore storage errors
    }
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie and Privacy Notice"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-50 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-[#FB4400]/10 text-[#FB4400]">
          <ShieldCheck size={16} />
        </div>
        <div className="flex-1 space-y-2.5 text-xs text-slate-600 leading-relaxed">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-slate-900 text-[13px]">Cookies &amp; Privacy Notice</p>
            <button
              type="button"
              onClick={() => saveChoice('essential')}
              aria-label="Dismiss cookie notice"
              className="text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
          <p>
            We use essential cookies for account security and third-party cookies (including Google AdSense) to improve your learning experience and display relevant ads. Read our{' '}
            <button
              type="button"
              onClick={() => {
                setCurrentView('privacy-policy');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-[#FB4400] underline font-semibold cursor-pointer"
            >
              Privacy Policy
            </button>
            .
          </p>
          <div className="flex items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => saveChoice('accepted')}
              className="px-3.5 py-1.5 rounded-xl bg-[#FB4400] hover:bg-[#e03c00] text-white font-bold text-[11px] cursor-pointer transition-colors"
            >
              Accept All
            </button>
            <button
              type="button"
              onClick={() => saveChoice('essential')}
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-[11px] cursor-pointer transition-colors"
            >
              Essential Only
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
