import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Reveal } from '../common/Motion';

const collegeLogoModules = import.meta.glob<string>(
  '../../images/college-logo-verified/*.png',
  { eager: true, import: 'default' }
);

const COLLEGE_DISPLAY_NAMES: Record<string, string> = {
  'aditya-univ': 'Aditya University',
  'aktu': 'AKTU Lucknow',
  'alliance-univ': 'Alliance University',
  'amrita': 'Amrita Vishwa Vidyapeetham',
  'andhra-univ': 'Andhra University',
  'anna-university': 'Anna University',
  'bamu': 'Dr. BAMU Aurangabad',
  'banasthali': 'Banasthali Vidyapith',
  'bharathiar': 'Bharathiar University',
  'bits-pilani': 'BITS Pilani',
  'cbit': 'CBIT Hyderabad',
  'cmrit': 'CMR Inst. of Technology',
  'csjmu': 'CSJMU Kanpur',
  'dayananda-sagar': 'Dayananda Sagar University',
  'dbatu': 'Dr. BATU Lonere',
  'dy-patil-univ': 'D.Y. Patil Vidyapeeth',
  'erode-sengunthar': 'Erode Sengunthar EC',
  'ggsipu': 'GGSIPU Delhi',
  'gndec': 'GNDEC Ludhiana',
  'graphic-era': 'Graphic Era University',
  'griet': 'GRIET Hyderabad',
  'gtu': 'Gujarat Technological Univ',
  'gujarat-univ': 'Gujarat University',
  'hbtu': 'HBTU Kanpur',
  'hindustan-hits': 'Hindustan Inst. of Tech',
  'ignou': 'IGNOU',
  'iit-jodhpur': 'IIT Jodhpur',
  'iit-patna': 'IIT Patna',
  'jain-univ': 'JAIN University',
  'jntuh': 'JNTU Hyderabad',
  'jnvu': 'Jai Narain Vyas Univ',
  'jss-ate': 'JSS Academy of Tech',
  'kakatiya-kits': 'KITS Warangal',
  'kakatiya-univ': 'Kakatiya University',
  'kalasalingam': 'Kalasalingam Academy',
  'kannur-univ': 'Kannur University',
  'kl-university': 'KL University',
  'lpu': 'Lovely Professional Univ',
  'lucknow-univ': 'University of Lucknow',
  'mahendra': 'Mahendra Engineering College',
  'malla-reddy': 'Malla Reddy University',
  'manipal-jaipur': 'Manipal Univ. Jaipur',
  'msit-delhi': 'MSIT New Delhi',
  'mumbai-univ': 'University of Mumbai',
  'niet-noida': 'NIET Greater Noida',
  'niit-univ': 'NIIT University',
  'nit-kurukshetra': 'NIT Kurukshetra',
  'nit-surathkal': 'NITK Surathkal',
  'oriental-univ': 'Oriental University',
  'periyar-univ': 'Periyar University',
  'presidency-univ': 'Presidency University',
  'raisoni': 'G.H. Raisoni College',
  'reva-univ': 'REVA University',
  'rgpv': 'RGPV Bhopal',
  'rmlau': 'Dr. RMLAU Ayodhya',
  'sairam-ce': 'Sri Sairam Engineering',
  'sandip-univ': 'Sandip University',
  'saurashtra': 'Saurashtra University',
  'shivaji-univ': 'Shivaji University',
  'sppu-pune': 'Savitribai Phule Pune Univ',
  'sreenidhi': 'Sreenidhi Inst. (SNIST)',
  'srm-ist': 'SRM IST',
  'subharti': 'Subharti University',
  'svce-chennai': 'Sri Venkateswara CE',
  'takshashila': 'Takshashila University',
  'veltech': 'Vel Tech University',
  'vignan': "Vignan's Foundation",
  'vistas-vels': 'Vels University (VISTAS)',
  'vit-bhopal': 'VIT Bhopal',
  'vit-vellore': 'VIT Vellore',
  'vtu': 'VTU Belagavi',
};

const STUDENT_CAMPUS_LOGOS = Object.entries(collegeLogoModules)
  .map(([filePath, src], idx) => {
    const slug = filePath.split('/').pop()?.replace(/\.[^.]+$/, '') || `college-${idx}`;
    const name = COLLEGE_DISPLAY_NAMES[slug] || slug.replace(/-/g, ' ');
    return { id: slug, src, name };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const SPLIT_IDX = Math.ceil(STUDENT_CAMPUS_LOGOS.length / 2);
const ROW_1 = STUDENT_CAMPUS_LOGOS.slice(0, SPLIT_IDX);
const ROW_2 = STUDENT_CAMPUS_LOGOS.slice(SPLIT_IDX);

const CORNER_TINTS = [
  'bg-sky-50/90',
  'bg-rose-50/90',
  'bg-violet-50/90',
  'bg-emerald-50/90',
  'bg-orange-50/90',
  'bg-indigo-50/90',
];

export const StudentCampusesSection: React.FC = () => {
  if (STUDENT_CAMPUS_LOGOS.length === 0) return null;

  return (
    <section className="py-14 sm:py-18 border-y border-slate-200/70 bg-[#FAF8F5] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] overflow-hidden relative z-10">
      <Reveal className="mx-auto max-w-6xl px-4 text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FB4400]/25 bg-[#FB4400]/10 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#FB4400] mb-3">
          <GraduationCap size={14} className="text-[#FB4400]" />
          <span>STUDENT COMMUNITY • 70+ CAMPUSES ACROSS INDIA</span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Students From <span className="text-[#FB4400]">Campuses Across India</span>
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto font-medium">
          Learners from engineering, arts, and science institutions across India independently enroll in Skyrovix courses to build real-world coding skills.
        </p>
      </Reveal>

      <div className="space-y-4">
        {/* Row 1: Right-to-Left */}
        <div className="college-marquee-container py-2">
          <div
            className="college-marquee-track items-center gap-4 sm:gap-5 px-3"
            style={{ animationDuration: '62s' }}
          >
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                aria-hidden={dupIdx === 1}
                className="flex items-center gap-4 sm:gap-5 shrink-0"
              >
                {ROW_1.map((item, idx) => {
                  const tint = CORNER_TINTS[idx % CORNER_TINTS.length];
                  return (
                    <div
                      key={`r1-${dupIdx}-${item.id}`}
                      title={item.name}
                      className="group relative overflow-hidden h-24 sm:h-28 w-[178px] sm:w-[206px] px-4 py-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-[#FB4400]/35 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center gap-2 shrink-0 text-center"
                    >
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-7 -right-7 w-20 h-20 rounded-full ${tint} transition-transform duration-500 group-hover:scale-110`}
                      />
                      <img
                        src={item.src}
                        alt={dupIdx === 0 ? `${item.name} emblem` : ''}
                        loading="lazy"
                        decoding="async"
                        className="relative z-10 h-10 sm:h-12 w-auto max-w-[140px] object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="relative z-10 text-[10.5px] sm:text-[11px] font-bold text-slate-900 group-hover:text-[#FB4400] transition-colors leading-tight line-clamp-1 w-full">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Left-to-Right */}
        <div className="college-marquee-container py-2">
          <div
            className="college-marquee-track-reverse items-center gap-4 sm:gap-5 px-3"
            style={{ animationDuration: '62s' }}
          >
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                aria-hidden={dupIdx === 1}
                className="flex items-center gap-4 sm:gap-5 shrink-0"
              >
                {ROW_2.map((item, idx) => {
                  const tint = CORNER_TINTS[(idx + 3) % CORNER_TINTS.length];
                  return (
                    <div
                      key={`r2-${dupIdx}-${item.id}`}
                      title={item.name}
                      className="group relative overflow-hidden h-24 sm:h-28 w-[178px] sm:w-[206px] px-4 py-3 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:border-[#FB4400]/35 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center gap-2 shrink-0 text-center"
                    >
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-7 -right-7 w-20 h-20 rounded-full ${tint} transition-transform duration-500 group-hover:scale-110`}
                      />
                      <img
                        src={item.src}
                        alt={dupIdx === 0 ? `${item.name} emblem` : ''}
                        loading="lazy"
                        decoding="async"
                        className="relative z-10 h-10 sm:h-12 w-auto max-w-[140px] object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="relative z-10 text-[10.5px] sm:text-[11px] font-bold text-slate-900 group-hover:text-[#FB4400] transition-colors leading-tight line-clamp-1 w-full">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 mt-6 text-center">
        <p className="text-[10.5px] sm:text-[11px] text-slate-500 leading-relaxed">
          *Logos shown above reflect colleges attended by enrolled learners and alumni on the platform. Skyrovix operates independently and does not claim official institutional partnership or endorsement.
        </p>
      </div>
    </section>
  );
};
