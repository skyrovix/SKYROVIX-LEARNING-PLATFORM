import skLogoOfficial from '../images/sk-logo-official.png';

export const SKYROVIX_INSTRUCTOR = {
  name: 'Skyrovix Team',
  role: 'Skyrovix Curriculum & Technical Team',
  avatar: skLogoOfficial,
  bio: 'Official curriculum engineered by the senior engineering and curriculum architecture team at Skyrovix Engineering Academy.'
};

export interface VideoChapter {
  title: string;
  time: string;
  timeSeconds: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ResourceLink {
  title: string;
  url: string;
  type: 'github' | 'pdf' | 'doc' | 'link';
}

export interface VideoLesson {
  id: string;
  title: string;
  subModule?: string;
  duration: string;
  durationSeconds: number;
  videoUrl: string; // YouTube URL (watch, youtu.be, shorts, live, or embed)
  summary: string;
  chapters: VideoChapter[];
  notes: string;
  transcript: string;
  resources: ResourceLink[];
  quiz?: QuizQuestion;
}

export interface SubModuleItem {
  id: string;
  title: string;
  duration?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  duration: string;
  subModules?: SubModuleItem[];
  lessons: VideoLesson[];
}

export interface VideoCourse {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  videoFormatType?: 'practical' | 'theoretical';
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  rating: number;
  reviewsCount: number;
  enrolledCount: number;
  totalDuration: string;
  totalLectures: number;
  accentColor: string;
  badge: string;
  isFree?: boolean;
  price?: string;
  originalPrice?: string;
  certificateFee?: number;
  instructor: {
    name: string;
    role: string;
    avatar: string;
    bio: string;
  };
  thumbnail: string;
  description: string;
  learningOutcomes: string[];
  prerequisites: string[];
  modules: CourseModule[];
}

export function getVideoCertificateFee(course?: Partial<VideoCourse> | null): number {
  if (!course) return 49;
  if (typeof course.certificateFee === 'number' && course.certificateFee >= 0) {
    return course.certificateFee;
  }
  return course.videoFormatType === 'theoretical' ? 49 : 199;
}

export const VIDEO_COURSES: VideoCourse[] = [
  {
    id: 'vid-html-theoretical',
    slug: 'html-theoretical-course',
    title: 'HTML5 Theoretical Foundations & Web Architecture',
    subtitle: 'Complete theoretical mastery of HTML5 semantics, DOM structure, accessibility, forms, and browser rendering — pass the 20-question test (60%+) to earn your MSME certificate.',
    category: 'Frontend',
    videoFormatType: 'theoretical',
    level: 'Beginner',
    rating: 4.9,
    reviewsCount: 340,
    enrolledCount: 1280,
    totalDuration: '45m',
    totalLectures: 1,
    accentColor: '#4F46E5',
    badge: 'THEORETICAL • ₹49',
    isFree: false,
    price: '₹49',
    originalPrice: '₹499',
    certificateFee: 0,
    instructor: SKYROVIX_INSTRUCTOR,
    thumbnail: 'https://img.youtube.com/vi/f2PKcELJWVQ/hqdefault.jpg',
    description:
      'A complete theoretical HTML5 masterclass explaining how browsers parse HTML, semantic tags, accessibility (ARIA & alt), forms, metadata, and modern web standards. Enroll for ₹49, watch at least 50% of the lecture to mark complete, and pass the 20-question certification test (60%+ required) to earn your official MSME-accredited certificate.',
    learningOutcomes: [
      'Understand HTML5 DOCTYPE, document tree (DOM), and browser Standards Mode',
      'Master semantic HTML5 elements (<main>, <article>, <section>, <nav>) for SEO & accessibility',
      'Learn form methods (GET vs POST), input validation types, and label associations',
      'Pass the 20-question HTML Theoretical Final Assessment (60%+ required) for certification',
    ],
    prerequisites: ['No prior coding experience required'],
    modules: [
      {
        id: 'html-th-mod-1',
        title: 'Module 1: HTML5 Complete Theoretical Masterclass',
        duration: '45m',
        subModules: [
          { id: 'html-th-sub-1', title: 'Full Theoretical Lecture', duration: '45m' },
        ],
        lessons: [
          {
            id: 'html-th-les-1',
            title: '1. HTML5 Complete Theoretical Masterclass',
            subModule: 'Full Theoretical Lecture',
            duration: '45:00',
            durationSeconds: 2700,
            videoUrl: 'https://youtu.be/f2PKcELJWVQ?si=ETVQ5Pix73xi0FXk',
            summary: 'Complete HTML5 theoretical walkthrough: DOCTYPE, <head> metadata, UTF-8, semantic landmarks, forms (GET/POST), block vs inline, script defer, SVG vs Canvas, and accessibility.',
            chapters: [
              { title: 'Introduction & HTML5 Standards', time: '00:00', timeSeconds: 0 },
              { title: 'Document Structure & Head Metadata', time: '12:00', timeSeconds: 720 },
              { title: 'Semantic Tags, Forms & Accessibility', time: '28:00', timeSeconds: 1680 },
            ],
            notes: 'Watch at least 50% of this video lecture to unlock "Mark as Complete", then take the 20-question certification test (60% pass mark) to claim your MSME certificate.',
            transcript: '',
            resources: [],
          },
        ],
      },
    ],
  },
];
