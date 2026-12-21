import React, { createContext, useContext, useState, useEffect } from 'react';
import { SKYROVIX_INSTRUCTOR, VIDEO_COURSES, VideoCourse, VideoLesson } from '../data/videoCoursesData';
import { getAllTextCourses, TextCourseMetadata } from '../data/textCourseLoader';
import { getYouTubeThumbnail } from '../utils/youtube';
import {
  apiFetch,
  clearReferralAttribution,
  getAdminPortalUrl,
  getAuthToken,
  getStoredReferralAttribution,
  navigateToCrossDomain,
  saveReferralAttribution,
  setAuthToken,
} from '../lib/apiClient';

export interface UserNote {
  id: string;
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  content: string;
  timestamp?: string;
  createdAt: string;
}

export interface BookmarkItem {
  id: string;
  courseId: string;
  courseSlug: string;
  courseTitle: string;
  lessonId: string;
  lessonTitle: string;
  courseType: 'video' | 'text';
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'student' | 'admin';
  enrolledCourseCount: number;
  completedLessonsCount: number;
  xp: number;
  streakDays: number;
  lastActive: string;
  status: 'Active' | 'Inactive';
}

export interface UserProfileData {
  id?: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  avatar?: string;
  headline?: string;
  bio?: string;
  phone?: string;
  college?: string;
  degree?: string;
  gradYear?: string;
  track?: string;
  github?: string;
  linkedin?: string;
  website?: string;
  twitter?: string;
  certificateName?: string;
  weeklyGoalHours?: number;
  experienceLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface PlatformContextType {
  role: 'student' | 'admin';
  setRole: (r: 'student' | 'admin') => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  currentUser: UserProfileData | null;
  setCurrentUser: (user: UserProfileData | null) => void;
  updateUserProfile: (updates: Partial<UserProfileData>) => Promise<void>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string; role?: 'student' | 'admin' }>;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  currentView: string;
  setCurrentView: (view: string) => void;
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
  selectedLessonId: string | null;
  setSelectedLessonId: (id: string | null) => void;
  
  // Courses Data
  videoCourses: VideoCourse[];
  textCourses: TextCourseMetadata[];
  addVideoCourse: (course: VideoCourse) => void;
  updateVideoCourse: (course: VideoCourse) => void;
  addTextCourse: (course: TextCourseMetadata) => void;
  updateTextCourse: (course: TextCourseMetadata) => void;
  deleteCourse: (id: string) => void;

  // Student State
  enrolledCourses: string[];
  enrollInCourse: (courseId: string, couponCode?: string) => void;
  completedLessons: Record<string, string[]>;
  toggleLessonComplete: (courseId: string, lessonId: string) => void;
  isLessonCompleted: (courseId: string, lessonId: string) => boolean;
  completeEntireCourse: (courseId: string) => void;
  isCourseCompleted: (courseId: string) => boolean;
  getCourseProgress: (courseId: string, totalLessons: number) => number;
  passedCourseTests: Record<string, { score: number; total: number; percentage: number; passedAt: string }>;
  paidCourseCertificates: Record<string, { amount: number; paidAt: string; paymentRef: string }>;
  recordCourseTestResult: (courseId: string, score: number, total: number) => boolean;
  unlockPaidCourseCertificate: (courseId: string, amount: number, paymentRef: string) => void;

  // Notes & Bookmarks
  notes: UserNote[];
  addNote: (courseId: string, courseTitle: string, lessonId: string, lessonTitle: string, content: string, timestamp?: string) => void;
  deleteNote: (noteId: string) => void;
  bookmarks: BookmarkItem[];
  toggleBookmark: (item: Omit<BookmarkItem, 'id'>) => void;
  isBookmarked: (courseId: string, lessonId: string) => boolean;

  // User Stats
  userXP: number;
  addXP: (amount: number) => void;
  streakDays: number;
  searchQuery: string;
  setSearchQuery: (q: string) => void;

  // Enroll Modal & Learning Workspace
  enrollModalCourse: VideoCourse | TextCourseMetadata | null;
  openEnrollModal: (course: VideoCourse | TextCourseMetadata) => void;
  closeEnrollModal: () => void;
  globalToastMessage: string | null;
  showGlobalToast: (msg: string) => void;
  resetMyLearningData: () => void;

  // Admin Data
  students: StudentProfile[];
  setStudents: React.Dispatch<React.SetStateAction<StudentProfile[]>>;
  updateStudent: (student: StudentProfile) => void;
  addStudent: (student: StudentProfile) => void;
  deleteStudent: (studentId: string) => void;

  // Navigation helpers
  navigateToCourseDetails: (courseId: string) => void;
  navigateToVideoCourse: (courseId: string, lessonId?: string) => void;
  navigateToTextCourse: (courseSlug: string, lessonId?: string) => void;
  navigateToDashboard: () => void;
  navigateToAdmin: (subtab?: string, forceAdmin?: boolean) => void;
}

const ADMIN_PANEL_ROLES = new Set(['super_admin', 'admin', 'finance_admin', 'mentor', 'support']);
const isAdminPanelRole = (rawRole?: string | null) =>
  ADMIN_PANEL_ROLES.has(String(rawRole || '').trim().toLowerCase());

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Role & Authentication
  const [role, setRole] = useState<'student' | 'admin'>(() => {
    return (localStorage.getItem('skyrovix_role') as 'student' | 'admin') || 'student';
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('skyrovix_auth') === 'true';
  });

  const [currentUser, setCurrentUser] = useState<UserProfileData | null>(() => {
    const saved = localStorage.getItem('skyrovix_user');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Strip out any previous mock dummy defaults so only real user data remains
        if (parsed.avatar?.includes('unsplash.com')) delete parsed.avatar;
        if (parsed.phone === '+91 98765 43210') delete parsed.phone;
        if (parsed.headline === 'Aspiring Full Stack Engineer | React & Cloud Architect') delete parsed.headline;
        if (parsed.bio?.includes('Passionate software developer exploring scalable frontend architectures')) delete parsed.bio;
        if (parsed.college === 'Skyrovix Engineering Institute') delete parsed.college;
        if (parsed.degree === 'B.E. Computer Science & Engineering') delete parsed.degree;
        if (parsed.github === 'https://github.com/hariharan') delete parsed.github;
        if (parsed.linkedin === 'https://linkedin.com/in/hariharan') delete parsed.linkedin;
        if (parsed.website === 'https://hariharan.dev') delete parsed.website;
        if (parsed.twitter === '@hariharan_dev') delete parsed.twitter;
        return parsed;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // User Storage Helper & Version Migration
  const getUserStorageKey = (key: string, email?: string | null) => {
    if (!email) return `skyrovix_${key}_guest`;
    const cleanEmail = email.toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
    return `skyrovix_${key}_usr_${cleanEmail}`;
  };

  // Run one-time migration to clear old global dummy student data
  (() => {
    const CURRENT_USER_DATA_VERSION = 'v4_clean_per_user_data';
    const storedVersion = localStorage.getItem('skyrovix_user_data_version');
    if (storedVersion !== CURRENT_USER_DATA_VERSION) {
      localStorage.setItem('skyrovix_user_data_version', CURRENT_USER_DATA_VERSION);
      localStorage.removeItem('skyrovix_enrolled');
      localStorage.removeItem('skyrovix_completed_lessons');
      localStorage.removeItem('skyrovix_notes');
      localStorage.removeItem('skyrovix_bookmarks');
      localStorage.removeItem('skyrovix_xp');
    }
  })();

  // Navigation (supports direct deep-linking & URL sync for SEO & AdSense crawlers)
  const routeMap: Record<string, string> = {
    '/': 'home',
    '/courses': 'catalog',
    '/about': 'about',
    '/learn-hub': 'learn-hub',
    '/privacy': 'privacy-policy',
    '/privacy-policy': 'privacy-policy',
    '/terms': 'terms',
    '/refund': 'refund-policy',
    '/refund-policy': 'refund-policy',
    '/verify': 'certificate-verify',
    '/success-stories': 'success-stories',
    '/login': 'login',
    '/auth': 'login',
  };
  const viewToPath: Record<string, string> = {
    home: '/',
    catalog: '/courses',
    about: '/about',
    'learn-hub': '/learn-hub',
    'privacy-policy': '/privacy',
    terms: '/terms',
    'refund-policy': '/refund',
    'certificate-verify': '/verify',
    'success-stories': '/success-stories',
    login: '/login',
  };

  const [currentView, setCurrentViewState] = useState<string>(() => {
    if (typeof window === 'undefined') return 'home';
    const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    return routeMap[path] || 'home';
  });

  const setCurrentView = (view: string) => {
    setCurrentViewState(view);
    if (typeof window !== 'undefined') {
      const targetPath = viewToPath[view];
      if (targetPath && window.location.pathname !== targetPath) {
        window.history.pushState({ view }, '', targetPath);
      }
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
      setCurrentViewState(routeMap[path] || 'home');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Course Lists
  const [videoCourses, setVideoCourses] = useState<VideoCourse[]>(() => {
    const version = localStorage.getItem('skyrovix_video_courses_version');
    const CURRENT_VERSION = 'v10_short_text_course_names';
    if (version !== CURRENT_VERSION) {
      localStorage.setItem('skyrovix_video_courses_version', CURRENT_VERSION);
      localStorage.setItem('skyrovix_video_courses', JSON.stringify(VIDEO_COURSES));
      localStorage.removeItem('skyrovix_text_courses');
      return VIDEO_COURSES;
    }
    const saved = localStorage.getItem('skyrovix_video_courses');
    return saved ? JSON.parse(saved) : VIDEO_COURSES;
  });

  const [textCourses, setTextCourses] = useState<TextCourseMetadata[]>(() => {
    const saved = localStorage.getItem('skyrovix_text_courses');
    return saved ? JSON.parse(saved) : getAllTextCourses();
  });

  // Enrolled courses (user-scoped; starts completely empty for new students)
  const [enrolledCourses, setEnrolledCourses] = useState<string[]>(() => {
    const key = getUserStorageKey('enrolled', currentUser?.email);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  });

  // Completed lessons map: courseId -> array of lessonIds
  const [completedLessons, setCompletedLessons] = useState<Record<string, string[]>>(() => {
    const key = getUserStorageKey('completed_lessons', currentUser?.email);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : {};
  });

  // Final certification test passes & paid certificate unlocks
  const [passedCourseTests, setPassedCourseTests] = useState<
    Record<string, { score: number; total: number; percentage: number; passedAt: string }>
  >(() => {
    const key = getUserStorageKey('passed_tests', currentUser?.email);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : {};
  });

  const [paidCourseCertificates, setPaidCourseCertificates] = useState<
    Record<string, { amount: number; paidAt: string; paymentRef: string }>
  >(() => {
    const key = getUserStorageKey('paid_certs', currentUser?.email);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : {};
  });

  const recordCourseTestResult = (courseId: string, score: number, total: number): boolean => {
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = percentage >= 60;
    if (passed) {
      setPassedCourseTests((prev) => {
        const next = {
          ...prev,
          [courseId]: {
            score,
            total,
            percentage,
            passedAt: new Date().toISOString(),
          },
        };
        localStorage.setItem(getUserStorageKey('passed_tests', currentUser?.email), JSON.stringify(next));
        return next;
      });
    }
    return passed;
  };

  const unlockPaidCourseCertificate = (courseId: string, amount: number, paymentRef: string) => {
    setPaidCourseCertificates((prev) => {
      const next = {
        ...prev,
        [courseId]: {
          amount,
          paidAt: new Date().toISOString(),
          paymentRef,
        },
      };
      localStorage.setItem(getUserStorageKey('paid_certs', currentUser?.email), JSON.stringify(next));
      return next;
    });
  };

  // Notes
  const [notes, setNotes] = useState<UserNote[]>(() => {
    const key = getUserStorageKey('notes', currentUser?.email);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  });

  // Bookmarks
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => {
    const key = getUserStorageKey('bookmarks', currentUser?.email);
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : [];
  });

  // User Stats
  const [userXP, setUserXP] = useState<number>(() => {
    const key = getUserStorageKey('xp', currentUser?.email);
    const saved = localStorage.getItem(key);
    return saved ? parseInt(saved, 10) : 50;
  });

  const [streakDays, setStreakDays] = useState<number>(() => {
    const key = getUserStorageKey('streak', currentUser?.email);
    const saved = localStorage.getItem(key);
    return saved ? parseInt(saved, 10) : 1;
  });

  // Enroll Modal & Toast State
  const [enrollModalCourse, setEnrollModalCourse] = useState<VideoCourse | TextCourseMetadata | null>(null);
  const [globalToastMessage, setGlobalToastMessage] = useState<string | null>(null);

  const openEnrollModal = (course: VideoCourse | TextCourseMetadata) => {
    setEnrollModalCourse(course);
  };

  const closeEnrollModal = () => {
    setEnrollModalCourse(null);
  };

  const showGlobalToast = (msg: string) => {
    setGlobalToastMessage(msg);
    setTimeout(() => setGlobalToastMessage(null), 3500);
  };

  const resetMyLearningData = () => {
    setEnrolledCourses([]);
    setCompletedLessons({});
    setUserXP(50);
    setStreakDays(1);
    setNotes([]);
    setBookmarks([]);
    if (currentUser?.email) {
      localStorage.removeItem(getUserStorageKey('enrolled', currentUser.email));
      localStorage.removeItem(getUserStorageKey('completed_lessons', currentUser.email));
      localStorage.removeItem(getUserStorageKey('xp', currentUser.email));
      localStorage.removeItem(getUserStorageKey('streak', currentUser.email));
      localStorage.removeItem(getUserStorageKey('notes', currentUser.email));
      localStorage.removeItem(getUserStorageKey('bookmarks', currentUser.email));
    }
    showGlobalToast('Workspace reset! All course enrollments and progress have been cleared.');
  };

  // Students list for Admin Dashboard — synced directly from real backend database
  const [students, setStudents] = useState<StudentProfile[]>(() => {
    // Clear legacy mock student cache so fake users never reappear
    localStorage.removeItem('skyrovix_students');
    const saved = localStorage.getItem('skyrovix_students_live_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return [];
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('skyrovix_role', role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem('skyrovix_students_live_v2', JSON.stringify(students));
  }, [students]);

  // Fetch public catalog sync & hydrate authenticated student state from shared API
  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const ssoTicket = params.get('sso_ticket');
        const refCode = params.get('ref');
        const refPlatform = params.get('platform') || undefined;
        const refCampaign = params.get('c') || undefined;
        const refToken = params.get('att') || undefined;

        if (refCode && refCode.trim()) {
          const cleanCode = refCode.trim().toUpperCase();
          const landingUrl = window.location.href;
          saveReferralAttribution(
            {
              code: cleanCode,
              platform: refPlatform,
              campaignSlug: refCampaign,
              attributionToken: refToken,
              landingUrl,
              capturedAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            },
            true
          );
          apiFetch<{
            tracked?: boolean;
            attributionToken?: string;
            expiresAt?: string;
            attributionWindowDays?: number;
          }>('/earn-learn/track-click', {
            method: 'POST',
            body: JSON.stringify({
              code: cleanCode,
              platform: refPlatform,
              campaignSlug: refCampaign,
              landingUrl,
            }),
          })
            .then((trackRes) => {
              if (trackRes?.attributionToken) {
                saveReferralAttribution(
                  {
                    code: cleanCode,
                    platform: refPlatform,
                    campaignSlug: refCampaign,
                    attributionToken: trackRes.attributionToken,
                    landingUrl,
                    capturedAt: new Date().toISOString(),
                    expiresAt:
                      trackRes.expiresAt ||
                      new Date(
                        Date.now() + (trackRes.attributionWindowDays || 30) * 24 * 60 * 60 * 1000
                      ).toISOString(),
                  },
                  true
                );
              }
            })
            .catch(() => {});
        }

        if (ssoTicket) {
          try {
            const ssoRes = await apiFetch<{ token: string; user: any }>('/auth/sso-exchange', {
              method: 'POST',
              body: JSON.stringify({ ticket: ssoTicket }),
            });
            if (ssoRes?.token && ssoRes?.user) {
              setAuthToken(ssoRes.token);
              const mappedRole: 'student' | 'admin' =
                isAdminPanelRole(ssoRes.user.role) ? 'admin' : 'student';
              const profile: UserProfileData = {
                id: ssoRes.user.id,
                name: ssoRes.user.name,
                email: ssoRes.user.email,
                role: mappedRole,
                avatar: ssoRes.user.avatar || undefined,
                phone: ssoRes.user.phone || undefined,
                college: ssoRes.user.college || undefined,
                headline: ssoRes.user.headline || undefined,
                certificateName: ssoRes.user.certificateName || undefined,
              };
              if (active) {
                setIsAuthenticated(true);
                setCurrentUser(profile);
                setRole(mappedRole);
                localStorage.setItem('skyrovix_auth', 'true');
                localStorage.setItem('skyrovix_user', JSON.stringify(profile));
                localStorage.setItem('skyrovix_role', mappedRole);
              }
            }
          } catch {
            // Invalid/expired SSO ticket
          } finally {
            params.delete('sso_ticket');
            const nextSearch = params.toString();
            const cleanUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
            window.history.replaceState({}, '', cleanUrl);
          }
        }

        const cat = await apiFetch<{ courses?: any[] }>('/courses').catch(() => null);
        if (active && cat?.courses) {
          // Strictly mirror published YouTube/Video courses stored in shared MySQL
          const dbVideos = cat.courses.filter((c) => c.course_type === 'video' && c.curriculum_json);
          setVideoCourses(() => {
            const nextVideos: VideoCourse[] = [];
            dbVideos.forEach((row) => {
              const modules =
                typeof row.curriculum_json === 'string'
                  ? JSON.parse(row.curriculum_json)
                  : row.curriculum_json;
              const meta =
                typeof row.metadata_json === 'string'
                  ? JSON.parse(row.metadata_json || '{}')
                  : row.metadata_json || {};

              if (Array.isArray(modules)) {
                const totalLectures =
                  Number(meta.totalLectures || row.total_topics || 0) ||
                  modules.reduce((acc: number, m: any) => acc + (m.lessons?.length || 0), 0);
                let firstYtThumb = '';
                for (const m of modules) {
                  for (const l of m.lessons || []) {
                    const yt = getYouTubeThumbnail(l.videoUrl || '');
                    if (yt) {
                      firstYtThumb = yt;
                      break;
                    }
                  }
                  if (firstYtThumb) break;
                }

                const priceNum = Number(row.price || 0);
                const origNum = Number(row.original_price || 0);
                const resolvedPrice =
                  priceNum > 0
                    ? priceNum
                    : meta.videoFormatType === 'theoretical'
                    ? 49
                    : 199;
                const isFree = false;

                nextVideos.push({
                  id: row.id,
                  slug: row.slug || row.id,
                  title: row.name || 'Skyrovix Course',
                  subtitle: meta.subtitle || row.short_description || '',
                  category: row.category || 'Full Stack',
                  videoFormatType: meta.videoFormatType === 'theoretical' ? 'theoretical' : 'practical',
                  level: row.difficulty || 'All Levels',
                  rating: Number(row.rating || 4.9),
                  reviewsCount: 120,
                  enrolledCount: 450,
                  totalDuration: meta.totalDuration || '2h 30m',
                  totalLectures,
                  accentColor: meta.accentColor || '#FB4400',
                  badge:
                    meta.badge ||
                    `${meta.videoFormatType === 'theoretical' ? 'THEORETICAL' : 'PRACTICAL'} • ₹${resolvedPrice}`,
                  isFree,
                  price: `₹${resolvedPrice}`,
                  originalPrice: origNum > 0 ? `₹${origNum}` : '₹999',
                  certificateFee: 0,
                  instructor: {
                    ...SKYROVIX_INSTRUCTOR,
                    name: row.instructor || SKYROVIX_INSTRUCTOR.name,
                  },
                  thumbnail: row.thumbnail_url || firstYtThumb || '',
                  description: row.short_description || '',
                  learningOutcomes:
                    Array.isArray(meta.learningOutcomes) && meta.learningOutcomes.length > 0
                      ? meta.learningOutcomes
                      : [
                          'Master practical concepts with structured YouTube modules & exercises',
                        ],
                  prerequisites:
                    Array.isArray(meta.prerequisites) && meta.prerequisites.length > 0
                      ? meta.prerequisites
                      : ['No prior experience required'],
                  modules,
                });
              }
            });
            // Ensure built-in curated VIDEO_COURSES (e.g. HTML Theoretical) stay available unless overridden by DB
            const dbIds = new Set(nextVideos.map((v) => v.id));
            const dbSlugs = new Set(nextVideos.map((v) => v.slug));
            VIDEO_COURSES.forEach((builtin) => {
              if (!dbIds.has(builtin.id) && !dbSlugs.has(builtin.slug)) {
                nextVideos.push(builtin);
              }
            });
            return nextVideos;
          });
        }
      } catch {
        // Non-blocking catalog bootstrap
      }
    };
    bootstrap();
    return () => {
      active = false;
    };
  }, []);

  // Load user-scoped data whenever currentUser changes
  useEffect(() => {
    const email = currentUser?.email;
    if (!email) {
      setEnrolledCourses([]);
      setCompletedLessons({});
      setNotes([]);
      setBookmarks([]);
      setUserXP(0);
      setStreakDays(0);
      return;
    }
    const savedEnrolled = localStorage.getItem(getUserStorageKey('enrolled', email));
    const savedCompleted = localStorage.getItem(getUserStorageKey('completed_lessons', email));
    const savedNotes = localStorage.getItem(getUserStorageKey('notes', email));
    const savedBookmarks = localStorage.getItem(getUserStorageKey('bookmarks', email));
    const savedXp = localStorage.getItem(getUserStorageKey('xp', email));
    const savedStreak = localStorage.getItem(getUserStorageKey('streak', email));
    const lastActiveKey = getUserStorageKey('last_active_date', email);

    // Calculate real-time daily calendar streak
    const todayStr = new Date().toISOString().slice(0, 10);
    const lastActiveDate = localStorage.getItem(lastActiveKey);
    let calculatedStreak = savedStreak ? parseInt(savedStreak, 10) : 1;

    if (!lastActiveDate) {
      localStorage.setItem(lastActiveKey, todayStr);
      calculatedStreak = 1;
    } else if (lastActiveDate !== todayStr) {
      const last = new Date(lastActiveDate);
      const today = new Date(todayStr);
      const diffDays = Math.round((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        calculatedStreak = (calculatedStreak || 1) + 1;
      } else if (diffDays > 1) {
        calculatedStreak = 1;
      }
      localStorage.setItem(lastActiveKey, todayStr);
    }
    localStorage.setItem(getUserStorageKey('streak', email), calculatedStreak.toString());

    setEnrolledCourses(savedEnrolled ? JSON.parse(savedEnrolled) : []);
    setCompletedLessons(savedCompleted ? JSON.parse(savedCompleted) : {});
    setNotes(savedNotes ? JSON.parse(savedNotes) : []);
    setBookmarks(savedBookmarks ? JSON.parse(savedBookmarks) : []);
    setUserXP(savedXp ? parseInt(savedXp, 10) : 50);
    setStreakDays(calculatedStreak);
  }, [currentUser?.email]);

  // Persist user-scoped data
  useEffect(() => {
    if (currentUser?.email) {
      localStorage.setItem(getUserStorageKey('enrolled', currentUser.email), JSON.stringify(enrolledCourses));
    }
  }, [enrolledCourses, currentUser?.email]);

  useEffect(() => {
    if (currentUser?.email) {
      localStorage.setItem(getUserStorageKey('completed_lessons', currentUser.email), JSON.stringify(completedLessons));
    }
  }, [completedLessons, currentUser?.email]);

  useEffect(() => {
    if (currentUser?.email) {
      localStorage.setItem(getUserStorageKey('notes', currentUser.email), JSON.stringify(notes));
    }
  }, [notes, currentUser?.email]);

  useEffect(() => {
    if (currentUser?.email) {
      localStorage.setItem(getUserStorageKey('bookmarks', currentUser.email), JSON.stringify(bookmarks));
    }
  }, [bookmarks, currentUser?.email]);

  useEffect(() => {
    if (currentUser?.email) {
      localStorage.setItem(getUserStorageKey('xp', currentUser.email), userXP.toString());
    }
  }, [userXP, currentUser?.email]);

  useEffect(() => {
    if (currentUser?.email) {
      localStorage.setItem(getUserStorageKey('streak', currentUser.email), streakDays.toString());
    }
  }, [streakDays, currentUser?.email]);

  useEffect(() => {
    localStorage.setItem('skyrovix_video_courses', JSON.stringify(videoCourses));
  }, [videoCourses]);

  useEffect(() => {
    localStorage.setItem('skyrovix_text_courses', JSON.stringify(textCourses));
  }, [textCourses]);

  // Actions
  const enrollInCourse = (courseId: string, couponCode?: string) => {
    const found = videoCourses.find(c => c.id === courseId) || textCourses.find(c => c.id === courseId);
    if (!isAuthenticated) {
      showGlobalToast('Please login or sign up first to enroll in any course.');
      if (found) {
        openEnrollModal(found);
      } else {
        setCurrentView('login');
      }
      return;
    }
    if (!enrolledCourses.includes(courseId)) {
      setEnrolledCourses(prev => [...prev, courseId]);
      addXP(50);
      showGlobalToast(`🎉 Enrolled in "${found?.title || courseId}"! +50 XP earned.`);

      // Persist enrollment to shared MySQL backend in real time
      if (getAuthToken()) {
        apiFetch('/enrollments', {
          method: 'POST',
          body: JSON.stringify({
            courseId,
            courseTitle: found?.title || courseId,
            couponCode: couponCode || undefined,
          }),
        }).catch(() => {});
      }
    }
  };

  const toggleLessonComplete = (courseId: string, lessonId: string) => {
    const vid = videoCourses.find(c => c.id === courseId);
    const txt = textCourses.find(c => c.id === courseId);
    const totalLessons = vid
      ? vid.modules.reduce((acc, m) => acc + m.lessons.length, 0)
      : (txt?.lessons?.length || txt?.lessonsCount || 0);

    setCompletedLessons(prev => {
      const courseLessons = prev[courseId] || [];
      const isAlreadyDone = courseLessons.includes(lessonId);
      let updated: string[];
      if (isAlreadyDone) {
        updated = courseLessons.filter(id => id !== lessonId);
      } else {
        updated = [...courseLessons, lessonId];
        addXP(100);
      }
      return {
        ...prev,
        [courseId]: updated
      };
    });

    // Sync progress to shared MySQL backend in real time
    if (getAuthToken()) {
      apiFetch('/progress/toggle', {
        method: 'POST',
        body: JSON.stringify({
          courseId,
          lessonId,
          totalLessons,
        }),
      }).catch(() => {});
    }
  };

  const isLessonCompleted = (courseId: string, lessonId: string): boolean => {
    return (completedLessons[courseId] || []).includes(lessonId);
  };

  const getCourseProgress = (courseId: string, totalLessons: number): number => {
    if (!totalLessons || totalLessons === 0) return 0;
    const completedCount = (completedLessons[courseId] || []).length;
    return Math.min(100, Math.round((completedCount / totalLessons) * 100));
  };

  const completeEntireCourse = (courseId: string) => {
    const vidCourse = videoCourses.find(c => c.id === courseId);
    const txtCourse = textCourses.find(c => c.id === courseId);
    let allLessonIds: string[] = [];
    if (vidCourse) {
      allLessonIds = vidCourse.modules.flatMap(m => m.lessons.map(l => l.id));
    } else if (txtCourse) {
      allLessonIds = txtCourse.lessons?.map(l => l.id) || [];
    }
    if (allLessonIds.length === 0) return;

    if (!enrolledCourses.includes(courseId)) {
      setEnrolledCourses(prev => [...prev, courseId]);
    }

    setCompletedLessons(prev => ({
      ...prev,
      [courseId]: allLessonIds
    }));

    addXP(500);
    showGlobalToast(`🏆 Course Completed! Your Official Certificate of Completion is now unlocked.`);
  };

  const isCourseCompleted = (courseId: string): boolean => {
    const vidCourse = videoCourses.find(c => c.id === courseId);
    const txtCourse = textCourses.find(c => c.id === courseId);
    let totalCount = 0;
    if (vidCourse) {
      totalCount = vidCourse.modules.reduce((acc, m) => acc + m.lessons.length, 0);
    } else if (txtCourse) {
      totalCount = txtCourse.lessons?.length || txtCourse.lessonsCount || 0;
    }
    if (totalCount === 0) return false;
    const doneCount = (completedLessons[courseId] || []).length;
    return doneCount >= totalCount;
  };

  const addNote = (courseId: string, courseTitle: string, lessonId: string, lessonTitle: string, content: string, timestamp?: string) => {
    const newNote: UserNote = {
      id: `note-${Date.now()}`,
      courseId,
      courseTitle,
      lessonId,
      lessonTitle,
      content,
      timestamp,
      createdAt: 'Just now'
    };
    setNotes(prev => [newNote, ...prev]);
    addXP(25);
    if (getAuthToken()) {
      apiFetch('/notes', {
        method: 'POST',
        body: JSON.stringify({ courseId, courseTitle, lessonId, lessonTitle, content, timestamp }),
      }).catch(() => {});
    }
  };

  const deleteNote = (noteId: string) => {
    setNotes(prev => prev.filter(n => n.id !== noteId));
    if (getAuthToken()) {
      apiFetch(`/notes/${encodeURIComponent(noteId)}`, { method: 'DELETE' }).catch(() => {});
    }
  };

  const toggleBookmark = (item: Omit<BookmarkItem, 'id'>) => {
    setBookmarks(prev => {
      const exists = prev.find(b => b.courseId === item.courseId && b.lessonId === item.lessonId);
      if (exists) {
        return prev.filter(b => b.id !== exists.id);
      } else {
        return [{ ...item, id: `bm-${Date.now()}` }, ...prev];
      }
    });
    if (getAuthToken()) {
      apiFetch('/bookmarks/toggle', {
        method: 'POST',
        body: JSON.stringify(item),
      }).catch(() => {});
    }
  };

  const isBookmarked = (courseId: string, lessonId: string): boolean => {
    return bookmarks.some(b => b.courseId === courseId && b.lessonId === lessonId);
  };

  const addXP = (amount: number) => {
    setUserXP(prev => prev + amount);
  };

  const addVideoCourse = (course: VideoCourse) => {
    setVideoCourses(prev => [course, ...prev]);
  };

  const updateVideoCourse = (course: VideoCourse) => {
    setVideoCourses(prev => prev.map(c => c.id === course.id ? course : c));
  };

  const addTextCourse = (course: TextCourseMetadata) => {
    setTextCourses(prev => [course, ...prev]);
  };

  const updateTextCourse = (course: TextCourseMetadata) => {
    setTextCourses(prev => prev.map(c => c.id === course.id ? course : c));
  };

  const deleteCourse = (id: string) => {
    setVideoCourses(prev => prev.filter(c => c.id !== id));
    setTextCourses(prev => prev.filter(c => c.id !== id));
    setEnrolledCourses(prev => prev.filter(cId => cId !== id));
  };

  const updateStudent = (student: StudentProfile) => {
    setStudents(prev => prev.map(s => s.id === student.id ? student : s));
  };

  const addStudent = (student: StudentProfile) => {
    setStudents(prev => [student, ...prev]);
  };

  const deleteStudent = (studentId: string) => {
    setStudents(prev => prev.filter(s => s.id !== studentId && s.email !== studentId));
  };

  const updateUserProfile = async (updates: Partial<UserProfileData>) => {
    if (!currentUser) return;
    const updatedUser: UserProfileData = {
      ...currentUser,
      ...updates
    };
    setCurrentUser(updatedUser);
    localStorage.setItem('skyrovix_user', JSON.stringify(updatedUser));

    // Sync student directory for admin
    setStudents(prev =>
      prev.map(s => {
        if (s.email?.toLowerCase() === updatedUser.email.toLowerCase() || (s.id && s.id === updatedUser.id)) {
          return {
            ...s,
            name: updatedUser.name || s.name,
            avatar: updatedUser.avatar || s.avatar
          };
        }
        return s;
      })
    );

    // Sync to shared MySQL backend
    try {
      if (getAuthToken()) {
        await apiFetch('/auth/profile', {
          method: 'PUT',
          body: JSON.stringify({ updates }),
        });
      }
    } catch {
      // Non-blocking
    }

    showGlobalToast('Profile updated successfully!');
  };

  // Navigators
  const navigateToVideoCourse = (courseId: string, lessonId?: string) => {
    const course = videoCourses.find(c => c.id === courseId || c.slug === courseId);
    if (!course) {
      showGlobalToast('This video course has not been published yet. Browse available tracks!');
      setCurrentView('catalog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (!isAuthenticated) {
      showGlobalToast('Please login or sign up to access this course.');
      openEnrollModal(course);
      return;
    }
    setSelectedCourseId(course.id);
    if (lessonId) {
      setSelectedLessonId(lessonId);
    } else {
      const firstLesson = course.modules[0]?.lessons[0]?.id || null;
      setSelectedLessonId(firstLesson);
    }
    setCurrentView('video-player');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToTextCourse = (courseSlug: string, lessonId?: string) => {
    const course = textCourses.find(c => c.slug === courseSlug || c.id === courseSlug);
    if (course) {
      if (!isAuthenticated) {
        showGlobalToast('Please login or sign up to enroll and read this course.');
        openEnrollModal(course);
        return;
      }
      setSelectedCourseId(course.id);
      if (lessonId) {
        setSelectedLessonId(lessonId);
      } else {
        setSelectedLessonId(course.lessons[0]?.id || null);
      }
      setCurrentView('text-reader');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Hydrate authenticated student state from shared skyrovix_main_db API
  useEffect(() => {
    const syncSession = async () => {
      const token = getAuthToken();
      if (!token) {
        const isAuth = localStorage.getItem('skyrovix_auth') === 'true';
        const storedUser = localStorage.getItem('skyrovix_user');
        if (isAuth && storedUser) {
          // Clear legacy pre-unified session without real JWT
          localStorage.removeItem('skyrovix_auth');
          localStorage.removeItem('skyrovix_user');
          localStorage.removeItem('skyrovix_role');
        }
        setIsAuthenticated(false);
        setCurrentUser(null);
        return;
      }

      try {
        const me = await apiFetch<{ user: any }>('/auth/user');
        if (!me?.user) throw new Error('Invalid session');
        const mappedRole: 'student' | 'admin' =
          isAdminPanelRole(me.user.role) ? 'admin' : 'student';
        const profile: UserProfileData = {
          id: me.user.id,
          name: me.user.name,
          email: me.user.email,
          role: mappedRole,
          avatar: me.user.avatar || undefined,
          phone: me.user.phone || undefined,
          college: me.user.college || undefined,
          degree: me.user.degree || undefined,
          gradYear: me.user.gradYear || undefined,
          headline: me.user.headline || undefined,
          bio: me.user.bio || undefined,
          github: me.user.github || undefined,
          linkedin: me.user.linkedin || undefined,
          website: me.user.website || undefined,
          certificateName: me.user.certificateName || undefined,
        };
        setIsAuthenticated(true);
        setCurrentUser(profile);
        setRole(mappedRole);
        localStorage.setItem('skyrovix_auth', 'true');
        localStorage.setItem('skyrovix_user', JSON.stringify(profile));
        localStorage.setItem('skyrovix_role', mappedRole);

        const state = await apiFetch<{
          enrolledCourseIds: string[];
          completedLessons: Record<string, string[]>;
          notes: any[];
          bookmarks: any[];
          xp: number;
          streakDays: number;
        }>('/courses/my-state').catch(() => null);

        if (state) {
          setEnrolledCourses(state.enrolledCourseIds || []);
          setCompletedLessons(state.completedLessons || {});
          setNotes(
            (state.notes || []).map((n) => ({
              id: n.id,
              courseId: n.course_id,
              courseTitle: n.course_title,
              lessonId: n.lesson_id,
              lessonTitle: n.lesson_title,
              content: n.content,
              timestamp: n.timestamp,
              createdAt: n.created_at,
            }))
          );
          setBookmarks(
            (state.bookmarks || []).map((b) => ({
              id: b.id,
              courseId: b.course_id,
              courseSlug: b.course_slug,
              courseTitle: b.course_title,
              lessonId: b.lesson_id,
              lessonTitle: b.lesson_title,
              courseType: b.course_type || 'video',
            }))
          );
          setUserXP(Number(state.xp || 0));
          setStreakDays(Number(state.streakDays || 1));
        }
      } catch {
        setAuthToken(null);
        localStorage.removeItem('skyrovix_auth');
        localStorage.removeItem('skyrovix_user');
        localStorage.removeItem('skyrovix_role');
        setIsAuthenticated(false);
        setCurrentUser(null);
      }
    };
    syncSession();
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string; role?: 'student' | 'admin' }> => {
    if (!email || !password) {
      return { success: false, error: 'Email and password are required.' };
    }
    try {
      const result = await apiFetch<{ token: string; user: any }>('/auth/signin', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password, platform: 'course' }),
      });

      const u = result.user;
      setAuthToken(result.token);
      const targetRole: 'student' | 'admin' =
        isAdminPanelRole(u.role) ? 'admin' : 'student';
      const profile: UserProfileData = {
        id: u.id,
        name: u.name,
        email: u.email,
        role: targetRole,
        avatar: u.avatar || undefined,
        phone: u.phone || undefined,
        college: u.college || undefined,
        headline: u.headline || undefined,
        certificateName: u.certificateName || undefined,
      };
      setIsAuthenticated(true);
      setCurrentUser(profile);
      setRole(targetRole);
      setUserXP(Number(u.xp || 0));
      setStreakDays(Number(u.streakDays || 1));
      localStorage.setItem('skyrovix_auth', 'true');
      localStorage.setItem('skyrovix_user', JSON.stringify(profile));
      localStorage.setItem('skyrovix_role', targetRole);

      const state = await apiFetch<any>('/courses/my-state').catch(() => null);
      if (state) {
        setEnrolledCourses(state.enrolledCourseIds || []);
        setCompletedLessons(state.completedLessons || {});
      }

      return { success: true, role: targetRole };
    } catch (err: any) {
      return { success: false, error: err.message || 'Invalid email or password.' };
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!email || !password || !name) {
      return { success: false, error: 'Full name, email, and password are required.' };
    }
    try {
      const pendingAttr = getStoredReferralAttribution();
      const result = await apiFetch<{ token: string; user: any }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          platform: 'course',
          referralCode: pendingAttr?.code || undefined,
          campaignSlug: pendingAttr?.campaignSlug || undefined,
          attributionToken: pendingAttr?.attributionToken || undefined,
          sourcePlatform: pendingAttr?.platform || 'course',
          landingUrl: pendingAttr?.landingUrl || undefined,
        }),
      });

      if (pendingAttr?.code) clearReferralAttribution();
      setAuthToken(result.token);
      const u = result.user;
      const profile: UserProfileData = {
        id: u.id,
        name: u.name,
        email: u.email,
        role: 'student',
      };
      setIsAuthenticated(true);
      setCurrentUser(profile);
      setRole('student');
      localStorage.setItem('skyrovix_auth', 'true');
      localStorage.setItem('skyrovix_user', JSON.stringify(profile));
      localStorage.setItem('skyrovix_role', 'student');

      setEnrolledCourses([]);
      setCompletedLessons({});
      setUserXP(Number(u.xp || 100));
      setStreakDays(1);
      setNotes([]);
      setBookmarks([]);

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed.' };
    }
  };

  const logout = async () => {
    try {
      if (getAuthToken()) {
        await apiFetch('/auth/signout', { method: 'POST' });
      }
    } catch {
      // Ignore network errors on signout
    }
    setAuthToken(null);
    localStorage.removeItem('skyrovix_auth');
    localStorage.removeItem('skyrovix_user');
    localStorage.removeItem('skyrovix_role');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setEnrolledCourses([]);
    setCompletedLessons({});
    setUserXP(0);
    setStreakDays(0);
    setNotes([]);
    setBookmarks([]);
    setRole('student');
    setCurrentView('home');
  };

  const navigateToCourseDetails = (courseId: string) => {
    setSelectedCourseId(courseId);
    setCurrentView('course-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToDashboard = () => {
    if (!isAuthenticated) {
      setCurrentView('home');
      return;
    }
    setCurrentView('user-dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToAdmin = (_subtab: string = 'overview', forceAdmin = false) => {
    const hasAdminSession =
      forceAdmin ||
      (isAuthenticated && role === 'admin') ||
      (Boolean(getAuthToken()) && localStorage.getItem('skyrovix_role') === 'admin');
    if (!hasAdminSession) {
      setCurrentView('home');
      return;
    }
    // Single Centralized Admin Panel lives on skyrovix.in/admin (or localhost:3005/admin locally)
    void navigateToCrossDomain(getAdminPortalUrl(), '');
  };

  return (
    <PlatformContext.Provider
      value={{
        role,
        setRole,
        isAuthenticated,
        setIsAuthenticated,
        currentUser,
        setCurrentUser,
        updateUserProfile,
        login,
        register,
        logout,
        currentView,
        setCurrentView,
        selectedCourseId,
        setSelectedCourseId,
        selectedLessonId,
        setSelectedLessonId,
        videoCourses,
        textCourses,
        addVideoCourse,
        updateVideoCourse,
        addTextCourse,
        updateTextCourse,
        deleteCourse,
        enrolledCourses,
        enrollInCourse,
        completedLessons,
        toggleLessonComplete,
        isLessonCompleted,
        completeEntireCourse,
        isCourseCompleted,
        getCourseProgress,
        passedCourseTests,
        paidCourseCertificates,
        recordCourseTestResult,
        unlockPaidCourseCertificate,
        notes,
        addNote,
        deleteNote,
        bookmarks,
        toggleBookmark,
        isBookmarked,
        userXP,
        addXP,
        streakDays,
        searchQuery,
        setSearchQuery,
        enrollModalCourse,
        openEnrollModal,
        closeEnrollModal,
        globalToastMessage,
        showGlobalToast,
        resetMyLearningData,
        students,
        setStudents,
        updateStudent,
        addStudent,
        deleteStudent,
        navigateToCourseDetails,
        navigateToVideoCourse,
        navigateToTextCourse,
        navigateToDashboard,
        navigateToAdmin
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export const usePlatform = (): PlatformContextType => {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return context;
};

