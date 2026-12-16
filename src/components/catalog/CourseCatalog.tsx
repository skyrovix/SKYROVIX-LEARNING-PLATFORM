import React, { useState, useMemo } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { getCourseThumbnail, flagshipBanners, getCourseBanner } from '../../assets/brandImages';
import { ModernCourseCard } from '../common/ModernCourseCard';
import { Reveal, Stagger } from '../common/Motion';
import {
  Video,
  FileText,
  Clock,
  BookOpen,
  Star,
  Users,
  CheckCircle2,
  Play,
  ArrowRight,
  Filter,
  Sparkles,
  Layers,
  Code2,
  Terminal,
  Compass
} from 'lucide-react';
import { motion } from 'framer-motion';

export interface CourseCatalogProps {
  initialFormatFilter?: 'all' | 'video' | 'text';
}

export const CourseCatalog: React.FC<CourseCatalogProps> = ({ initialFormatFilter = 'all' }) => {
  const {
    videoCourses,
    textCourses,
    enrolledCourses,
    isAuthenticated,
    enrollInCourse,
    getCourseProgress,
    navigateToVideoCourse,
    navigateToTextCourse,
    navigateToCourseDetails,
    openEnrollModal
  } = usePlatform();

  const [formatFilter, setFormatFilter] = useState<'all' | 'video' | 'text'>(initialFormatFilter);

  React.useEffect(() => {
    if (initialFormatFilter) {
      setFormatFilter(initialFormatFilter);
    }
  }, [initialFormatFilter]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [videoTypeFilter, setVideoTypeFilter] = useState<'all' | 'practical' | 'theoretical'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const practicalVideoCount = useMemo(
    () => videoCourses.filter(c => (c.videoFormatType || 'practical') === 'practical').length,
    [videoCourses]
  );
  const theoreticalVideoCount = useMemo(
    () => videoCourses.filter(c => c.videoFormatType === 'theoretical').length,
    [videoCourses]
  );

  // Extract all categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    videoCourses.forEach(c => set.add(c.category));
    textCourses.forEach(c => set.add(c.category));
    return ['all', ...Array.from(set)];
  }, [videoCourses, textCourses]);

  // Filtered Video Courses
  const filteredVideo = useMemo(() => {
    if (formatFilter === 'text') return [];
    return videoCourses.filter(c => {
      const courseVType = c.videoFormatType || 'practical';
      const matchVideoType = videoTypeFilter === 'all' || courseVType === videoTypeFilter;
      const matchCat = categoryFilter === 'all' || c.category === categoryFilter;
      const matchSearch =
        !searchQuery.trim() ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchVideoType && matchCat && matchSearch;
    });
  }, [videoCourses, formatFilter, videoTypeFilter, categoryFilter, searchQuery]);

  // Filtered Text Courses
  const filteredText = useMemo(() => {
    if (formatFilter === 'video') return [];
    return textCourses.filter(c => {
      const matchCat = categoryFilter === 'all' || c.category.includes(categoryFilter);
      const matchSearch =
        !searchQuery.trim() ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.slug.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [textCourses, formatFilter, categoryFilter, searchQuery]);

  const totalCoursesCount = videoCourses.length + textCourses.length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 text-slate-800">
      {/* Hero Header */}
      <section className="relative overflow-hidden py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 bg-gradient-to-b from-orange-50/70 via-slate-50 to-[#F8FAFC]">
        {/* Soft Ambient Glows in Flame Orange */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-200/40 rounded-full blur-3xl pointer-events-none animate-pulse-subtle"></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-amber-200/35 rounded-full blur-3xl pointer-events-none animate-float"></div>

        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 border border-orange-200 text-[#FB4400] text-xs font-bold uppercase tracking-wider mb-5 shadow-2xs">
            <Sparkles size={14} />
            <span>Skyrovix Next-Gen Engineering Academy</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 max-w-4xl mx-auto leading-tight font-display">
            Master Full Stack & Modern Web with{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FB4400] via-[#FF7A00] to-amber-500">
              Interactive Video & Deep Text
            </span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            From zero to senior engineer. Explore 10 masterclass video curricula and 12 text-based documentation tracks containing over 435 curated lessons with live code execution.
          </p>

          {/* Quick Metrics Bar */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="text-2xl font-bold text-slate-900 font-display">{videoCourses.length}</div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">Video Masterclasses</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="text-2xl font-bold text-slate-900 font-display">435+</div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">Text Lessons</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="text-2xl font-bold text-slate-900 font-display">{textCourses.length}</div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">Text Tracks</div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
              <div className="text-2xl font-bold text-[#FB4400] font-display">100%</div>
              <div className="text-xs text-slate-500 mt-0.5 font-medium">Free & Verified</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {/* Filters and Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
          {/* Format Tabs (All, Video, Text) */}
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200 w-fit">
            <button
              onClick={() => setFormatFilter('all')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                formatFilter === 'all'
                  ? 'bg-white text-[#FB4400] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass size={14} />
              <span>All Courses ({totalCoursesCount})</span>
            </button>
            <button
              onClick={() => setFormatFilter('video')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                formatFilter === 'video'
                  ? 'bg-white text-[#FB4400] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Video size={14} className="text-[#FB4400]" />
              <span>Video Courses ({videoCourses.length})</span>
            </button>
            <button
              onClick={() => setFormatFilter('text')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                formatFilter === 'text'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText size={14} className="text-emerald-500" />
              <span>Text Tracks ({textCourses.length})</span>
            </button>
          </div>

          {/* Search and Category Filter */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search courses..."
                className="bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-xs rounded-xl px-3.5 py-2 pl-9 outline-none focus:border-[#FB4400] w-52 sm:w-64 shadow-2xs font-sans"
              />
              <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            </div>

            {/* Category Dropdown */}
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 text-xs rounded-xl px-3.5 py-2 outline-none focus:border-[#FB4400] shadow-2xs font-medium"
            >
              <option value="all">All Domains</option>
              <option value="Full Stack">Full Stack</option>
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Database">Database</option>
              <option value="Data Science">Data Science</option>
            </select>
          </div>
        </div>

        {/* Empty Video Courses State */}
        {formatFilter === 'video' && filteredVideo.length === 0 && (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-2xs">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#FB4400]">
              <Video size={22} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No Video Courses Published Yet</h3>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              Video masterclasses created by the Skyrovix Admin team will appear here automatically. Meanwhile, explore our 100% free interactive text tracks!
            </p>
            <button
              type="button"
              onClick={() => setFormatFilter('text')}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FB4400] px-4 py-2 text-xs font-bold text-white hover:bg-[#E03D00] transition-colors cursor-pointer"
            >
              <FileText size={14} />
              <span>Browse Free Text Tracks</span>
            </button>
          </div>
        )}

        {/* Section 1: Video Courses (Practical & Theoretical Tracks) */}
        {(formatFilter === 'all' || formatFilter === 'video') && videoCourses.length > 0 && (
          <div className="mt-10 space-y-6">
            <Reveal className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-orange-50 text-[#FB4400] border border-orange-200">
                    <Video size={16} />
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight font-display">
                    Masterclass Video Curricula
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1 font-medium">
                  Choose between <strong>Practical Video Courses</strong> (hands-on project builds) and <strong>Theoretical Video Courses</strong> (deep concepts &amp; architecture)
                </p>
              </div>

              {/* Practical vs Theoretical Sub-Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-2xl border border-slate-200/90 shadow-2xs w-fit">
                <button
                  type="button"
                  onClick={() => setVideoTypeFilter('all')}
                  className={`cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    videoTypeFilter === 'all'
                      ? 'bg-[#FB4400] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  All Video ({videoCourses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setVideoTypeFilter('practical')}
                  className={`cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    videoTypeFilter === 'practical'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-emerald-700 hover:bg-emerald-50/70'
                  }`}
                >
                  <Terminal size={13} />
                  <span>Practical ({practicalVideoCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVideoTypeFilter('theoretical')}
                  className={`cursor-pointer px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    videoTypeFilter === 'theoretical'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-indigo-700 hover:bg-indigo-50/70'
                  }`}
                >
                  <BookOpen size={13} />
                  <span>Theoretical ({theoreticalVideoCount})</span>
                </button>
              </div>
            </Reveal>

            {/* Two Video Mode Highlight Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setVideoTypeFilter(videoTypeFilter === 'practical' ? 'all' : 'practical')}
                className={`group relative overflow-hidden text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-4 ${
                  videoTypeFilter === 'practical'
                    ? 'bg-white border-emerald-500 shadow-lg ring-2 ring-emerald-500/15'
                    : 'bg-white border-slate-200/80 hover:border-emerald-300 hover:shadow-md'
                }`}
              >
                <div className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full bg-emerald-50/90 transition-transform duration-500 group-hover:scale-110" />
                <div className="relative z-10 w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-md flex items-center justify-center shrink-0">
                  <Terminal size={20} />
                </div>
                <div className="relative z-10 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors">
                      Practical Video Courses
                    </h3>
                    <span className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                      {practicalVideoCount} Tracks
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Hands-on live coding, real project builds, debugging sessions, and production deployment walkthroughs.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setVideoTypeFilter(videoTypeFilter === 'theoretical' ? 'all' : 'theoretical')}
                className={`group relative overflow-hidden text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex items-start gap-4 ${
                  videoTypeFilter === 'theoretical'
                    ? 'bg-white border-indigo-500 shadow-lg ring-2 ring-indigo-500/15'
                    : 'bg-white border-slate-200/80 hover:border-indigo-300 hover:shadow-md'
                }`}
              >
                <div className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full bg-indigo-50/90 transition-transform duration-500 group-hover:scale-110" />
                <div className="relative z-10 w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md flex items-center justify-center shrink-0">
                  <BookOpen size={20} />
                </div>
                <div className="relative z-10 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors">
                      Theoretical Video Courses
                    </h3>
                    <span className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/70">
                      {theoreticalVideoCount} Tracks
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Core computer science concepts, system architecture diagrams, internals, and interview fundamentals.
                  </p>
                </div>
              </button>
            </div>

            {filteredVideo.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <p className="text-sm font-bold text-slate-800">
                  No {videoTypeFilter === 'all' ? '' : videoTypeFilter} video courses match your current filter yet.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVideoTypeFilter('all');
                    setCategoryFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-3 px-4 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Reset Video Filters
                </button>
              </div>
            ) : (
            <Stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.06}>
              {filteredVideo.map(course => {
                const isEnrolled = enrolledCourses.includes(course.id);
                const progress = isEnrolled ? getCourseProgress(course.id, course.totalLectures) : 0;
                const banner = course.thumbnail || getCourseBanner(course.id);
                const isFullStack = course.id === 'vid-fullstack-dev';
                const isCourseFree = Boolean(course.isFree);
                const coursePrice = isCourseFree ? 'Free' : (course.price || (isFullStack ? '₹299' : '₹99'));
                const courseOrigPrice = isCourseFree ? '' : (course.originalPrice || (isFullStack ? '₹2,999' : '₹999'));
                const courseBadge = course.badge || (isCourseFree ? 'FREE PASS' : isFullStack ? `FLAGSHIP • ${coursePrice}` : `VIDEO PASS • ${coursePrice}`);

                return (
                  <ModernCourseCard
                    key={course.id}
                    id={course.id}
                    title={course.title}
                    description={course.subtitle || course.description}
                    banner={banner}
                    category={course.category}
                    videoFormatType={course.videoFormatType || 'practical'}
                    lessonsCount={`${course.totalLectures} Lessons`}
                    duration={course.totalDuration}
                    level={course.level}
                    badge={courseBadge}
                    price={coursePrice}
                    originalPrice={courseOrigPrice}
                    isFree={isCourseFree}
                    isEnrolled={isEnrolled}
                    progress={progress}
                    actionText={isEnrolled ? 'Continue' : isCourseFree ? 'Enroll Free' : `Enroll ${coursePrice}`}
                    onAction={() => {
                      if (isEnrolled) {
                        navigateToVideoCourse(course.id);
                      } else {
                        openEnrollModal(course);
                      }
                    }}
                    onClickCard={() => navigateToCourseDetails(course.id)}
                  />
                );
              })}
            </Stagger>
            )}
          </div>
        )}

        {/* Section 2: Text-Based Documentation Tracks (Real Images from src/images/courses) */}
        {filteredText.length > 0 && (
          <div className="mt-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-orange-50 text-[#FB4400] border border-orange-200">
                    <FileText size={16} />
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight font-display">
                    Text-Based Documentation & Coding Tracks
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1 font-medium">
                  12 complete curriculums (435 chapters) built directly from documentation with live sandbox execution
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 font-semibold">
                {filteredText.length} {filteredText.length === 1 ? 'track' : 'tracks'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredText.map(course => {
                const isEnrolled = enrolledCourses.includes(course.id);
                const progress = isEnrolled ? getCourseProgress(course.id, course.lessonsCount) : 0;
                const banner = getCourseBanner(course.slug || course.id);

                return (
                  <ModernCourseCard
                    key={course.id}
                    id={course.id}
                    title={course.title}
                    description={course.shortDesc}
                    banner={banner}
                    category={course.category}
                    lessonsCount={`${course.lessonsCount} Chapters`}
                    duration={`~${course.estimatedHours}`}
                    level={course.level}
                    badge={course.isFree === false ? (course.badge || course.price || 'PRO') : '100% FREE'}
                    price={course.isFree === false && course.price ? course.price : 'Free'}
                    isFree={course.isFree !== false}
                    isEnrolled={isEnrolled}
                    progress={progress}
                    actionText={isEnrolled ? 'Continue' : course.isFree === false && course.price ? `Enroll ${course.price}` : 'Start Free'}
                    onAction={() => {
                      if (isAuthenticated && isEnrolled) {
                        navigateToTextCourse(course.slug);
                      } else {
                        openEnrollModal(course);
                      }
                    }}
                    onClickCard={() => navigateToCourseDetails(course.id)}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
