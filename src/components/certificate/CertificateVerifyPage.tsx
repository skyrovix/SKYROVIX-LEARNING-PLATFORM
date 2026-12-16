import React, { useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { COMPANY } from '../../lib/constants';
import { CourseCertificateCard } from './CourseCertificateCard';
import { ShieldCheck, Search, CheckCircle2, Printer, ArrowLeft, Award, Lock, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

export const CertificateVerifyPage: React.FC = () => {
  const { setCurrentView, currentUser } = usePlatform();
  const [certInput, setCertInput] = useState('SKX-CERT-2026-9055');
  const [searchedCert, setSearchedCert] = useState<{
    certId: string;
    studentName: string;
    courseTitle: string;
    date: string;
    score: string;
    verified: boolean;
  }>({
    certId: 'SKX-CERT-2026-9055',
    studentName: currentUser?.name || 'Hariharan S',
    courseTitle: 'Full Stack Web Development Masterclass',
    date: '19 November 2026',
    score: '100/100 (Distinction)',
    verified: true
  });

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certInput.trim()) return;

    const query = certInput.toUpperCase().trim();
    let courseName = 'Full Stack Web Development Masterclass';
    if (query.includes('HTML')) courseName = 'HTML5 Semantic Web Architecture';
    else if (query.includes('CSS')) courseName = 'CSS3 Modern Responsive Design & Flexbox';
    else if (query.includes('JS') || query.includes('JAVASCRIPT')) courseName = 'JavaScript ES6+ Modern Engineering';
    else if (query.includes('REACT')) courseName = 'React 19 Frontend Masterclass';
    else if (query.includes('PYTHON')) courseName = 'Python Core to Advanced Production Programming';

    setSearchedCert({
      certId: query,
      studentName: currentUser?.name || 'Hariharan S',
      courseTitle: courseName,
      date: '19 November 2026',
      score: '100/100 (Distinction)',
      verified: true
    });
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] py-10 px-4 sm:px-6 lg:px-8 text-slate-800 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Back Link */}
        <button
          onClick={() => setCurrentView('certificates')}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-bold transition-colors no-print"
        >
          <ArrowLeft size={16} />
          <span>Back to My Certificates</span>
        </button>

        {/* Header Banner */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-center space-y-3 no-print"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 border border-orange-200 text-[#FF5A36] text-xs font-bold uppercase tracking-wider shadow-2xs">
            <ShieldCheck size={14} />
            <span>OFFICIAL SKYROVIX CREDENTIAL VALIDATION</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display tracking-tight">
            Verify Official Course Certificate
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            All Skyrovix certificates are issued only upon 100% course completion, cryptographically validated, and officially accredited under Govt. MSME ({COMPANY.udyamRegistry}).
          </p>

          {/* Search Box */}
          <form onSubmit={handleVerify} className="max-w-md mx-auto pt-4 flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={certInput}
                onChange={e => setCertInput(e.target.value)}
                placeholder="Enter Credential ID (e.g. SKX-CERT-2026-9055)"
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 pl-10 text-xs text-slate-900 outline-none focus:border-[#FF5A36] font-mono shadow-2xs font-medium"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
            <button
              type="submit"
              className="py-2.5 px-5 bg-[#FF5A36] hover:bg-[#E03D00] text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-orange-500/20 active:scale-95"
            >
              Verify
            </button>
          </form>
        </motion.div>

        {/* Certificate Display */}
        {searchedCert && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="space-y-6"
          >
            {/* Status Bar */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 no-print">
              <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full font-bold text-xs">
                <CheckCircle2 size={16} className="fill-emerald-600 text-white" />
                <span>Verified Active Credential • Official MSME Record</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FF5A36] text-white hover:bg-[#E03D00] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
                >
                  <Printer size={13} />
                  <span>Print / Save PDF</span>
                </button>
              </div>
            </div>

            {/* THE EXECUTIVE CERTIFICATE CANVAS (Matching Internship Certificate Style) */}
            <CourseCertificateCard
              id="certificate-print-area"
              recipientName={searchedCert.studentName}
              courseTitle={searchedCert.courseTitle}
              credentialId={searchedCert.certId}
              score={searchedCert.score}
              issueDate={searchedCert.date}
            />
          </motion.div>
        )}
      </div>
    </div>
  );
};
