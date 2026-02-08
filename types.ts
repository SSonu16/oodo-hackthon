
export enum UserRole {
  ADMIN = 'ADMIN',
  INSTRUCTOR = 'INSTRUCTOR',
  LEARNER = 'LEARNER'
}

export enum LessonType {
  VIDEO = 'VIDEO',
  DOCUMENT = 'DOCUMENT',
  IMAGE = 'IMAGE',
  QUIZ = 'QUIZ'
}

export enum AccessRule {
  OPEN = 'OPEN',
  INVITATION = 'INVITATION',
  PAYMENT = 'PAYMENT'
}

export enum Visibility {
  EVERYONE = 'EVERYONE',
  SIGNED_IN = 'SIGNED_IN'
}

export enum ProgressStatus {
  YET_TO_START = 'Yet to Start',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  points: number;
  avatar?: string;
}

export interface Attachment {
  id: string;
  name: string;
  type: 'FILE' | 'LINK';
  url: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  contentUrl?: string;
  duration?: string;
  description: string;
  responsibleId?: string;
  allowDownload?: boolean;
  attachments: Attachment[];
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctOptions: number[];
}

export interface QuizReward {
  firstTry: number;
  secondTry: number;
  thirdTry: number;
  fourthPlus: number;
}

export interface Quiz {
  id: string;
  title: string;
  questions: QuizQuestion[];
  rewards: QuizReward;
}

export interface Course {
  id: string;
  title: string;
  tags: string[];
  viewsCount: number;
  lessonCount: number;
  totalDuration: string;
  isPublished: boolean;
  imageUrl?: string;
  website?: string;
  responsibleId: string;
  description: string;
  visibility: Visibility;
  accessRule: AccessRule;
  price?: number;
  lessons: Lesson[];
  quizzes: Quiz[];
}

export interface Enrollment {
  userId: string;
  courseId: string;
  enrolledDate: string;
  startDate?: string;
  completedDate?: string;
  timeSpent: number; // in minutes
  completionPercentage: number;
  status: ProgressStatus;
  completedLessons: string[]; // lesson IDs
  quizAttempts: Record<string, number>; // quizId -> attempt count
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  avatar?: string;
  rating: number;
  text: string;
  date: string;
}
