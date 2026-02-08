// import { supabase } from './supabase';
// import { MOCK_COURSES, MOCK_USERS } from '../constants';
// import { ProgressStatus } from '../types';

// // Hardcoded data from db.ts (since it was private in the class)
// const localReviews = {
//   'c1': [
//     { id: 'r1', userId: 'u3', userName: 'John Learner', rating: 5, text: 'This React course is mind-blowing! The patterns are explained so clearly.', date: '2023-11-20' },
//     { id: 'r2', userId: 'u5', userName: 'Alex Rivera', rating: 4, text: 'Great content, although I wish the quiz was a bit harder!', date: '2023-11-22' }
//   ]
// };

// const localEnrollments = [
//   {
//     userId: 'u3',
//     courseId: 'c1',
//     enrolledDate: '2023-10-01',
//     startDate: '2023-10-02',
//     timeSpent: 45,
//     completionPercentage: 20,
//     status: ProgressStatus.IN_PROGRESS,
//     completedLessons: ['l1'],
//     quizAttempts: {},
//   }
// ];

// const seedData = async () => {
//   console.log('Starting seed...');

//   // 1. Users
//   console.log('Seeding Users...');
//   for (const user of MOCK_USERS) {
//     const { error } = await supabase.from('users').upsert({
//       id: user.id,
//       email: user.email,
//       role: user.role,
//       points: user.points,
//       // Fallback for name if it differs in your User type
//       full_name: (user as any).name || (user as any).fullName || user.email.split('@')[0], 
//     });
//     if (error) console.error(`Error inserting user ${user.id}:`, error.message);
//   }

//   // 2. Courses
//   console.log('Seeding Courses...');
//   for (const course of MOCK_COURSES) {
//     const { error } = await supabase.from('courses').upsert({
//       id: course.id,
//       title: course.title,
//       description: course.description,
//       instructor_id: course.instructorId,
//       lessons: course.lessons, // JSONB column handles the array/object structure
//       visibility: (course as any).visibility || 'PUBLIC',
//       access_rules: (course as any).accessRules || null,
//     });
//     if (error) console.error(`Error inserting course ${course.id}:`, error.message);
//   }

//   // 3. Enrollments
//   console.log('Seeding Enrollments...');
//   for (const enrollment of localEnrollments) {
//     const { error } = await supabase.from('enrollments').upsert({
//       user_id: enrollment.userId,
//       course_id: enrollment.courseId,
//       enrolled_date: enrollment.enrolledDate,
//       start_date: enrollment.startDate,
//       time_spent: enrollment.timeSpent,
//       completion_percentage: enrollment.completionPercentage,
//       status: enrollment.status,
//       completed_lessons: enrollment.completedLessons,
//       quiz_attempts: enrollment.quizAttempts,
//     });
//     if (error) console.error(`Error inserting enrollment for user ${enrollment.userId}:`, error.message);
//   }

//   // 4. Reviews
//   console.log('Seeding Reviews...');
//   for (const courseId in localReviews) {
//     const reviews = localReviews[courseId as keyof typeof localReviews];
//     for (const review of reviews) {
//       const { error } = await supabase.from('reviews').upsert({
//         id: review.id,
//         course_id: courseId,
//         user_id: review.userId,
//         user_name: review.userName,
//         rating: review.rating,
//         text: review.text,
//         date: review.date,
//       });
//       if (error) console.error(`Error inserting review ${review.id}:`, error.message);
//     }
//   }

//   console.log('Seed completed!');
// };

// seedData();

import { supabase } from './supabase';
import { ProgressStatus } from '../types';

/* 🔹 USERS (includes instructor) */
const USERS = [
  {
    id: 'u1',
    email: 'instructor@learnsphere.com',
    role: 'INSTRUCTOR',
    points: 0,
    full_name: 'React Instructor'
  },
  {
    id: 'u3',
    email: 'student1@mail.com',
    role: 'STUDENT',
    points: 120,
    full_name: 'John Learner'
  }
];

/* 🔹 COURSES (instructor_id exists now) */
const COURSES = [
  {
    id: 'c1',
    title: 'React Mastery',
    description: 'Learn React from scratch',
    instructor_id: 'u1',
    lessons: [{ id: 'l1', title: 'Intro to React' }]
  }
];

/* 🔹 ENROLLMENTS */
const ENROLLMENTS = [
  {
    user_id: 'u3',
    course_id: 'c1',
    time_spent: 45,
    completion_percentage: 20,
    status: ProgressStatus.IN_PROGRESS,
    completed_lessons: ['l1'],
    quiz_attempts: {}
  }
];

/* 🔹 REVIEWS */
const REVIEWS = [
  {
    id: 'r1',
    course_id: 'c1',
    user_id: 'u3',
    user_name: 'John Learner',
    rating: 5,
    text: 'Amazing course!',
    date: '2023-11-20'
  }
];

async function seed() {
  console.log('🌱 Seeding started...');

  await supabase.from('users').upsert(USERS);
  await supabase.from('courses').upsert(COURSES);
  await supabase.from('enrollments').upsert(ENROLLMENTS);
  await supabase.from('reviews').upsert(REVIEWS);

  console.log('✅ Seeding completed!');
}

seed();

