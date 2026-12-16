import React, { useState, useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  X,
  RotateCcw,
  CreditCard,
  Smartphone,
  Building2,
  Loader2,
  ClipboardCheck,
} from 'lucide-react';
import { getCourseFinalTestQuestions } from '../../data/courseTestQuestions';
import { usePlatform } from '../../context/PlatformContext';

interface CourseFinalTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  courseId: string;
  courseTitle: string;
  certificateFee: number; // 0 for text courses, 49/99 for theoretical video, 199/299 for practical video
  videoFormatType?: 'practical' | 'theoretical';
  initialMode?: 'test' | 'payment';
  onCertificateUnlocked?: () => void;
}

export const CourseFinalTestModal: React.FC<CourseFinalTestModalProps> = ({
  isOpen,
  onClose,
  courseId,
  courseTitle,
  certificateFee,
  videoFormatType,
  initialMode = 'test',
  onCertificateUnlocked,
}) => {
  const {
    passedCourseTests,
    paidCourseCertificates,
    recordCourseTestResult,
    unlockPaidCourseCertificate,
    setCurrentView,
    showGlobalToast,
  } = usePlatform();

  const questions = useMemo(
    () => getCourseFinalTestQuestions(courseId, courseTitle),
    [courseId, courseTitle]
  );

  const existingPass = passedCourseTests[courseId];
  const alreadyPaid = Boolean(paidCourseCertificates[courseId]) || certificateFee === 0;

  const [step, setStep] = useState<'test' | 'result' | 'payment' | 'done'>(
    initialMode === 'payment' && existingPass ? 'payment' : existingPass && !alreadyPaid ? 'payment' : 'test'
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [lastScore, setLastScore] = useState<{ score: number; total: number; pct: number; passed: boolean } | null>(
    existingPass
      ? { score: existingPass.score, total: existingPass.total, pct: existingPass.percentage, passed: true }
      : null
  );

  const [payMethod, setPayMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('');
  const [processingPay, setProcessingPay] = useState(false);

  if (!isOpen) return null;

  const currentQ = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;

  const handleSelectOption = (optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));
  };

  const handleSubmitTest = () => {
    let correct = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) correct += 1;
    });
    const total = questions.length;
    const pct = Math.round((correct / total) * 100);
    const passed = recordCourseTestResult(courseId, correct, total);
    setLastScore({ score: correct, total, pct, passed });
    setStep('result');
    if (passed) {
      showGlobalToast(`Test Passed (${pct}%)! Complete certificate issuance next.`);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setLastScore(null);
    setStep('test');
  };

  const handlePayCertificateFee = () => {
    setProcessingPay(true);
    setTimeout(() => {
      const ref = `CF_CERT_${Math.floor(10000000 + Math.random() * 90000000)}`;
      unlockPaidCourseCertificate(courseId, certificateFee, ref);
      setProcessingPay(false);
      setStep('done');
      showGlobalToast(`₹${certificateFee} payment verified! Certificate issued for ${courseTitle}.`);
      if (onCertificateUnlocked) onCertificateUnlocked();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#181619] to-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FB4400] text-white flex items-center justify-center shrink-0">
              <ClipboardCheck size={20} />
            </div>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-orange-300">
                {videoFormatType === 'theoretical'
                  ? 'Theoretical Course • Final Certification Test'
                  : videoFormatType === 'practical'
                  ? 'Practical Course • Final Certification Test'
                  : 'Course Final Certification Test'}
              </div>
              <h3 className="text-sm sm:text-base font-extrabold truncate">{courseTitle}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {step === 'test' && currentQ && (
            <>
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                  <span>
                    Question {currentIndex + 1} of {questions.length}
                  </span>
                  <span className="text-[#FB4400]">
                    Pass Mark: 60% ({Math.ceil(questions.length * 0.6)}/{questions.length}) • Answered: {answeredCount}/{questions.length}
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#FB4400] to-amber-500 rounded-full transition-all duration-300"
                    style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Question Card */}
              <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-slate-200/80 space-y-4">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                  {currentIndex + 1}. {currentQ.question}
                </h4>

                <div className="space-y-2.5">
                  {currentQ.options.map((opt, idx) => {
                    const isSelected = answers[currentQ.id] === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm font-medium transition-all flex items-center gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-orange-50 border-[#FB4400] text-slate-900 font-bold shadow-2xs'
                            : 'bg-white border-slate-200 hover:border-orange-300 text-slate-700'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border ${
                            isSelected
                              ? 'bg-[#FB4400] text-white border-[#FB4400]'
                              : 'bg-slate-50 text-slate-500 border-slate-200'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Previous</span>
                </button>

                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Next Question</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={answeredCount < questions.length}
                    onClick={handleSubmitTest}
                    className="px-5 py-2.5 rounded-xl bg-[#FB4400] hover:bg-[#E03D00] disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-orange-500/20 cursor-pointer"
                  >
                    <span>Submit {questions.length}-Question Test</span>
                    <CheckCircle2 size={14} />
                  </button>
                )}
              </div>
            </>
          )}

          {step === 'result' && lastScore && (
            <div className="text-center space-y-5 py-3">
              <div
                className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
                  lastScore.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                }`}
              >
                {lastScore.passed ? <CheckCircle2 size={34} /> : <XCircle size={34} />}
              </div>

              <div className="space-y-1.5">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                    lastScore.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {lastScore.passed ? 'Assessment Passed (≥ 60%)' : 'Score Below 60% Pass Mark'}
                </span>
                <h3 className="text-2xl font-black text-slate-900">
                  Your Score: {lastScore.score}/{lastScore.total} ({lastScore.pct}%)
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  {lastScore.passed
                    ? certificateFee > 0
                      ? `Congratulations! You passed the certification exam. Complete the ₹${certificateFee} certificate issuance fee to unlock your official MSME-verified certificate.`
                      : 'Congratulations! Your free official certificate is now unlocked and ready to download.'
                    : `You need at least 60% (${Math.ceil(questions.length * 0.6)}/${questions.length}) to pass and unlock your certificate. Review the course concepts and try again!`}
                </p>
              </div>

              {lastScore.passed ? (
                certificateFee > 0 && !alreadyPaid ? (
                  <button
                    type="button"
                    onClick={() => setStep('payment')}
                    className="px-6 py-3 rounded-2xl bg-[#FB4400] hover:bg-[#E03D00] text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-orange-500/25 inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Award size={16} />
                    <span>Proceed to Pay ₹{certificateFee} for Certificate</span>
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      setCurrentView('certificates');
                    }}
                    className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-lg inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Award size={16} />
                    <span>View &amp; Download Certificate</span>
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={handleRetake}
                  className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw size={15} />
                  <span>Retake {questions.length}-Question Test</span>
                </button>
              )}
            </div>
          )}

          {step === 'payment' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-orange-200/80 flex items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#FB4400]">
                    {videoFormatType === 'theoretical'
                      ? 'Theoretical Video Course Certificate'
                      : 'Practical Video Course Certificate'}
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 mt-0.5">{courseTitle}</div>
                  <div className="text-[11px] text-emerald-700 font-semibold mt-0.5 flex items-center gap-1">
                    <CheckCircle2 size={12} />
                    <span>Test Passed ({lastScore?.pct || existingPass?.percentage || 100}%) • MSME QR Verified</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] text-slate-500 font-semibold uppercase">Certificate Fee</div>
                  <div className="text-2xl font-black text-[#FB4400]">₹{certificateFee}</div>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-700">Select Payment Method</div>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: 'upi', label: 'UPI / GPay', icon: Smartphone },
                    { id: 'card', label: 'Card', icon: CreditCard },
                    { id: 'netbanking', label: 'NetBanking', icon: Building2 },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPayMethod(m.id as any)}
                      className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 cursor-pointer transition-all ${
                        payMethod === m.id
                          ? 'bg-orange-50 border-[#FB4400] text-[#FB4400]'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <m.icon size={16} />
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {payMethod === 'upi' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">UPI ID (Optional for instant checkout)</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis / @ybl"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#FB4400]"
                  />
                </div>
              )}

              <button
                type="button"
                disabled={processingPay}
                onClick={handlePayCertificateFee}
                className="w-full py-3.5 rounded-2xl bg-[#FB4400] hover:bg-[#E03D00] text-white text-sm font-extrabold shadow-lg shadow-orange-500/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                {processingPay ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Verifying ₹{certificateFee} Payment...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={16} />
                    <span>Pay ₹{certificateFee} &amp; Issue Official Certificate</span>
                  </>
                )}
              </button>
            </div>
          )}

          {step === 'done' && (
            <div className="text-center space-y-5 py-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <Award size={34} />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-slate-900">Certificate Issued!</h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Your official MSME-accredited certificate for <strong>{courseTitle}</strong> is now unlocked.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setCurrentView('certificates');
                }}
                className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer"
              >
                <Award size={16} />
                <span>Open &amp; Download Certificate</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
