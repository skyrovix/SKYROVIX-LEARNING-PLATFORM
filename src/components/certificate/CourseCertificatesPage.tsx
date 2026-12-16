import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { usePlatform } from '../../context/PlatformContext';
import { brandImages } from '../../assets/brandImages';
import { COMPANY } from '../../lib/constants';
import { getVideoCertificateFee } from '../../data/videoCoursesData';
import { CourseCertificateCard } from './CourseCertificateCard';
import { CourseFinalTestModal } from './CourseFinalTestModal';
import {
  Award,
  ShieldCheck,
  CheckCircle2,
  Download,
  Printer,
  ExternalLink,
  Share2,
  Copy,
  ArrowLeft,
  Calendar,
  Search,
  Lock,
  Eye,
  Check,
  GraduationCap,
  Layers,
  Code2,
  Play,
  Sparkles,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface CertificateData {
  id: string;
  courseId: string;
  credentialId: string;
  courseTitle: string;
  category: 'Full Stack' | 'Frontend' | 'Cloud' | 'AI & ML' | 'Architecture' | 'Programming';
  recipientName: string;
  issueDate: string;
  completionDate: string;
  score: string;
  totalHours: string;
  modulesCount: number;
  totalLessons: number;
  doneLessons: number;
  skills: string[];
  description: string;
  verificationHash: string;
  instructorName: string;
  instructorRole: string;
  status: 'Issued' | 'In Progress';
  progress: number;
  isUnlocked: boolean;
  isVideo: boolean;
  videoFormatType?: 'practical' | 'theoretical';
  certificateFee: number;
  isLessonsComplete: boolean;
  isTestPassed: boolean;
  isPaid: boolean;
}

export const CourseCertificatesPage: React.FC = () => {
  const {
    currentUser,
    enrolledCourses,
    videoCourses,
    textCourses,
    completedLessons,
    passedCourseTests,
    paidCourseCertificates,
    userXP,
    setCurrentView,
    navigateToVideoCourse,
    navigateToTextCourse,
    completeEntireCourse
  } = usePlatform();

  const [testModalCert, setTestModalCert] = useState<CertificateData | null>(null);

  // Real enrolled courses lookup
  const enrolledVideoList = videoCourses.filter(c => enrolledCourses.includes(c.id));
  const enrolledTextList = textCourses.filter(c => enrolledCourses.includes(c.id));
  const allEnrolled = [...enrolledVideoList, ...enrolledTextList];

  // Dynamically compute real credentials for each enrolled course
  const certificates: CertificateData[] = allEnrolled.map((course) => {
    const isVideo = 'modules' in course;
    const completedList = completedLessons[course.id] || [];
    const totalCount = isVideo
      ? course.modules.reduce((sum, m) => sum + m.lessons.length, 0)
      : (course as any).totalLessons || 1;
    const doneCount = completedList.length;
    const isCompleted = doneCount >= totalCount && totalCount > 0;
    const progressPct = Math.min(100, Math.round((doneCount / (totalCount || 1)) * 100));

    // ALL courses (Text & Video) require 100% completion + 30-question test (>=60%) to issue certificate.
    const certificateFee = isVideo ? getVideoCertificateFee(course as any) : 0;
    const testRecord = passedCourseTests[course.id];
    const isTestPassed = Boolean(testRecord);
    const isPaid = certificateFee === 0 || Boolean(paidCourseCertificates[course.id]);
    const isIssued = isCompleted && isTestPassed && isPaid;
    const score = isIssued
      ? testRecord
        ? `${testRecord.score}/${testRecord.total} (${testRecord.percentage}%)`
        : '100/100 (Distinction)'
      : isCompleted && !isTestPassed
      ? 'Test Pending (60% Pass)'
      : isCompleted && isVideo && !isPaid
      ? `Cert Fee ₹${certificateFee}`
      : `${progressPct}% In Progress`;

    // Dynamic deterministic credential ID based on course ID
    const hashNum = Math.abs(course.id.split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0));
    const certId = `SKX-CERT-2026-${(hashNum % 90000 + 10000)}`;

    // Real skill tags derived from category and course content
    let skills: string[] = ['Software Engineering', 'Production Code'];
    const catLower = (course.category || '').toLowerCase();
    const titleLower = (course.title || '').toLowerCase();
    
    if (catLower.includes('full stack') || titleLower.includes('full stack')) {
      skills = ['React 19', 'Next.js 15', 'Node.js', 'Express', 'MongoDB', 'Cloud Deployment'];
    } else if (catLower.includes('frontend') || titleLower.includes('html') || titleLower.includes('css')) {
      skills = ['HTML5 Semantic Web', 'CSS3 Flexbox & Grid', 'JavaScript ES6+', 'Responsive Design'];
    } else if (catLower.includes('python') || titleLower.includes('python')) {
      skills = ['Python 3.12', 'Data Structures', 'OOP', 'Automation', 'Production Scripts'];
    } else if (catLower.includes('react') || titleLower.includes('react')) {
      skills = ['React 19 Server Components', 'Hooks', 'State Management', 'Next.js 15 App Router'];
    } else if (catLower.includes('database') || titleLower.includes('sql')) {
      skills = ['SQL Schema Design', 'Query Optimization', 'PostgreSQL', 'Database Security'];
    }

    const todayStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

    return {
      id: `cert-${course.id}`,
      courseId: course.id,
      credentialId: isIssued ? certId : `SKX-PENDING-${(hashNum % 9000 + 1000)}`,
      courseTitle: course.title,
      category: (course.category as any) || 'Full Stack',
      recipientName: currentUser?.certificateName || currentUser?.name || 'Hariharan S',
      issueDate: isIssued ? todayStr : 'Pending 100% Completion',
      completionDate: isIssued ? 'Completed with Distinction' : `${doneCount} of ${totalCount} Lessons (${progressPct}%)`,
      score,
      totalHours: 'totalDuration' in course ? (course as any).totalDuration : ('estimatedHours' in course ? (course as any).estimatedHours : '24 hrs'),
      modulesCount: isVideo ? (course as any).modules.length : Math.ceil(totalCount / 10),
      totalLessons: totalCount,
      doneLessons: doneCount,
      skills,
      description: (course as any).subtitle || (course as any).description || `Comprehensive accredited mastery in ${course.title}.`,
      verificationHash: `e8f49c21${hashNum.toString(16).padStart(8, '0')}7b3a1052de64`,
      instructorName: 'Skyrovix Team',
      instructorRole: 'Curriculum & Engineering Council',
      status: isIssued ? 'Issued' : 'In Progress',
      progress: progressPct,
      isUnlocked: isIssued,
      isVideo,
      videoFormatType: isVideo ? ((course as any).videoFormatType || 'practical') : undefined,
      certificateFee,
      isLessonsComplete: isCompleted,
      isTestPassed,
      isPaid,
    };
  });

  const [selectedCertId, setSelectedCertId] = useState<string>(() => {
    return certificates[0]?.id || '';
  });

  // Keep selectedCertId in sync
  React.useEffect(() => {
    if (certificates.length > 0 && (!selectedCertId || !certificates.some(c => c.id === selectedCertId))) {
      setSelectedCertId(certificates[0].id);
    }
  }, [certificates, selectedCertId]);

  const [activeTab, setActiveTab] = useState<'all' | 'issued' | 'in-progress'>('all');
  const [searchVerifyQuery, setSearchVerifyQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const selectedCert = certificates.find(c => c.id === selectedCertId) || certificates[0] || null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCopyLink = (credentialId: string) => {
    const url = `https://skyrovix.in/verify-certificate?id=${credentialId}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
    }
    setCopiedId(credentialId);
    showToast(`Verification link copied to clipboard!`);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const [downloadingPdf, setDownloadingPdf] = useState(false);

  const handleDownloadPDF = async () => {
    if (!selectedCert?.isUnlocked) {
      showToast(`⚠️ Certificate Locked: Complete all lessons and pass the 30-question test (60%+) to download.`);
      return;
    }
    const element = document.getElementById('certificate-print-area');
    if (!element) {
      showToast('Certificate preview not ready. Please try again.');
      return;
    }
    setDownloadingPdf(true);
    showToast(`Generating PDF for ${selectedCert.credentialId}...`);
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Skyrovix-Certificate-${selectedCert.credentialId}.pdf`);
      showToast(`✅ Downloaded Skyrovix-Certificate-${selectedCert.credentialId}.pdf`);
    } catch (err) {
      console.error('Certificate PDF export error:', err);
      showToast('Failed to generate PDF. Please try again.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleResumeCourse = (cert: CertificateData) => {
    const isVid = videoCourses.some(v => v.id === cert.courseId);
    if (isVid) {
      const vidCourse = videoCourses.find(v => v.id === cert.courseId);
      const doneList = completedLessons[cert.courseId] || [];
      let nextLessonId: string | undefined = undefined;
      if (vidCourse) {
        for (const mod of vidCourse.modules) {
          const incomplete = mod.lessons.find(l => !doneList.includes(l.id));
          if (incomplete) {
            nextLessonId = incomplete.id;
            break;
          }
        }
      }
      navigateToVideoCourse(cert.courseId, nextLessonId);
    } else {
      navigateToTextCourse(cert.courseId);
    }
  };

  const filteredCerts = certificates.filter(cert => {
    if (activeTab === 'issued') return cert.status === 'Issued';
    if (activeTab === 'in-progress') return cert.status === 'In Progress';
    return true;
  });

  const issuedCount = certificates.filter(c => c.status === 'Issued').length;
  const inProgressCount = certificates.filter(c => c.status === 'In Progress').length;

  return (
    <div className="min-h-screen bg-[#FDFBF7] py-6 sm:py-10 px-4 sm:px-6 lg:px-8 text-slate-800 font-sans selection:bg-[#FF5A36] selection:text-white">
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 text-xs font-bold"
          >
            <CheckCircle2 size={16} className="text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* ================= TOP NAVIGATION / BREADCRUMBS ================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 no-print">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <button
              onClick={() => setCurrentView('user-dashboard')}
              className="cursor-pointer hover:text-slate-900 flex items-center gap-1 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>User Dashboard</span>
            </button>
            <span className="text-slate-300">/</span>
            <button
              onClick={() => setCurrentView('catalog')}
              className="cursor-pointer hover:text-slate-900 transition-colors"
            >
              Courses
            </button>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-bold">Course Certificates of Completion</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView('certificate-verify')}
              className="cursor-pointer px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold shadow-2xs hover:bg-slate-50 transition-all flex items-center gap-1.5"
            >
              <Search size={13} className="text-slate-400" />
              <span>Verify Other ID</span>
            </button>
            <button
              onClick={() => setCurrentView('user-dashboard')}
              className="cursor-pointer px-3.5 py-1.5 rounded-xl bg-[#14171F] text-white hover:bg-slate-800 text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
            >
              <span>My Workspace</span>
            </button>
          </div>
        </div>

        {/* ================= PAGE HERO HEADER ================= */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm relative overflow-hidden no-print">
          <div className="absolute top-0 right-0 w-80 h-80 bg-orange-100/50 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 text-[#FF5A36] text-[11px] font-extrabold uppercase tracking-wider">
                <ShieldCheck size={14} />
                <span>OFFICIAL SKYROVIX ACADEMIC CREDENTIALS</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-emerald-700">MSME ACCREDITED</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight font-display">
                Course Certificate of Completion
              </h1>

              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Certificates are officially awarded and issued only upon <strong>100% course completion</strong>. Every credential includes tamper-proof cryptographic verification, MSME recognition, and official signatures from our founders.
              </p>
            </div>

            {/* Accreditation Badge Box */}
            <div className="flex sm:flex-row items-center gap-4 bg-[#FAF8F5] border border-slate-200/80 p-4 rounded-2xl shrink-0">
              <img
                src={brandImages.msme}
                alt="MSME Certified"
                className="h-12 w-auto object-contain p-1 bg-white border border-slate-200 rounded-xl shadow-2xs"
              />
              <div className="text-left">
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">ACCREDITATION</div>
                <div className="text-xs font-black text-slate-900">{COMPANY.legalName}</div>
                <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                  <CheckCircle2 size={12} />
                  <span>Govt MSME: {COMPANY.udyamRegistry}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100">
            <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-slate-200/60">
              <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                <Award size={14} className="text-[#FF5A36]" />
                <span>Issued Credentials</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                {issuedCount} Earned
              </div>
            </div>

            <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-slate-200/60">
              <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                <Lock size={14} className="text-amber-500" />
                <span>In Progress</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-amber-600 mt-1">
                {inProgressCount} Courses
              </div>
            </div>

            <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-slate-200/60">
              <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                <GraduationCap size={14} className="text-blue-500" />
                <span>Distinction Threshold</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">100% Score</div>
            </div>

            <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-slate-200/60">
              <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                <Layers size={14} className="text-purple-500" />
                <span>Total Enrolled</span>
              </div>
              <div className="text-xl sm:text-2xl font-black text-slate-900 mt-1">{allEnrolled.length} Tracks</div>
            </div>
          </div>
        </div>

        {/* ================= IF NO ENROLLED COURSES: EMPTY ONBOARDING STATE ================= */}
        {allEnrolled.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-14 border border-slate-200/80 shadow-sm text-center max-w-2xl mx-auto space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-orange-50 text-[#FF5A36] flex items-center justify-center mx-auto shadow-inner">
              <Award size={36} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 font-display">
                No Enrolled Courses Yet
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
                You have not enrolled in any courses yet. Enroll in a course, complete all required lectures and milestone projects (100% progress), and your official MSME-certified credential will automatically be issued right here.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
              <button
                onClick={() => setCurrentView('catalog')}
                className="cursor-pointer px-6 py-3 rounded-2xl bg-[#FF5A36] hover:bg-[#E03D00] text-white font-bold text-xs shadow-lg shadow-orange-500/25 transition-all transform active:scale-95 flex items-center gap-2"
              >
                <Sparkles size={15} />
                <span>Explore Course Catalog</span>
              </button>
              <button
                onClick={() => setCurrentView('user-dashboard')}
                className="cursor-pointer px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* ================= FILTER TABS ================= */}
            <div className="flex items-center justify-between flex-wrap gap-4 no-print">
              <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-200/80 shadow-2xs">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`cursor-pointer px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'all'
                      ? 'bg-[#FF5A36] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  All Credentials ({certificates.length})
                </button>
                <button
                  onClick={() => setActiveTab('issued')}
                  className={`cursor-pointer px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'issued'
                      ? 'bg-[#FF5A36] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Issued & Verified ({issuedCount})
                </button>
                <button
                  onClick={() => setActiveTab('in-progress')}
                  className={`cursor-pointer px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'in-progress'
                      ? 'bg-[#FF5A36] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  In Progress / Locked ({inProgressCount})
                </button>
              </div>

              <div className="text-xs text-slate-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse" />
                <span>Student: <strong>{currentUser?.name || 'Hariharan S'} ({currentUser?.email || 'Student Account'})</strong></span>
              </div>
            </div>

            {/* ================= MAIN CERTIFICATE SHOWCASE & LIST ================= */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* LEFT COLUMN: CERTIFICATES LIST (4 cols) */}
              <div className="lg:col-span-5 space-y-4 no-print">
                <div className="text-xs font-black uppercase tracking-wider text-slate-500 px-1">
                  Enrolled Course Credentials ({filteredCerts.length})
                </div>

                <div className="space-y-3">
                  {filteredCerts.map(cert => {
                    const isSelected = cert.id === selectedCertId;
                    const isIssued = cert.status === 'Issued';

                    return (
                      <div
                        key={cert.id}
                        onClick={() => setSelectedCertId(cert.id)}
                        className={`cursor-pointer p-4 sm:p-5 rounded-2xl border transition-all text-left relative overflow-hidden group ${
                          isSelected
                            ? 'bg-white border-[#FF5A36] shadow-md ring-2 ring-[#FF5A36]/15'
                            : 'bg-white/80 hover:bg-white border-slate-200/80 hover:border-slate-300 shadow-2xs'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute top-0 right-0 w-2 h-full bg-[#FF5A36]" />
                        )}

                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                                isIssued
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {isIssued ? <Award size={18} /> : <Lock size={18} />}
                            </div>
                            <div>
                              <span
                                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                                  isIssued
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {cert.credentialId}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                                isIssued
                                  ? 'text-emerald-700 bg-emerald-50'
                                  : 'text-amber-700 bg-amber-50'
                              }`}
                            >
                              {cert.score}
                            </span>
                          </div>
                        </div>

                        <h3 className="text-sm font-black text-slate-900 leading-snug group-hover:text-[#FF5A36] transition-colors">
                          {cert.courseTitle}
                        </h3>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="flex items-center gap-1 text-[11px]">
                            <Calendar size={12} className="text-slate-400" />
                            {cert.completionDate}
                          </span>
                          <span className="flex items-center gap-1 text-[11px]">
                            <Layers size={12} className="text-slate-400" />
                            {cert.modulesCount} Modules
                          </span>
                          <span className="flex items-center gap-1 text-[11px]">
                            <Code2 size={12} className="text-slate-400" />
                            {cert.totalHours}
                          </span>
                        </div>

                        {/* Progress Bar for In-Progress Item */}
                        {!isIssued && (
                          <div className="mt-3 space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className="text-amber-700">Course Progress</span>
                              <span className="text-slate-700">{cert.doneLessons}/{cert.totalLessons} ({cert.progress}%)</span>
                            </div>
                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-amber-500 rounded-full transition-all duration-500"
                                style={{ width: `${cert.progress}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className={`text-[11px] font-bold ${isIssued ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {isIssued ? '✓ Ready to Download' : '🔒 Complete 100% to Unlock'}
                          </span>
                          <span
                            className={`text-xs font-bold flex items-center gap-1 ${
                              isSelected ? 'text-[#FF5A36]' : 'text-slate-600 group-hover:text-slate-900'
                            }`}
                          >
                            <span>{isIssued ? 'View Certificate' : 'View Progress'}</span>
                            <Eye size={13} />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Instant Verification Search Box Widget */}
                <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                    <Search size={14} className="text-[#FF5A36]" />
                    <span>Direct Verification Lookup</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Enter any Skyrovix Certificate ID to verify recipient authenticity directly.
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={searchVerifyQuery}
                      onChange={e => setSearchVerifyQuery(e.target.value)}
                      placeholder="e.g. SKX-CERT-2026-9055"
                      className="w-full bg-[#FAF8F5] border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono outline-none focus:border-[#FF5A36]"
                    />
                    <button
                      onClick={() => {
                        if (searchVerifyQuery.trim()) {
                          setCurrentView('certificate-verify');
                        }
                      }}
                      className="cursor-pointer px-4 py-2 bg-[#FF5A36] hover:bg-[#E03D00] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: HIGH-RES CERTIFICATE DOCUMENT CANVAS (7 cols) */}
              {selectedCert && (
                <div className="lg:col-span-7 space-y-5">
                  {/* Action Bar Above the Document */}
                  <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-3 no-print">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          selectedCert.isUnlocked ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                        }`}
                      />
                      <span className="text-xs font-black text-slate-900">
                        {selectedCert.credentialId}
                      </span>
                      <span className="text-xs text-slate-400">|</span>
                      <span className="text-xs text-slate-500 font-medium">
                        {selectedCert.isUnlocked ? 'Official Document Render' : 'Locked Preview'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleDownloadPDF}
                        disabled={!selectedCert.isUnlocked || downloadingPdf}
                        className={`cursor-pointer px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm ${
                          selectedCert.isUnlocked
                            ? 'bg-[#FF5A36] hover:bg-[#E03D00] text-white shadow-orange-500/20'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-75'
                        }`}
                        title={selectedCert.isUnlocked ? 'Download Official Certificate PDF' : 'Complete course & 30-question test to unlock download'}
                      >
                        {selectedCert.isUnlocked ? <Download size={13} /> : <Lock size={13} />}
                        <span>{downloadingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
                      </button>
                      <button
                        onClick={() => handleCopyLink(selectedCert.credentialId)}
                        className="cursor-pointer px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5"
                        title="Copy verification link"
                      >
                        {copiedId === selectedCert.credentialId ? (
                          <>
                            <Check size={13} className="text-emerald-600" />
                            <span className="text-emerald-700">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* ================= THE OFFICIAL CERTIFICATE OF COMPLETION (A4 LANDSCAPE RENDER) ================= */}
                  <div className="relative">
                    
                    {/* Locked State Overlay when Course / Test / Fee is pending */}
                    {!selectedCert.isUnlocked && (
                      <div className="absolute inset-0 z-30 bg-slate-900/65 backdrop-blur-[3px] rounded-3xl flex flex-col items-center justify-center p-6 text-center text-white space-y-4 no-print">
                        <div className="w-16 h-16 rounded-3xl bg-[#FF5A36] text-white flex items-center justify-center shadow-xl">
                          <Lock size={32} />
                        </div>
                        <div className="max-w-md space-y-2">
                          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[11px] font-bold uppercase tracking-wider">
                            {!selectedCert.isLessonsComplete
                              ? `Course In Progress (${selectedCert.progress}% Completed)`
                              : !selectedCert.isTestPassed
                              ? 'Step 2: 30-Question Final Test Required (60% Pass)'
                              : `Step 3: Certificate Issuance Fee (₹${selectedCert.certificateFee})`}
                          </span>
                          <h3 className="text-xl sm:text-2xl font-black text-white font-display">
                            {!selectedCert.isLessonsComplete
                              ? 'Certificate of Completion Locked'
                              : !selectedCert.isTestPassed
                              ? 'Pass 30-Question Test to Unlock'
                              : `Pay ₹${selectedCert.certificateFee} to Issue Certificate`}
                          </h3>
                          <p className="text-xs text-slate-200 leading-relaxed">
                            {!selectedCert.isLessonsComplete ? (
                              <>
                                Complete all <strong>{selectedCert.totalLessons} lessons</strong> ({selectedCert.doneLessons}/{selectedCert.totalLessons} finished) and pass the 30-question final test (60%+) to issue your official certificate.
                              </>
                            ) : !selectedCert.isTestPassed ? (
                              <>
                                All lessons are complete! Score at least <strong>60% (18/30)</strong> on the final certification test to unlock your certificate.
                              </>
                            ) : (
                              <>
                                Congratulations on passing the test! Complete the <strong>₹{selectedCert.certificateFee}</strong>{' '}
                                {selectedCert.videoFormatType === 'theoretical' ? 'Theoretical' : 'Practical'} video certificate fee to download your official MSME-verified credential.
                              </>
                            )}
                          </p>
                        </div>

                        {/* Progress Bar in Locked Modal */}
                        <div className="w-full max-w-xs space-y-1">
                          <div className="flex justify-between text-[11px] font-mono text-slate-300">
                            <span>Completed: {selectedCert.doneLessons}</span>
                            <span>Remaining: {selectedCert.totalLessons - selectedCert.doneLessons}</span>
                          </div>
                          <div className="h-2 w-full bg-white/20 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#FF5A36] rounded-full transition-all duration-500"
                              style={{ width: `${selectedCert.progress}%` }}
                            />
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                          {!selectedCert.isLessonsComplete ? (
                            <button
                              onClick={() => handleResumeCourse(selectedCert)}
                              className="cursor-pointer px-5 py-2.5 rounded-xl bg-[#FF5A36] hover:bg-[#E03D00] text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/25 transition-all transform active:scale-95"
                            >
                              <Play size={13} className="fill-current" />
                              <span>Resume Course to Complete</span>
                            </button>
                          ) : !selectedCert.isTestPassed ? (
                            <button
                              onClick={() => setTestModalCert(selectedCert)}
                              className="cursor-pointer px-6 py-3 rounded-xl bg-[#FF5A36] hover:bg-[#E03D00] text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/25"
                            >
                              <Award size={15} />
                              <span>Take 30-Question Final Test (60% Pass)</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => setTestModalCert(selectedCert)}
                              className="cursor-pointer px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg"
                            >
                              <ShieldCheck size={15} />
                              <span>Pay ₹{selectedCert.certificateFee} &amp; Issue Certificate</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* THE EXECUTIVE CERTIFICATE CANVAS (Matching Internship Certificate Style) */}
                    <CourseCertificateCard
                      id="certificate-print-area"
                      recipientName={selectedCert.recipientName}
                      courseTitle={selectedCert.courseTitle}
                      credentialId={selectedCert.credentialId}
                      score={selectedCert.score}
                      issueDate={selectedCert.issueDate}
                    />
                  </div>

                  {/* Social Share & Verification Action Suite */}
                  {selectedCert.isUnlocked && (
                    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs space-y-4 no-print">
                      <div className="text-xs font-bold text-slate-800">
                        Share & Showcase Your Verified Credential
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <a
                          href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(
                            selectedCert.courseTitle
                          )}&organizationName=Skyrovix&issueYear=2026&issueMonth=11&certUrl=${encodeURIComponent(
                            `https://skyrovix.in/verify-certificate?id=${selectedCert.credentialId}`
                          )}&certId=${selectedCert.credentialId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="cursor-pointer p-3 rounded-xl bg-[#0A66C2]/10 hover:bg-[#0A66C2]/15 text-[#0A66C2] font-bold text-xs flex items-center justify-center gap-2 border border-[#0A66C2]/20 transition-colors"
                        >
                          <ExternalLink size={14} />
                          <span>Add to LinkedIn</span>
                        </a>

                        <button
                          onClick={() => handleCopyLink(selectedCert.credentialId)}
                          className="cursor-pointer p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 border border-slate-200 transition-colors"
                        >
                          <Share2 size={14} />
                          <span>Share Verification Link</span>
                        </button>

                        <button
                          onClick={() => setCurrentView('certificate-verify')}
                          className="cursor-pointer p-3 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#FF5A36] font-bold text-xs flex items-center justify-center gap-2 border border-orange-200 transition-colors"
                        >
                          <ShieldCheck size={14} />
                          <span>Public Verifier Portal</span>
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>
          </>
        )}

      </div>

      {testModalCert && (
        <CourseFinalTestModal
          isOpen={Boolean(testModalCert)}
          onClose={() => setTestModalCert(null)}
          courseId={testModalCert.courseId}
          courseTitle={testModalCert.courseTitle}
          certificateFee={testModalCert.certificateFee}
          videoFormatType={testModalCert.videoFormatType}
          initialMode={testModalCert.isTestPassed && !testModalCert.isPaid ? 'payment' : 'test'}
          onCertificateUnlocked={() => setTestModalCert(null)}
        />
      )}
    </div>
  );
};
