
import { UserRole, User, Course, Visibility, AccessRule, LessonType, ProgressStatus } from './types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Admin User', email: 'admin@learnspace.com', role: UserRole.ADMIN, points: 0 },
  { id: 'u2', name: 'Jane Instructor', email: 'jane@learnspace.com', role: UserRole.INSTRUCTOR, points: 0 },
  { id: 'u3', name: 'John Learner', email: 'john@gmail.com', role: UserRole.LEARNER, points: 45 },
];

export const MOCK_COURSES: Course[] = [
  {
    id: 'c1',
    title: 'Advanced React patterns',
    tags: ['React', 'Frontend', 'Advanced'],
    viewsCount: 1240,
    lessonCount: 5,
    totalDuration: '4h 30m',
    isPublished: true,
    imageUrl: 'https://picsum.photos/seed/react/800/450',
    responsibleId: 'u2',
    description: 'Master advanced React concepts including HOCs, Render Props, and custom Hooks.',
    visibility: Visibility.EVERYONE,
    accessRule: AccessRule.OPEN,
    lessons: [
      {
        id: 'l1',
        title: 'Introduction to Patterns',
        type: LessonType.VIDEO,
        contentUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        duration: '15m',
        description: 'An overview of why patterns matter in large scale React apps.',
        attachments: [],
      },
      {
        id: 'l2',
        title: 'High Order Components',
        type: LessonType.DOCUMENT,
        contentUrl: 'hoc-guide.pdf',
        duration: '30m',
        description: 'Learn how to share logic between components using HOCs.',
        attachments: [{ id: 'a1', name: 'Code Snippets', type: 'LINK', url: 'https://github.com' }],
      }
    ],
    quizzes: [
      {
        id: 'q1',
        title: 'React Patterns Basics',
        questions: [
          { id: 'qq1', text: 'What does HOC stand for?', options: ['High Order Component', 'Home Office Center', 'Huge Original Code'], correctOptions: [0] }
        ],
        rewards: { firstTry: 20, secondTry: 10, thirdTry: 5, fourthPlus: 2 }
      }
    ],
  },
  {
    id: 'c2',
    title: 'Modern UI/UX Design',
    tags: ['Design', 'UI', 'UX'],
    viewsCount: 890,
    lessonCount: 8,
    totalDuration: '6h 15m',
    isPublished: true,
    imageUrl: 'https://picsum.photos/seed/design/800/450',
    responsibleId: 'u2',
    description: 'Learn the principles of modern web design and user experience.',
    visibility: Visibility.SIGNED_IN,
    accessRule: AccessRule.PAYMENT,
    price: 49,
    lessons: [],
    quizzes: [],
  },
];

export const BADGES = [
  { name: 'Newbie', minPoints: 20 },
  { name: 'Explorer', minPoints: 40 },
  { name: 'Achiever', minPoints: 60 },
  { name: 'Specialist', minPoints: 80 },
  { name: 'Expert', minPoints: 100 },
  { name: 'Master', minPoints: 120 },
];
