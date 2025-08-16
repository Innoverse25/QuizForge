import {
  users,
  schools,
  subjects,
  grades,
  questions,
  quizzes,
  quizQuestions,
  quizAssignments,
  quizAttempts,
  studentAssignments,
  teacherAssignments,
  type User,
  type UpsertUser,
  type School,
  type InsertSchool,
  type Subject,
  type InsertSubject,
  type Grade,
  type InsertGrade,
  type Question,
  type InsertQuestion,
  type Quiz,
  type InsertQuiz,
  type QuizAttempt,
  type InsertQuizAttempt,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, count, avg } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserCount(): Promise<number>;
  updateUserApproval(id: string, isApproved: boolean, role?: string): Promise<User>;
  
  // School operations
  getSchools(): Promise<School[]>;
  getSchool(id: string): Promise<School | undefined>;
  createSchool(school: InsertSchool): Promise<School>;
  updateSchool(id: string, school: Partial<InsertSchool>): Promise<School>;
  
  // User management
  getUsersBySchool(schoolId: string): Promise<User[]>;
  getUsersByRole(role: string, schoolId?: string): Promise<User[]>;
  updateUserStatus(id: string, isActive: boolean, isApproved: boolean): Promise<User>;
  
  // Subject operations
  getSubjectsBySchool(schoolId: string): Promise<Subject[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  
  // Grade operations
  getGradesBySchool(schoolId: string): Promise<Grade[]>;
  createGrade(grade: InsertGrade): Promise<Grade>;
  
  // Question operations
  getQuestionsBySchool(schoolId: string): Promise<Question[]>;
  getOxfordQuestions(): Promise<Question[]>;
  createQuestion(question: InsertQuestion): Promise<Question>;
  updateQuestionStatus(id: string, status: string, approvedBy?: string): Promise<Question>;
  
  // Quiz operations
  getQuizzesByTeacher(teacherId: string): Promise<Quiz[]>;
  getQuizzesByStudent(studentId: string): Promise<Quiz[]>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  getQuizWithQuestions(quizId: string): Promise<any>;
  
  // Quiz attempt operations
  createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt>;
  updateQuizAttempt(id: string, attempt: Partial<InsertQuizAttempt>): Promise<QuizAttempt>;
  getQuizAttemptsByStudent(studentId: string): Promise<QuizAttempt[]>;
  
  // Assignment operations
  assignQuizToStudent(quizId: string, studentId: string, assignedBy: string): Promise<void>;
  assignStudentToGrade(studentId: string, gradeId: string, schoolId: string): Promise<void>;
  assignTeacherToSubject(teacherId: string, subjectId: string, gradeId: string, schoolId: string): Promise<void>;
  
  // Analytics operations
  getSchoolAnalytics(schoolId: string): Promise<any>;
  getTeacherAnalytics(teacherId: string): Promise<any>;
  getStudentAnalytics(studentId: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserCount(): Promise<number> {
    const result = await db.select({ count: count() }).from(users);
    return result[0].count;
  }

  async updateUserApproval(id: string, isApproved: boolean, role?: string): Promise<User> {
    const updateData: any = { isApproved };
    if (role) updateData.role = role;
    
    const [user] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // School operations
  async getSchools(): Promise<School[]> {
    return await db.select().from(schools).orderBy(schools.name);
  }

  async getSchool(id: string): Promise<School | undefined> {
    const [school] = await db.select().from(schools).where(eq(schools.id, id));
    return school;
  }

  async createSchool(school: InsertSchool): Promise<School> {
    const [newSchool] = await db.insert(schools).values(school).returning();
    return newSchool;
  }

  async updateSchool(id: string, school: Partial<InsertSchool>): Promise<School> {
    const [updatedSchool] = await db
      .update(schools)
      .set({ ...school, updatedAt: new Date() })
      .where(eq(schools.id, id))
      .returning();
    return updatedSchool;
  }

  // User management
  async getUsersBySchool(schoolId: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.schoolId, schoolId));
  }

  async getUsersByRole(role: string, schoolId?: string): Promise<User[]> {
    if (schoolId) {
      return await db
        .select()
        .from(users)
        .where(and(eq(users.role, role as any), eq(users.schoolId, schoolId)));
    }
    return await db.select().from(users).where(eq(users.role, role as any));
  }

  async updateUserStatus(id: string, isActive: boolean, isApproved: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isActive, isApproved, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Subject operations
  async getSubjectsBySchool(schoolId: string): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.schoolId, schoolId));
  }

  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  // Grade operations
  async getGradesBySchool(schoolId: string): Promise<Grade[]> {
    return await db.select().from(grades).where(eq(grades.schoolId, schoolId));
  }

  async createGrade(grade: InsertGrade): Promise<Grade> {
    const [newGrade] = await db.insert(grades).values(grade).returning();
    return newGrade;
  }

  // Question operations
  async getQuestionsBySchool(schoolId: string): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .where(eq(questions.schoolId, schoolId))
      .orderBy(desc(questions.createdAt));
  }

  async getOxfordQuestions(): Promise<Question[]> {
    return await db
      .select()
      .from(questions)
      .where(eq(questions.schoolId, null as any))
      .orderBy(desc(questions.createdAt));
  }

  async createQuestion(question: InsertQuestion): Promise<Question> {
    const [newQuestion] = await db.insert(questions).values(question).returning();
    return newQuestion;
  }

  async updateQuestionStatus(id: string, status: string, approvedBy?: string): Promise<Question> {
    const [question] = await db
      .update(questions)
      .set({ status: status as any, approvedBy, updatedAt: new Date() })
      .where(eq(questions.id, id))
      .returning();
    return question;
  }

  // Quiz operations
  async getQuizzesByTeacher(teacherId: string): Promise<Quiz[]> {
    return await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.createdBy, teacherId))
      .orderBy(desc(quizzes.createdAt));
  }

  async getQuizzesByStudent(studentId: string): Promise<Quiz[]> {
    return await db
      .select({
        id: quizzes.id,
        title: quizzes.title,
        description: quizzes.description,
        type: quizzes.type,
        timeLimit: quizzes.timeLimit,
        totalQuestions: quizzes.totalQuestions,
        totalMarks: quizzes.totalMarks,
        scheduledAt: quizzes.scheduledAt,
        dueAt: quizzes.dueAt,
        createdAt: quizzes.createdAt,
      })
      .from(quizzes)
      .innerJoin(quizAssignments, eq(quizzes.id, quizAssignments.quizId))
      .where(eq(quizAssignments.studentId, studentId))
      .orderBy(desc(quizzes.createdAt));
  }

  async createQuiz(quiz: InsertQuiz): Promise<Quiz> {
    const [newQuiz] = await db.insert(quizzes).values(quiz).returning();
    return newQuiz;
  }

  async getQuizWithQuestions(quizId: string): Promise<any> {
    const quiz = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.id, quizId))
      .limit(1);

    if (!quiz.length) return null;

    const quizQuestionsList = await db
      .select({
        question: questions,
        order: quizQuestions.order,
        marks: quizQuestions.marks,
      })
      .from(quizQuestions)
      .innerJoin(questions, eq(quizQuestions.questionId, questions.id))
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(quizQuestions.order);

    return {
      ...quiz[0],
      questions: quizQuestionsList,
    };
  }

  // Quiz attempt operations
  async createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt> {
    const [newAttempt] = await db.insert(quizAttempts).values(attempt).returning();
    return newAttempt;
  }

  async updateQuizAttempt(id: string, attempt: Partial<InsertQuizAttempt>): Promise<QuizAttempt> {
    const [updatedAttempt] = await db
      .update(quizAttempts)
      .set(attempt)
      .where(eq(quizAttempts.id, id))
      .returning();
    return updatedAttempt;
  }

  async getQuizAttemptsByStudent(studentId: string): Promise<QuizAttempt[]> {
    return await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.studentId, studentId))
      .orderBy(desc(quizAttempts.startedAt));
  }

  // Assignment operations
  async assignQuizToStudent(quizId: string, studentId: string, assignedBy: string): Promise<void> {
    await db.insert(quizAssignments).values({ quizId, studentId, assignedBy });
  }

  async assignStudentToGrade(studentId: string, gradeId: string, schoolId: string): Promise<void> {
    await db.insert(studentAssignments).values({ studentId, gradeId, schoolId });
  }

  async assignTeacherToSubject(teacherId: string, subjectId: string, gradeId: string, schoolId: string): Promise<void> {
    await db.insert(teacherAssignments).values({ teacherId, subjectId, gradeId, schoolId });
  }

  // Analytics operations
  async getSchoolAnalytics(schoolId: string): Promise<any> {
    const totalUsers = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.schoolId, schoolId));

    const totalQuizzes = await db
      .select({ count: count() })
      .from(quizzes)
      .where(eq(quizzes.schoolId, schoolId));

    const avgScore = await db
      .select({ avg: avg(quizAttempts.percentage) })
      .from(quizAttempts)
      .innerJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
      .where(eq(quizzes.schoolId, schoolId));

    return {
      totalUsers: totalUsers[0]?.count || 0,
      totalQuizzes: totalQuizzes[0]?.count || 0,
      averageScore: avgScore[0]?.avg || 0,
    };
  }

  async getTeacherAnalytics(teacherId: string): Promise<any> {
    const totalQuizzes = await db
      .select({ count: count() })
      .from(quizzes)
      .where(eq(quizzes.createdBy, teacherId));

    const totalStudents = await db
      .select({ count: count() })
      .from(quizAssignments)
      .innerJoin(quizzes, eq(quizAssignments.quizId, quizzes.id))
      .where(eq(quizzes.createdBy, teacherId));

    const avgScore = await db
      .select({ avg: avg(quizAttempts.percentage) })
      .from(quizAttempts)
      .innerJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
      .where(eq(quizzes.createdBy, teacherId));

    return {
      totalQuizzes: totalQuizzes[0]?.count || 0,
      totalStudents: totalStudents[0]?.count || 0,
      averageScore: avgScore[0]?.avg || 0,
    };
  }

  async getStudentAnalytics(studentId: string): Promise<any> {
    const totalAttempts = await db
      .select({ count: count() })
      .from(quizAttempts)
      .where(eq(quizAttempts.studentId, studentId));

    const avgScore = await db
      .select({ avg: avg(quizAttempts.percentage) })
      .from(quizAttempts)
      .where(eq(quizAttempts.studentId, studentId));

    const completedQuizzes = await db
      .select({ count: count() })
      .from(quizAttempts)
      .where(and(eq(quizAttempts.studentId, studentId), eq(quizAttempts.isCompleted, true)));

    return {
      totalAttempts: totalAttempts[0]?.count || 0,
      averageScore: avgScore[0]?.avg || 0,
      completedQuizzes: completedQuizzes[0]?.count || 0,
    };
  }
}

export const storage = new DatabaseStorage();
