import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import DashboardLayout from "@/components/dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  Home, 
  BookOpen, 
  Trophy, 
  BarChart3, 
  Settings,
  ClipboardList,
  Target,
  Clock,
  Award,
  Play
} from "lucide-react";

const navigation = [
  { name: 'Dashboard', icon: Home, href: '/', current: true },
  { name: 'My Quizzes', icon: ClipboardList, href: '/quizzes', current: false },
  { name: 'Practice', icon: Target, href: '/practice', current: false },
  { name: 'Leaderboard', icon: Trophy, href: '/leaderboard', current: false },
  { name: 'Progress', icon: BarChart3, href: '/progress', current: false },
  { name: 'Settings', icon: Settings, href: '/settings', current: false },
];

export default function StudentDashboard() {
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

  // Fetch student's quizzes
  const { data: quizzes, isLoading: quizzesLoading } = useQuery({
    queryKey: ["/api/quizzes/student", user?.id],
    enabled: isAuthenticated && user?.role === 'student' && !!user?.id,
    retry: false,
  });

  // Fetch student analytics
  const { data: analytics } = useQuery({
    queryKey: ["/api/analytics/student", user?.id],
    enabled: isAuthenticated && user?.role === 'student' && !!user?.id,
    retry: false,
  });

  // Handle unauthorized access
  useEffect(() => {
    if (user && user.role !== 'student') {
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

  if (!isAuthenticated || user?.role !== 'student') {
    return null;
  }

  const pendingQuizzes = quizzes?.filter((quiz: any) => 
    !analytics?.completedQuizzes?.includes(quiz.id)
  ) || [];

  return (
    <DashboardLayout
      title="Student Dashboard"
      subtitle={`Welcome back, ${user?.firstName || 'Student'}`}
      navigation={navigation}
    >
      <div className="space-y-6" data-testid="student-dashboard">
        {/* Welcome Header */}
        <Card className="bg-gradient-to-r from-[#F57C00] to-orange-600 text-white" data-testid="card-welcome">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-semibold mb-2" data-testid="text-welcome-title">
                  Welcome back, {user?.firstName}!
                </h3>
                <p className="text-orange-100">Ready to take your next quiz and improve your scores?</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-orange-200">Pending Quizzes</p>
                <p className="text-3xl font-bold" data-testid="text-pending-quiz-count">
                  {pendingQuizzes.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card data-testid="card-total-attempts">
            <CardContent className="p-6">
              <div className="flex items-center">
                <ClipboardList className="text-[#1565C0] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Total Attempts</p>
                  <p className="text-2xl font-bold text-[#1565C0]" data-testid="text-total-attempts">
                    {analytics?.totalAttempts || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-completed-quizzes">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Target className="text-[#2E7D32] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-[#2E7D32]" data-testid="text-completed-quizzes">
                    {analytics?.completedQuizzes || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-score">
            <CardContent className="p-6">
              <div className="flex items-center">
                <BarChart3 className="text-[#F57C00] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Avg. Score</p>
                  <p className="text-2xl font-bold text-[#F57C00]" data-testid="text-avg-score">
                    {analytics?.averageScore ? `${Math.round(analytics.averageScore)}%` : "0%"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-badges-earned">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Award className="text-purple-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Badges Earned</p>
                  <p className="text-2xl font-bold text-purple-600" data-testid="text-badges-earned">7</p>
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
                data-testid="button-take-quiz"
              >
                <Play className="mb-2" size={24} />
                Take Quiz
              </Button>
              <Button 
                className="bg-[#F57C00] hover:bg-orange-600 text-white p-4 h-auto flex-col"
                data-testid="button-practice-mode"
              >
                <Target className="mb-2" size={24} />
                Practice Mode
              </Button>
              <Button 
                className="bg-[#1565C0] hover:bg-blue-700 text-white p-4 h-auto flex-col"
                data-testid="button-view-leaderboard"
              >
                <Trophy className="mb-2" size={24} />
                Leaderboard
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Assigned Quizzes */}
        <Card data-testid="card-assigned-quizzes">
          <CardHeader>
            <CardTitle>Assigned Quizzes</CardTitle>
          </CardHeader>
          <CardContent>
            {quizzesLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1565C0]"></div>
              </div>
            ) : quizzes && quizzes.length > 0 ? (
              <div className="space-y-4">
                {quizzes.slice(0, 5).map((quiz: any, index: number) => {
                  const isCompleted = analytics?.completedQuizzes?.includes(quiz.id);
                  const dueDate = quiz.dueAt ? new Date(quiz.dueAt) : null;
                  const isOverdue = dueDate && dueDate < new Date();
                  
                  return (
                    <div 
                      key={quiz.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                      data-testid={`quiz-item-${index}`}
                    >
                      <div className="flex-1">
                        <h6 className="font-medium" data-testid={`text-quiz-title-${index}`}>{quiz.title}</h6>
                        <p className="text-sm text-gray-600">
                          {quiz.totalQuestions} questions • {quiz.timeLimit ? `${quiz.timeLimit} min` : 'No time limit'}
                        </p>
                        {dueDate && (
                          <p className={`text-xs ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                            Due: {dueDate.toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        {isCompleted ? (
                          <Badge className="bg-green-100 text-green-800" data-testid={`badge-completed-${index}`}>
                            Completed
                          </Badge>
                        ) : isOverdue ? (
                          <Badge variant="destructive" data-testid={`badge-overdue-${index}`}>
                            Overdue
                          </Badge>
                        ) : (
                          <Badge className="bg-yellow-100 text-yellow-800" data-testid={`badge-pending-${index}`}>
                            Pending
                          </Badge>
                        )}
                        <Button 
                          variant={isCompleted ? "outline" : "default"}
                          size="sm" 
                          data-testid={`button-quiz-action-${index}`}
                        >
                          {isCompleted ? "Review" : "Start"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
                {quizzes.length > 5 && (
                  <Button variant="outline" className="w-full" data-testid="button-view-all-quizzes">
                    View All Quizzes ({quizzes.length})
                  </Button>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500" data-testid="empty-quizzes">
                <ClipboardList className="mx-auto mb-4 text-gray-400" size={48} />
                <p>No quizzes assigned yet.</p>
                <p className="text-sm">Check back later for new assignments!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Progress Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Chart */}
          <Card data-testid="card-performance-chart">
            <CardHeader>
              <CardTitle>Performance Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Mathematics</span>
                    <span className="text-sm font-medium">92%</span>
                  </div>
                  <Progress value={92} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Physics</span>
                    <span className="text-sm font-medium">87%</span>
                  </div>
                  <Progress value={87} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Chemistry</span>
                    <span className="text-sm font-medium">78%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm">Biology</span>
                    <span className="text-sm font-medium">85%</span>
                  </div>
                  <Progress value={85} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card data-testid="card-achievements">
            <CardHeader>
              <CardTitle>Recent Achievements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg" data-testid="achievement-0">
                  <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center">
                    🏆
                  </div>
                  <div>
                    <p className="font-medium">Perfect Score!</p>
                    <p className="text-sm text-gray-600">Scored 100% in Mathematics Quiz</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg" data-testid="achievement-1">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    🎯
                  </div>
                  <div>
                    <p className="font-medium">Quick Learner</p>
                    <p className="text-sm text-gray-600">Completed 5 quizzes this week</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg" data-testid="achievement-2">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                    ⚡
                  </div>
                  <div>
                    <p className="font-medium">Speed Demon</p>
                    <p className="text-sm text-gray-600">Completed quiz in record time</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
