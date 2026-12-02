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

// Preloaded static video courses removed — all video courses are managed dynamically by Admin via YouTube Course Builder.
export const VIDEO_COURSES: VideoCourse[] = [];
