import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Enums
export const userRoleEnum = pgEnum('user_role', ['super_admin', 'school_admin', 'teacher', 'student']);
export const questionTypeEnum = pgEnum('question_type', ['mcq', 'true_false', 'fill_blank', 'drag_drop', 'ranking', 'matching']);
export const difficultyEnum = pgEnum('difficulty', ['easy', 'medium', 'hard']);
export const quizTypeEnum = pgEnum('quiz_type', ['weekly', 'monthly', 'half_yearly', 'final_exam', 'other']);
export const questionStatusEnum = pgEnum('question_status', ['pending', 'approved', 'rejected']);

// Users table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").notNull(),
  schoolId: varchar("school_id"),
  isActive: boolean("is_active").default(true),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Schools table
export const schools = pgTable("schools", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  address: text("address"),
  contactEmail: varchar("contact_email"),
  contactPhone: varchar("contact_phone"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subjects table
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  schoolId: varchar("school_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Grades/Levels table
export const grades = pgTable("grades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  schoolId: varchar("school_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Books table
export const books = pgTable("books", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  subjectId: varchar("subject_id").notNull(),
  gradeId: varchar("grade_id").notNull(),
  schoolId: varchar("school_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Questions table
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  text: text("text").notNull(),
  type: questionTypeEnum("type").notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  options: jsonb("options"), // For MCQ, matching pairs, etc.
  correctAnswer: jsonb("correct_answer").notNull(),
  explanation: text("explanation"),
  sloTag: varchar("slo_tag"), // Student Learning Outcome
  subjectId: varchar("subject_id").notNull(),
  gradeId: varchar("grade_id").notNull(),
  bookId: varchar("book_id"),
  schoolId: varchar("school_id"), // null for Oxford global questions
  createdBy: varchar("created_by").notNull(),
  status: questionStatusEnum("status").default('pending'),
  approvedBy: varchar("approved_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Quizzes table
export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  type: quizTypeEnum("type").notNull(),
  subjectId: varchar("subject_id").notNull(),
  gradeId: varchar("grade_id").notNull(),
  schoolId: varchar("school_id").notNull(),
  createdBy: varchar("created_by").notNull(),
  isMarked: boolean("is_marked").default(true),
  timeLimit: integer("time_limit"), // in minutes
  totalQuestions: integer("total_questions").notNull(),
  totalMarks: integer("total_marks").notNull(),
  scheduledAt: timestamp("scheduled_at"),
  dueAt: timestamp("due_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Quiz Questions junction table
export const quizQuestions = pgTable("quiz_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quizId: varchar("quiz_id").notNull(),
  questionId: varchar("question_id").notNull(),
  order: integer("order").notNull(),
  marks: integer("marks").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Quiz Assignments table
export const quizAssignments = pgTable("quiz_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quizId: varchar("quiz_id").notNull(),
  studentId: varchar("student_id").notNull(),
  assignedBy: varchar("assigned_by").notNull(),
  assignedAt: timestamp("assigned_at").defaultNow(),
});

// Quiz Attempts table
export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quizId: varchar("quiz_id").notNull(),
  studentId: varchar("student_id").notNull(),
  answers: jsonb("answers").notNull(), // student's answers
  score: integer("score"),
  totalMarks: integer("total_marks").notNull(),
  percentage: integer("percentage"),
  timeSpent: integer("time_spent"), // in seconds
  isCompleted: boolean("is_completed").default(false),
  submittedAt: timestamp("submitted_at"),
  startedAt: timestamp("started_at").defaultNow(),
});

// Student Assignments (teacher-student, subject-grade assignments)
export const studentAssignments = pgTable("student_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull(),
  gradeId: varchar("grade_id").notNull(),
  schoolId: varchar("school_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Teacher Assignments (teacher-subject assignments)
export const teacherAssignments = pgTable("teacher_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherId: varchar("teacher_id").notNull(),
  subjectId: varchar("subject_id").notNull(),
  gradeId: varchar("grade_id").notNull(),
  schoolId: varchar("school_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// User Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  school: one(schools, {
    fields: [users.schoolId],
    references: [schools.id],
  }),
  createdQuestions: many(questions),
  createdQuizzes: many(quizzes),
  quizAttempts: many(quizAttempts),
  studentAssignments: many(studentAssignments),
  teacherAssignments: many(teacherAssignments),
}));

// Schools Relations
export const schoolsRelations = relations(schools, ({ many }) => ({
  users: many(users),
  subjects: many(subjects),
  grades: many(grades),
  books: many(books),
  questions: many(questions),
  quizzes: many(quizzes),
}));

// Subjects Relations
export const subjectsRelations = relations(subjects, ({ one, many }) => ({
  school: one(schools, {
    fields: [subjects.schoolId],
    references: [schools.id],
  }),
  books: many(books),
  questions: many(questions),
  quizzes: many(quizzes),
}));

// Questions Relations
export const questionsRelations = relations(questions, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [questions.subjectId],
    references: [subjects.id],
  }),
  grade: one(grades, {
    fields: [questions.gradeId],
    references: [grades.id],
  }),
  book: one(books, {
    fields: [questions.bookId],
    references: [books.id],
  }),
  school: one(schools, {
    fields: [questions.schoolId],
    references: [schools.id],
  }),
  creator: one(users, {
    fields: [questions.createdBy],
    references: [users.id],
  }),
  quizQuestions: many(quizQuestions),
}));

// Quizzes Relations
export const quizzesRelations = relations(quizzes, ({ one, many }) => ({
  subject: one(subjects, {
    fields: [quizzes.subjectId],
    references: [subjects.id],
  }),
  grade: one(grades, {
    fields: [quizzes.gradeId],
    references: [grades.id],
  }),
  school: one(schools, {
    fields: [quizzes.schoolId],
    references: [schools.id],
  }),
  creator: one(users, {
    fields: [quizzes.createdBy],
    references: [users.id],
  }),
  quizQuestions: many(quizQuestions),
  assignments: many(quizAssignments),
  attempts: many(quizAttempts),
}));

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSchoolSchema = createInsertSchema(schools).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
});

export const insertGradeSchema = createInsertSchema(grades).omit({
  id: true,
  createdAt: true,
});

export const insertQuestionSchema = createInsertSchema(questions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuizSchema = createInsertSchema(quizzes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({
  id: true,
  startedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type School = typeof schools.$inferSelect;
export type InsertSchool = z.infer<typeof insertSchoolSchema>;
export type Subject = typeof subjects.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Grade = typeof grades.$inferSelect;
export type InsertGrade = z.infer<typeof insertGradeSchema>;
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Quiz = typeof quizzes.$inferSelect;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
