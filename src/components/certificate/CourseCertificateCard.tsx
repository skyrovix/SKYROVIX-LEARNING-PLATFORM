import React from 'react';
import { brandImages } from '../../assets/brandImages';
import { COMPANY } from '../../lib/constants';

export interface CourseCertificateCardProps {
  id?: string;
  recipientName: string;
  courseTitle: string;
  credentialId: string;
  score: string;
  issueDate: string;
  verifyUrl?: string;
}

export const CourseCertificateCard: React.FC<CourseCertificateCardProps> = ({
  id = 'certificate-print-area',
  recipientName,
  courseTitle,
  credentialId,
  score,
  issueDate,
  verifyUrl,
}) => {
  const resolvedVerifyUrl =
    verifyUrl || `https://skyrovix.in/verify-certificate?id=${encodeURIComponent(credentialId)}`;

  return (
    <div
      id={id}
      className="w-full max-w-[860px] mx-auto rounded-2xl overflow-hidden shadow-2xl relative bg-white text-[#181619] border-2 border-[#f95c4b]/25 flex flex-col"
      style={{ aspectRatio: '1.414 / 1', backgroundColor: '#ffffff' }}
    >
      {/* Skyrovix Top Gradient Accent & Bottom Obsidian Bar */}
      <div className="h-1.5 w-full shrink-0 bg-gradient-to-r from-[#f95c4b] via-[#ee9590] to-[#181619]" />
      <div className="absolute bottom-0 inset-x-0 h-1 bg-[#181619]/80 pointer-events-none" />

      {/* Crisp Dual Theme Border Framing */}
      <div className="absolute inset-3 top-4 rounded-xl pointer-events-none border-2 border-[#f95c4b]/25" />
      <div className="absolute inset-5 top-6 rounded-lg pointer-events-none border border-[#181619]/10" />

      {/* Tilted Skyrovix Watermark */}
      {brandImages.logo && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <img
            src={brandImages.logo}
            alt=""
            className="w-[46%] max-w-[360px] object-contain opacity-[0.11] -rotate-12"
          />
        </div>
      )}

      <div className="relative flex-1 flex flex-col justify-between p-5 sm:p-8 select-none">
        {/* Header: Corporate & Govt Recognition Logos */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3">
            {brandImages.icon && (
              <img src={brandImages.icon} alt="Skyrovix" className="h-8 sm:h-11 w-auto object-contain" />
            )}
            {brandImages.vinix && (
              <img src={brandImages.vinix} alt="Vinix" className="h-5 sm:h-7 w-auto object-contain" />
            )}
          </div>

          <div className="flex flex-col items-center text-center px-2">
            {brandImages.logo ? (
              <img src={brandImages.logo} alt="SKYROVIX" className="h-7 sm:h-11 w-auto object-contain" />
            ) : (
              <h1 className="text-lg sm:text-2xl font-black tracking-[0.25em] text-[#181619] uppercase">
                SKYROVIX
              </h1>
            )}
            <p className="text-[7px] sm:text-[9.5px] font-bold tracking-wider text-slate-700 mt-0.5">
              Skill Development &amp; Future Tech Innovations • MSME Certified
            </p>
            <p className="text-[6.5px] sm:text-[8px] text-[#f95c4b] font-semibold tracking-wide mt-0.5">
              Registered under MSME, Ministry of MSME, Govt. of India ({COMPANY.udyamRegistry})
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {brandImages.yrTech && (
              <img src={brandImages.yrTech} alt="YR Tech" className="h-9 sm:h-13 w-auto object-contain" />
            )}
            {brandImages.msmeLogo2 && (
              <img src={brandImages.msmeLogo2} alt="MSME India" className="h-6 sm:h-8.5 w-auto object-contain rounded-xs" />
            )}
          </div>
        </div>

        {/* Body Citation Block */}
        <div className="text-center my-auto py-1">
          <h2 className="text-base sm:text-2xl font-black tracking-[0.2em] uppercase text-[#181619]">
            CERTIFICATE OF COMPLETION
          </h2>
          <p className="text-[8px] sm:text-[10.5px] font-bold tracking-[0.25em] text-[#f95c4b] uppercase mt-0.5">
            COURSE MASTERY &amp; SKILL DEVELOPMENT
          </p>
          <div className="mx-auto w-20 h-0.5 bg-gradient-to-r from-[#f95c4b] to-[#181619] mt-2 mb-2 rounded-full" />

          <p className="text-[9px] sm:text-[11px] italic text-slate-600">
            This certificate is proudly awarded to
          </p>
          <h3 className="text-xl sm:text-3xl font-black tracking-wide uppercase font-display text-[#181619] mt-1">
            {(recipientName || 'Student').toUpperCase()}
          </h3>
          <div className="mx-auto w-36 h-0.5 bg-[#f95c4b] my-2 rounded-full" />

          <p className="text-[8.5px] sm:text-[10.5px] max-w-xl mx-auto leading-relaxed text-slate-700">
            In recognition of outstanding performance and successful completion of the{' '}
            <span className="font-bold text-[#f95c4b]">{courseTitle}</span> course, demonstrating technical proficiency, hands-on mastery, and dedication to continuous learning.
          </p>

          {/* Metadata Pill Box */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full mt-2.5 sm:mt-3 text-[7.5px] sm:text-[9.5px] font-mono border bg-[#faf8f2]/85 border-[#f95c4b]/25 text-[#181619] shadow-xs">
            <span>
              CERT ID: <strong className="text-[#181619] font-bold">{credentialId}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              SCORE: <strong className="text-[#f95c4b] font-bold">{score}</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              STATUS: <strong className="text-emerald-700 font-bold">Verified &amp; Completed</strong>
            </span>
            <span className="text-slate-300">|</span>
            <span>
              ISSUED: <strong className="text-[#181619] font-bold">{issueDate}</strong>
            </span>
          </div>
        </div>

        {/* Signatures & Seal Section: Symmetrical 4-Column Grid */}
        <div className="grid grid-cols-4 items-end pt-2 px-1 sm:px-2 gap-1">
          {/* Col 1: Founder */}
          <div className="text-center">
            {brandImages.sigFounder && (
              <img src={brandImages.sigFounder} alt="Founder Signature" className="h-7 sm:h-11 mx-auto object-contain" />
            )}
            <div className="w-20 sm:w-24 h-px mx-auto my-1 bg-[#f95c4b]/60" />
            <p className="font-bold text-[8.5px] sm:text-[11px] text-[#181619]">{COMPANY.founder.name}</p>
            <p className="text-[7px] sm:text-[8.5px] text-[#f95c4b] font-bold">{COMPANY.founder.title}</p>
          </div>

          {/* Col 2: Official Verified Seal */}
          <div className="text-center">
            {brandImages.seal && (
              <img src={brandImages.seal} alt="Official Verified Seal" className="w-9 h-9 sm:w-13 sm:h-13 mx-auto object-contain" />
            )}
            <p className="text-[7px] sm:text-[9px] font-bold text-slate-600 mt-1">Official Verified Seal</p>
            <p className="text-[6.5px] sm:text-[8px] text-[#f95c4b] font-semibold">SKYROVIX • MSME</p>
          </div>

          {/* Col 3: QR Code Verification */}
          <div className="text-center">
            <div className="p-0.5 sm:p-1 inline-block rounded bg-white border border-slate-200">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(resolvedVerifyUrl)}`}
                alt="QR Verification"
                className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
              />
            </div>
            <p className="text-[7px] sm:text-[9px] font-bold text-slate-600 mt-1">Digitally Verified Certificate</p>
            <p className="text-[6.5px] sm:text-[8px] text-slate-500 font-mono">Scan to verify online</p>
          </div>

          {/* Col 4: Co-Founder */}
          <div className="text-center">
            {brandImages.sigCofounder && (
              <img src={brandImages.sigCofounder} alt="Co-Founder Signature" className="h-7 sm:h-11 mx-auto object-contain" />
            )}
            <div className="w-20 sm:w-24 h-px mx-auto my-1 bg-[#f95c4b]/60" />
            <p className="font-bold text-[8.5px] sm:text-[11px] text-[#181619]">{COMPANY.cofounder.name}</p>
            <p className="text-[7px] sm:text-[8.5px] text-[#f95c4b] font-bold">{COMPANY.cofounder.title}</p>
          </div>
        </div>

        {/* Bottom Security Footer */}
        <div className="flex items-center justify-between text-[6.5px] sm:text-[8px] text-slate-500 pt-2 border-t border-slate-200 mt-2 gap-2">
          <span>
            A digitally verifiable credential issued by {COMPANY.legalName} (Udyam Registered – Ministry of MSME, Government of India).
          </span>
          <span className="shrink-0">
            Official verification portal:{' '}
            <a href="https://skyrovix.in/verify-certificate" target="_blank" rel="noreferrer" className="text-[#f95c4b] font-bold underline">
              https://skyrovix.in/verify-certificate
            </a>
          </span>
        </div>
      </div>
    </div>
  );
};
