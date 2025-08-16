import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import SuperAdminDashboard from "@/pages/super-admin-dashboard";
import SchoolAdminDashboard from "@/pages/school-admin-dashboard";
import TeacherDashboard from "@/pages/teacher-dashboard";
import StudentDashboard from "@/pages/student-dashboard";
import QuizInterface from "@/pages/quiz-interface";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#1565C0]"></div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route component={NotFound} />
        </>
      ) : (
        <>
          <Route path="/" component={() => {
            switch (user?.role) {
              case 'super_admin':
                return <SuperAdminDashboard />;
              case 'school_admin':
                return <SchoolAdminDashboard />;
              case 'teacher':
                return <TeacherDashboard />;
              case 'student':
                return <StudentDashboard />;
              default:
                return <Landing />;
            }
          }} />
          <Route path="/quiz/:quizId" component={({ params }) => (
            <QuizInterface quizId={params.quizId} />
          )} />
          <Route component={NotFound} />
        </>
      )}
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
