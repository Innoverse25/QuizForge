import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import DashboardLayout from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Home, 
  BookOpen, 
  PlusCircle, 
  BarChart3, 
  Settings,
  ClipboardList,
  Users,
  Percent,
  HelpCircle
} from "lucide-react";

const navigation = [
  { name: 'Dashboard', icon: Home, href: '/', current: true },
  { name: 'Quizzes', icon: ClipboardList, href: '/quizzes', current: false },
  { name: 'Questions', icon: HelpCircle, href: '/questions', current: false },
  { name: 'Students', icon: Users, href: '/students', current: false },
  { name: 'Analytics', icon: BarChart3, href: '/analytics', current: false },
  { name: 'Settings', icon: Settings, href: '/settings', current: false },
];

export default function TeacherDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch teacher's quizzes
  const { data: quizzes, isLoading: quizzesLoading } = useQuery({
    queryKey: ["/api/quizzes/teacher", user?.id],
    enabled: isAuthenticated && user?.role === 'teacher' && !!user?.id,
    retry: false,
  });

  // Fetch teacher analytics
  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics/teacher", user?.id],
    enabled: isAuthenticated && user?.role === 'teacher' && !!user?.id,
    retry: false,
  });

  // Handle unauthorized access
  useEffect(() => {
    if (user && user.role !== 'teacher') {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access this dashboard.",
        variant: "destructive",
      });
    }
  }, [user, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#1565C0]"></div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'teacher') {
    return null;
  }

  return (
    <DashboardLayout
      title="Teacher Dashboard"
      subtitle={`Welcome back, ${user?.firstName || 'Teacher'}`}
      navigation={navigation}
    >
      <div className="space-y-6" data-testid="teacher-dashboard">
        {/* Welcome Header */}
        <Card className="bg-gradient-to-r from-[#1565C0] to-blue-700 text-white" data-testid="card-welcome">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-semibold mb-2" data-testid="text-welcome-title">
                  Welcome back, {user?.firstName}!
                </h3>
                <p className="text-blue-100">Ready to create engaging quizzes for your students?</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-200">Active Quizzes</p>
                <p className="text-3xl font-bold" data-testid="text-active-quiz-count">
                  {quizzes?.filter((quiz: any) => quiz.isActive).length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card data-testid="card-total-quizzes">
            <CardContent className="p-6">
              <div className="flex items-center">
                <ClipboardList className="text-[#1565C0] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Total Quizzes</p>
                  <p className="text-2xl font-bold text-[#1565C0]" data-testid="text-total-quizzes">
                    {analytics?.totalQuizzes || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-students">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="text-[#2E7D32] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Students</p>
                  <p className="text-2xl font-bold text-[#2E7D32]" data-testid="text-student-count">
                    {analytics?.totalStudents || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-score">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Percent className="text-[#F57C00] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Avg. Score</p>
                  <p className="text-2xl font-bold text-[#F57C00]" data-testid="text-avg-score">
                    {analytics?.averageScore ? `${Math.round(analytics.averageScore)}%` : "0%"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-questions">
            <CardContent className="p-6">
              <div className="flex items-center">
                <HelpCircle className="text-purple-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Questions</p>
                  <p className="text-2xl font-bold text-purple-600" data-testid="text-question-count">247</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                className="bg-[#2E7D32] hover:bg-green-700 text-white p-4 h-auto flex-col"
                data-testid="button-create-quiz"
              >
                <PlusCircle className="mb-2" size={24} />
                Create New Quiz
              </Button>
              <Button 
                className="bg-[#F57C00] hover:bg-orange-600 text-white p-4 h-auto flex-col"
                data-testid="button-add-questions"
              >
                <HelpCircle className="mb-2" size={24} />
                Add Questions
              </Button>
              <Button 
                className="bg-[#1565C0] hover:bg-blue-700 text-white p-4 h-auto flex-col"
                data-testid="button-view-analytics"
              >
                <BarChart3 className="mb-2" size={24} />
                View Analytics
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Quizzes */}
        <Card data-testid="card-recent-quizzes">
          <CardHeader>
            <CardTitle>Recent Quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            {quizzesLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1565C0]"></div>
              </div>
            ) : quizzes && quizzes.length > 0 ? (
              <div className="space-y-4">
                {quizzes.slice(0, 5).map((quiz: any, index: number) => (
                  <div 
                    key={quiz.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                    data-testid={`quiz-item-${index}`}
                  >
                    <div>
                      <h6 className="font-medium" data-testid={`text-quiz-title-${index}`}>{quiz.title}</h6>
                      <p className="text-sm text-gray-600">
                        {quiz.totalQuestions} questions • {quiz.totalMarks} marks • {quiz.type}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={quiz.isActive ? "default" : "secondary"}
                        className={quiz.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                        data-testid={`badge-quiz-status-${index}`}
                      >
                        {quiz.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Button variant="ghost" size="sm" data-testid={`button-view-quiz-${index}`}>
                        View
                      </Button>
                    </div>
                  </div>
                ))}
                {quizzes.length > 5 && (
                  <Button variant="outline" className="w-full" data-testid="button-view-all-quizzes">
                    View All Quizzes ({quizzes.length})
                  </Button>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500" data-testid="empty-quizzes">
                <ClipboardList className="mx-auto mb-4 text-gray-400" size={48} />
                <p>No quizzes created yet.</p>
                <p className="text-sm">Create your first quiz to get started!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Questions */}
        <Card data-testid="card-pending-questions">
          <CardHeader>
            <CardTitle>Pending Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-yellow-200 bg-yellow-50 rounded-lg" data-testid="pending-question-0">
                <div>
                  <p className="font-medium">Mathematics - Algebra Basics</p>
                  <p className="text-sm text-gray-600">What is the value of x in 2x + 5 = 17?</p>
                  <p className="text-xs text-yellow-700 mt-1">Submitted 2 days ago</p>
                </div>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  Pending Approval
                </Badge>
              </div>
              <div className="flex items-center justify-between p-4 border border-yellow-200 bg-yellow-50 rounded-lg" data-testid="pending-question-1">
                <div>
                  <p className="font-medium">Physics - Newton's Laws</p>
                  <p className="text-sm text-gray-600">Explain the first law of motion...</p>
                  <p className="text-xs text-yellow-700 mt-1">Submitted 5 days ago</p>
                </div>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  Pending Approval
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
