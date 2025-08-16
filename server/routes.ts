import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertSchoolSchema, 
  insertSubjectSchema, 
  insertGradeSchema, 
  insertQuestionSchema, 
  insertQuizSchema,
  insertQuizAttemptSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // If user is not authenticated, return null instead of error
      if (!req.isAuthenticated() || !req.user) {
        return res.json(null);
      }
      
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      // Auto-approve users for demo purposes
      if (user && !user.isApproved) {
        await storage.updateUserApproval(userId, true);
        const updatedUser = await storage.getUser(userId);
        return res.json(updatedUser);
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Role switching for demo purposes
  app.post('/api/auth/switch-role', async (req: any, res) => {
    try {
      if (!req.isAuthenticated() || !req.user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const { role } = req.body;
      const validRoles = ['super_admin', 'school_admin', 'teacher', 'student'];
      
      if (!validRoles.includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      
      const userId = req.user.claims.sub;
      await storage.updateUserApproval(userId, true, role);
      const updatedUser = await storage.getUser(userId);
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Error switching role:", error);
      res.status(500).json({ message: "Failed to switch role" });
    }
  });

  // School routes
  app.get('/api/schools', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'super_admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      const schools = await storage.getSchools();
      res.json(schools);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch schools" });
    }
  });

  app.post('/api/schools', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'super_admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      const validatedData = insertSchoolSchema.parse(req.body);
      const school = await storage.createSchool(validatedData);
      res.json(school);
    } catch (error) {
      res.status(500).json({ message: "Failed to create school" });
    }
  });

  // User management routes
  app.get('/api/users/:schoolId', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      const { schoolId } = req.params;
      
      if (user?.role === 'super_admin' || user?.schoolId === schoolId) {
        const users = await storage.getUsersBySchool(schoolId);
        res.json(users);
      } else {
        res.status(403).json({ message: "Access denied" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.patch('/api/users/:userId/status', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'super_admin' && user?.role !== 'school_admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const { userId } = req.params;
      const { isActive, isApproved } = req.body;
      
      const updatedUser = await storage.updateUserStatus(userId, isActive, isApproved);
      res.json(updatedUser);
    } catch (error) {
      res.status(500).json({ message: "Failed to update user status" });
    }
  });

  // Subject routes
  app.get('/api/subjects/:schoolId', isAuthenticated, async (req: any, res) => {
    try {
      const { schoolId } = req.params;
      const subjects = await storage.getSubjectsBySchool(schoolId);
      res.json(subjects);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.post('/api/subjects', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'school_admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const validatedData = insertSubjectSchema.parse(req.body);
      const subject = await storage.createSubject(validatedData);
      res.json(subject);
    } catch (error) {
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  // Grade routes
  app.get('/api/grades/:schoolId', isAuthenticated, async (req: any, res) => {
    try {
      const { schoolId } = req.params;
      const grades = await storage.getGradesBySchool(schoolId);
      res.json(grades);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch grades" });
    }
  });

  app.post('/api/grades', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'school_admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const validatedData = insertGradeSchema.parse(req.body);
      const grade = await storage.createGrade(validatedData);
      res.json(grade);
    } catch (error) {
      res.status(500).json({ message: "Failed to create grade" });
    }
  });

  // Question routes
  app.get('/api/questions/school/:schoolId', isAuthenticated, async (req: any, res) => {
    try {
      const { schoolId } = req.params;
      const questions = await storage.getQuestionsBySchool(schoolId);
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.get('/api/questions/oxford', isAuthenticated, async (req: any, res) => {
    try {
      const questions = await storage.getOxfordQuestions();
      res.json(questions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch Oxford questions" });
    }
  });

  app.post('/api/questions', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'teacher') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const validatedData = insertQuestionSchema.parse({
        ...req.body,
        createdBy: user.id,
        schoolId: user.schoolId,
      });
      
      const question = await storage.createQuestion(validatedData);
      res.json(question);
    } catch (error) {
      res.status(500).json({ message: "Failed to create question" });
    }
  });

  app.patch('/api/questions/:questionId/status', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'school_admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const { questionId } = req.params;
      const { status } = req.body;
      
      const question = await storage.updateQuestionStatus(questionId, status, user.id);
      res.json(question);
    } catch (error) {
      res.status(500).json({ message: "Failed to update question status" });
    }
  });

  // Quiz routes
  app.get('/api/quizzes/teacher/:teacherId', isAuthenticated, async (req: any, res) => {
    try {
      const { teacherId } = req.params;
      const quizzes = await storage.getQuizzesByTeacher(teacherId);
      res.json(quizzes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teacher quizzes" });
    }
  });

  app.get('/api/quizzes/student/:studentId', isAuthenticated, async (req: any, res) => {
    try {
      const { studentId } = req.params;
      const quizzes = await storage.getQuizzesByStudent(studentId);
      res.json(quizzes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student quizzes" });
    }
  });

  app.get('/api/quiz/:quizId', isAuthenticated, async (req: any, res) => {
    try {
      const { quizId } = req.params;
      const quiz = await storage.getQuizWithQuestions(quizId);
      res.json(quiz);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch quiz" });
    }
  });

  app.post('/api/quizzes', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'teacher') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const validatedData = insertQuizSchema.parse({
        ...req.body,
        createdBy: user.id,
        schoolId: user.schoolId,
      });
      
      const quiz = await storage.createQuiz(validatedData);
      res.json(quiz);
    } catch (error) {
      res.status(500).json({ message: "Failed to create quiz" });
    }
  });

  // Quiz attempt routes
  app.post('/api/quiz-attempts', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'student') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const validatedData = insertQuizAttemptSchema.parse({
        ...req.body,
        studentId: user.id,
      });
      
      const attempt = await storage.createQuizAttempt(validatedData);
      res.json(attempt);
    } catch (error) {
      res.status(500).json({ message: "Failed to create quiz attempt" });
    }
  });

  app.patch('/api/quiz-attempts/:attemptId', isAuthenticated, async (req: any, res) => {
    try {
      const { attemptId } = req.params;
      const attempt = await storage.updateQuizAttempt(attemptId, req.body);
      res.json(attempt);
    } catch (error) {
      res.status(500).json({ message: "Failed to update quiz attempt" });
    }
  });

  app.get('/api/quiz-attempts/student/:studentId', isAuthenticated, async (req: any, res) => {
    try {
      const { studentId } = req.params;
      const attempts = await storage.getQuizAttemptsByStudent(studentId);
      res.json(attempts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch quiz attempts" });
    }
  });

  // Analytics routes
  app.get('/api/analytics/school/:schoolId', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      const { schoolId } = req.params;
      
      if (user?.role === 'super_admin' || user?.schoolId === schoolId) {
        const analytics = await storage.getSchoolAnalytics(schoolId);
        res.json(analytics);
      } else {
        res.status(403).json({ message: "Access denied" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch school analytics" });
    }
  });

  app.get('/api/analytics/teacher/:teacherId', isAuthenticated, async (req: any, res) => {
    try {
      const { teacherId } = req.params;
      const analytics = await storage.getTeacherAnalytics(teacherId);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch teacher analytics" });
    }
  });

  app.get('/api/analytics/student/:studentId', isAuthenticated, async (req: any, res) => {
    try {
      const { studentId } = req.params;
      const analytics = await storage.getStudentAnalytics(studentId);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch student analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
