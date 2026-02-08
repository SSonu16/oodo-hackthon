import { supabase } from './supabase';
import { Course, User, Enrollment, ProgressStatus, UserRole, Lesson, Quiz, Visibility, AccessRule, Review } from '../types';
import { MOCK_COURSES, MOCK_USERS } from '../constants';

class DatabaseService {
  private localCourses: Course[] = [...MOCK_COURSES];
  private localUsers: User[] = [...MOCK_USERS];
  private localReviews: Record<string, Review[]> = {
    'c1': [
      { id: 'r1', userId: 'u3', userName: 'John Learner', rating: 5, text: 'This React course is mind-blowing! The patterns are explained so clearly.', date: '2023-11-20' },
      { id: 'r2', userId: 'u5', userName: 'Alex Rivera', rating: 4, text: 'Great content, although I wish the quiz was a bit harder!', date: '2023-11-22' }
    ]
  };
  private localEnrollments: Enrollment[] = [
    {
      userId: 'u3',
      courseId: 'c1',
      enrolledDate: '2023-10-01',
      startDate: '2023-10-02',
      timeSpent: 45,
      completionPercentage: 20,
      status: ProgressStatus.IN_PROGRESS,
      completedLessons: ['l1'],
      quizAttempts: {},
    }
  ];
  private currentUser: User | null = null;

  // AUTH
  async login(email: string, role: UserRole): Promise<User | null> {
    const user = this.localUsers.find(u => u.email === email && u.role === role);
    if (user) this.currentUser = user;
    return user || null;
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  async logout() {
    this.currentUser = null;
  }

  // COURSES
  async getCourses(): Promise<Course[]> {
    const { data, error } = await supabase.from('courses').select('*');
    
    if (data && !error) {
      if (data.length > 0) {
        this.localCourses = data.map((row: any) => ({
          id: row.id,
          title: row.title,
          description: row.description,
          responsibleId: row.instructor_id,
          lessons: row.lessons || [],
          quizzes: row.quizzes || [],
          visibility: row.visibility,
          accessRule: row.access_rules,
          tags: row.tags || [],
          viewsCount: row.views_count || 0,
          lessonCount: (row.lessons || []).length,
          totalDuration: row.total_duration || '0m',
          isPublished: true,
          imageUrl: row.image_url,
          price: row.price,
          website: row.website
        }));
      }
    }
    return [...this.localCourses];
  }

  async getCourseById(id: string): Promise<Course | null> {
    return this.localCourses.find(c => c.id === id) || null;
  }
  
  async saveCourse(course: Course): Promise<Course> {
    const courseToSave = { ...course, id: course.id || `c${Date.now()}` };
    
    const idx = this.localCourses.findIndex(c => c.id === courseToSave.id);
    if (idx >= 0) {
      this.localCourses[idx] = courseToSave;
    } else {
      this.localCourses.push(courseToSave);
    }

    await supabase.from('courses').upsert({
      id: courseToSave.id,
      title: courseToSave.title,
      description: courseToSave.description,
      instructor_id: courseToSave.responsibleId,
      lessons: courseToSave.lessons,
      quizzes: courseToSave.quizzes,
      visibility: courseToSave.visibility,
      access_rules: courseToSave.accessRule,
      tags: courseToSave.tags,
      image_url: courseToSave.imageUrl,
      views_count: courseToSave.viewsCount,
      total_duration: courseToSave.totalDuration,
      price: courseToSave.price
    });

    return courseToSave;
  }

  async deleteCourse(id: string) {
    this.localCourses = this.localCourses.filter(c => c.id !== id);
    await supabase.from('courses').delete().eq('id', id);
  }

  // REVIEWS
  async getReviews(courseId: string): Promise<Review[]> {
    return this.localReviews[courseId] || [];
  }

  async addReview(courseId: string, review: Omit<Review, 'id' | 'date'>): Promise<Review> {
    const newReview: Review = {
      ...review,
      id: `rev${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    if (!this.localReviews[courseId]) this.localReviews[courseId] = [];
    this.localReviews[courseId].push(newReview);
    return newReview;
  }

  // ENROLLMENT & PROGRESS
  async getEnrollments(): Promise<Enrollment[]> {
    const { data, error } = await supabase.from('enrollments').select('*');
    
    if (data && !error) {
      if (data.length > 0) {
        this.localEnrollments = data.map((row: any) => ({
          userId: row.user_id,
          courseId: row.course_id,
          enrolledDate: row.enrolled_date,
          startDate: row.start_date,
          timeSpent: row.time_spent,
          completionPercentage: row.completion_percentage,
          status: row.status,
          completedLessons: row.completed_lessons || [],
          quizAttempts: row.quiz_attempts || {},
        }));
      }
    }
    return [...this.localEnrollments];
  }
  
  async getEnrollment(userId: string, courseId: string): Promise<Enrollment | null> {
    const { data, error } = await supabase.from('enrollments')
      .select('*')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .maybeSingle();

    if (data && !error) {
      return {
        userId: data.user_id,
        courseId: data.course_id,
        enrolledDate: data.enrolled_date,
        startDate: data.start_date,
        timeSpent: data.time_spent,
        completionPercentage: data.completion_percentage,
        status: data.status,
        completedLessons: data.completed_lessons || [],
        quizAttempts: data.quiz_attempts || {},
      };
    }
    return null;
  }

  async enroll(userId: string, courseId: string): Promise<Enrollment> {
    const existing = await this.getEnrollment(userId, courseId);
    if (existing) return existing;

    const enrollment: Enrollment = {
      userId,
      courseId,
      enrolledDate: new Date().toISOString().split('T')[0],
      timeSpent: 0,
      completionPercentage: 0,
      status: ProgressStatus.YET_TO_START,
      completedLessons: [],
      quizAttempts: {},
    };
    this.localEnrollments.push(enrollment);

    await supabase.from('enrollments').insert({
      user_id: userId,
      course_id: courseId,
      enrolled_date: enrollment.enrolledDate,
      start_date: enrollment.startDate,
      time_spent: enrollment.timeSpent,
      completion_percentage: enrollment.completionPercentage,
      status: enrollment.status,
      completed_lessons: enrollment.completedLessons,
      quiz_attempts: enrollment.quizAttempts
    });

    return enrollment;
  }

  async updateProgress(enrollment: Enrollment) {
    const idx = this.localEnrollments.findIndex(e => e.userId === enrollment.userId && e.courseId === enrollment.courseId);
    if (idx >= 0) this.localEnrollments[idx] = { ...enrollment };

    await supabase.from('enrollments').update({
      time_spent: enrollment.timeSpent,
      completion_percentage: enrollment.completionPercentage,
      status: enrollment.status,
      completed_lessons: enrollment.completedLessons,
      quiz_attempts: enrollment.quizAttempts,
      start_date: enrollment.startDate
    }).match({ user_id: enrollment.userId, course_id: enrollment.courseId });
  }

  // USERS & GAMIFICATION
  async getInstructors(): Promise<User[]> {
    return this.localUsers.filter(u => u.role === UserRole.INSTRUCTOR || u.role === UserRole.ADMIN);
  }

  async getUsers(): Promise<User[]> {
      return [...this.localUsers];
  }
  
  async updateUserPoints(userId: string, pointsToAdd: number) {
    const user = this.localUsers.find(u => u.id === userId);
    if (user) {
      user.points += pointsToAdd;
      if (this.currentUser?.id === userId) {
          this.currentUser.points = user.points;
      }
    }
  }
}

export const db = new DatabaseService();
