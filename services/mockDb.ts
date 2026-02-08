
import { Course, User, Enrollment, ProgressStatus, UserRole } from '../types';
import { MOCK_USERS, MOCK_COURSES } from '../constants';

class MockDB {
  private users: User[] = [...MOCK_USERS];
  private courses: Course[] = [...MOCK_COURSES];
  private enrollments: Enrollment[] = [];
  private currentUser: User | null = null;

  constructor() {
    // Initial enrollments for testing
    this.enrollments.push({
      userId: 'u3',
      courseId: 'c1',
      enrolledDate: '2023-10-01',
      startDate: '2023-10-02',
      timeSpent: 45,
      completionPercentage: 20,
      status: ProgressStatus.IN_PROGRESS,
      completedLessons: ['l1'],
      quizAttempts: {},
    });
  }

  // Auth
  login(email: string, role: UserRole): User | null {
    const user = this.users.find(u => u.email === email && u.role === role);
    if (user) this.currentUser = user;
    return user || null;
  }

  getCurrentUser() { return this.currentUser; }
  logout() { this.currentUser = null; }

  // Courses
  getCourses() { return [...this.courses]; }
  getCourseById(id: string) { return this.courses.find(c => c.id === id); }
  
  saveCourse(course: Course) {
    const index = this.courses.findIndex(c => c.id === course.id);
    if (index >= 0) {
      this.courses[index] = course;
    } else {
      this.courses.push(course);
    }
    return course;
  }

  deleteCourse(id: string) {
    this.courses = this.courses.filter(c => c.id !== id);
  }

  // Enrollment & Reporting
  getEnrollments() { return [...this.enrollments]; }
  
  getEnrollment(userId: string, courseId: string) {
    return this.enrollments.find(e => e.userId === userId && e.courseId === courseId);
  }

  enroll(userId: string, courseId: string) {
    const existing = this.getEnrollment(userId, courseId);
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
    this.enrollments.push(enrollment);
    return enrollment;
  }

  updateProgress(enrollment: Enrollment) {
    const idx = this.enrollments.findIndex(e => e.userId === enrollment.userId && e.courseId === enrollment.courseId);
    if (idx >= 0) this.enrollments[idx] = enrollment;
  }

  // Users
  getInstructors() { return this.users.filter(u => u.role === UserRole.INSTRUCTOR || u.role === UserRole.ADMIN); }
  
  updateUserPoints(userId: string, points: number) {
    const user = this.users.find(u => u.id === userId);
    if (user) user.points += points;
  }
}

export const db = new MockDB();
