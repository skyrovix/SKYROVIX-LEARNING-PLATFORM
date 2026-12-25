import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Reveal } from '../common/Motion';

const STUDENT_CAMPUS_NAMES = [
  'Aditya University',
  'AKTU Lucknow',
  'Alliance University',
  'Amrita Vishwa Vidyapeetham',
  'Andhra University',
  'Anna University',
  'Banasthali Vidyapith',
  'Bharathiar University',
  'BITS Pilani',
  'CBIT Hyderabad',
  'CMR Inst. of Technology',
  'CSJMU Kanpur',
  'D.Y. Patil Vidyapeeth',
  'Dayananda Sagar University',
  'Dr. BAMU Aurangabad',
  'Dr. BATU Lonere',
  'Dr. RMLAU Ayodhya',
  'Erode Sengunthar EC',
  'G.H. Raisoni College',
  'GGSIPU Delhi',
  'GNDEC Ludhiana',
  'Graphic Era University',
  'GRIET Hyderabad',
  'Gujarat Technological Univ',
  'Gujarat University',
  'HBTU Kanpur',
  'Hindustan Inst. of Tech',
  'IGNOU',
  'IIT Jodhpur',
  'IIT Patna',
  'JAIN University',
  'Jai Narain Vyas Univ',
  'JNTU Hyderabad',
  'JSS Academy of Tech',
  'Kakatiya University',
  'Kalasalingam Academy',
  'Kannur University',
  'KITS Warangal',
  'KL University',
  'Lovely Professional Univ',
  'Mahendra Engineering College',
  'Malla Reddy University',
  'Manipal Univ. Jaipur',
  'MSIT New Delhi',
  'NIET Greater Noida',
  'NIIT University',
  'NIT Kurukshetra',
  'NITK Surathkal',
  'Oriental University',
  'Periyar University',
  'Presidency University',
  'REVA University',
  'RGPV Bhopal',
  'Sandip University',
  'Saurashtra University',
  'Savitribai Phule Pune Univ',
  'Shivaji University',
  'Sreenidhi Inst. (SNIST)',
  'Sri Sairam Engineering',
  'Sri Venkateswara CE',
  'SRM IST',
  'Subharti University',
  'Takshashila University',
  'University of Lucknow',
  'University of Mumbai',
  'Vel Tech University',
  'Vels University (VISTAS)',
  "Vignan's Foundation",
  'VIT Bhopal',
  'VIT Vellore',
  'VTU Belagavi',
];

export const StudentCampusesSection: React.FC = () => {
  return (
    <section className="py-14 sm:py-18 border-y border-slate-200/70 bg-[#FAF8F5] bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] overflow-hidden relative z-10">
      <Reveal className="mx-auto max-w-6xl px-4 text-center mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FB4400]/25 bg-[#FB4400]/10 px-3.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#FB4400] mb-3">
          <GraduationCap size={14} className="text-[#FB4400]" />
          <span>STUDENT COMMUNITY • INDIA</span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Students From <span className="text-[#FB4400]">Campuses Across India</span>
        </h2>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto font-medium">
          Learners from engineering, arts, and science institutions across India independently enroll in Skyrovix courses to build real-world coding skills.
        </p>
      </Reveal>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {STUDENT_CAMPUS_NAMES.map((name) => (
            <span
              key={name}
              className="px-3 py-1.5 rounded-full bg-white border border-slate-200/80 text-[11px] sm:text-xs font-semibold text-slate-700 shadow-2xs"
            >
              {name}
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 mt-6 text-center">
        <p className="text-[10.5px] sm:text-[11px] text-slate-500 leading-relaxed">
          Note: Institutions listed above reflect colleges attended by learners who independently enrolled on Skyrovix. Skyrovix is not affiliated with, endorsed by, or partnered with these institutions.
        </p>
      </div>
    </section>
  );
};
