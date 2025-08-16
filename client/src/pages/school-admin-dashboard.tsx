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
  Users, 
  BookOpen, 
  BarChart3, 
  Settings,
  UserPlus,
  School,
  GraduationCap,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";

const navigation = [
  { name: 'Dashboard', icon: Home, href: '/', current: true },
  { name: 'Users', icon: Users, href: '/users', current: false },
  { name: 'Content', icon: BookOpen, href: '/content', current: false },
  { name: 'Subjects', icon: GraduationCap, href: '/subjects', current: false },
  { name: 'Analytics', icon: BarChart3, href: '/analytics', current: false },
  { name: 'Settings', icon: Settings, href: '/settings', current: false },
];

export default function SchoolAdminDashboard() {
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

  // Fetch school users
  const { data: schoolUsers, isLoading: usersLoading } = useQuery({
    queryKey: ["/api/users", user?.schoolId],
    enabled: isAuthenticated && user?.role === 'school_admin' && !!user?.schoolId,
    retry: false,
  });

  // Fetch school subjects
  const { data: subjects } = useQuery({
    queryKey: ["/api/subjects", user?.schoolId],
    enabled: isAuthenticated && user?.role === 'school_admin' && !!user?.schoolId,
    retry: false,
  });

  // Fetch school grades
  const { data: grades } = useQuery({
    queryKey: ["/api/grades", user?.schoolId],
    enabled: isAuthenticated && user?.role === 'school_admin' && !!user?.schoolId,
    retry: false,
  });

  // Fetch school questions
  const { data: questions } = useQuery({
    queryKey: ["/api/questions/school", user?.schoolId],
    enabled: isAuthenticated && user?.role === 'school_admin' && !!user?.schoolId,
    retry: false,
  });

  // Handle unauthorized access
  useEffect(() => {
    if (user && user.role !== 'school_admin') {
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

  if (!isAuthenticated || user?.role !== 'school_admin') {
    return null;
  }

  const pendingQuestions = questions?.filter((q: any) => q.status === 'pending') || [];
  const teachers = schoolUsers?.filter((u: any) => u.role === 'teacher') || [];
  const students = schoolUsers?.filter((u: any) => u.role === 'student') || [];

  return (
    <DashboardLayout
      title="School Admin Dashboard"
      subtitle={`Managing ${user?.schoolId || 'Your School'}`}
      navigation={navigation}
    >
      <div className="space-y-6" data-testid="school-admin-dashboard">
        {/* Welcome Header */}
        <Card className="bg-gradient-to-r from-[#1565C0] to-blue-700 text-white" data-testid="card-welcome">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-semibold mb-2" data-testid="text-welcome-title">
                  Welcome back, {user?.firstName}!
                </h3>
                <p className="text-blue-100">Manage your school's quiz platform and oversee educational excellence.</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-200">Pending Approvals</p>
                <p className="text-3xl font-bold" data-testid="text-pending-approvals">
                  {pendingQuestions.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card data-testid="card-total-teachers">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="text-[#2E7D32] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Teachers</p>
                  <p className="text-2xl font-bold text-[#2E7D32]" data-testid="text-teacher-count">
                    {teachers.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-students">
            <CardContent className="p-6">
              <div className="flex items-center">
                <GraduationCap className="text-[#1565C0] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Students</p>
                  <p className="text-2xl font-bold text-[#1565C0]" data-testid="text-student-count">
                    {students.length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-subjects">
            <CardContent className="p-6">
              <div className="flex items-center">
                <BookOpen className="text-[#F57C00] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Subjects</p>
                  <p className="text-2xl font-bold text-[#F57C00]" data-testid="text-subject-count">
                    {subjects?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-questions">
            <CardContent className="p-6">
              <div className="flex items-center">
                <School className="text-purple-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Questions</p>
                  <p className="text-2xl font-bold text-purple-600" data-testid="text-question-count">
                    {questions?.length || 0}
                  </p>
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
                data-testid="button-create-user"
              >
                <UserPlus className="mb-2" size={24} />
                Create User Account
              </Button>
              <Button 
                className="bg-[#F57C00] hover:bg-orange-600 text-white p-4 h-auto flex-col"
                data-testid="button-manage-content"
              >
                <BookOpen className="mb-2" size={24} />
                Manage Content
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

        {/* Pending Question Approvals */}
        <Card data-testid="card-pending-questions">
          <CardHeader>
            <CardTitle>Pending Question Approvals</CardTitle>
          </CardHeader>
          <CardContent>
            {pendingQuestions.length > 0 ? (
              <div className="space-y-4">
                {pendingQuestions.slice(0, 5).map((question: any, index: number) => (
                  <div 
                    key={question.id}
                    className="flex items-center justify-between p-4 border border-yellow-200 bg-yellow-50 rounded-lg"
                    data-testid={`pending-question-${index}`}
                  >
                    <div className="flex-1">
                      <p className="font-medium" data-testid={`text-question-text-${index}`}>
                        {question.text.length > 80 ? `${question.text.substring(0, 80)}...` : question.text}
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Badge className="bg-blue-100 text-blue-800">
                          {question.type}
                        </Badge>
                        <Badge className="bg-gray-100 text-gray-800">
                          {question.difficulty}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        Submitted {new Date(question.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button 
                        size="sm" 
                        className="bg-green-600 hover:bg-green-700 text-white"
                        data-testid={`button-approve-${index}`}
                      >
                        <CheckCircle size={16} className="mr-1" />
                        Approve
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        data-testid={`button-reject-${index}`}
                      >
                        <XCircle size={16} className="mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
                {pendingQuestions.length > 5 && (
                  <Button variant="outline" className="w-full" data-testid="button-view-all-pending">
                    View All Pending Questions ({pendingQuestions.length})
                  </Button>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500" data-testid="empty-pending-questions">
                <CheckCircle className="mx-auto mb-4 text-gray-400" size={48} />
                <p>No pending questions to review.</p>
                <p className="text-sm">All submissions are up to date!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Users */}
        <Card data-testid="card-recent-users">
          <CardHeader>
            <CardTitle>Recent Users</CardTitle>
          </CardHeader>
          <CardContent>
            {usersLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1565C0]"></div>
              </div>
            ) : schoolUsers && schoolUsers.length > 0 ? (
              <div className="space-y-4">
                {schoolUsers.slice(0, 5).map((user: any, index: number) => (
                  <div 
                    key={user.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                    data-testid={`user-item-${index}`}
                  >
                    <div>
                      <h6 className="font-medium" data-testid={`text-user-name-${index}`}>
                        {user.firstName} {user.lastName}
                      </h6>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <Badge 
                        className={`mt-1 ${
                          user.role === 'teacher' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                        }`}
                      >
                        {user.role === 'teacher' ? 'Teacher' : 'Student'}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={user.isApproved ? "default" : "secondary"}
                        className={user.isApproved ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
                        data-testid={`badge-user-status-${index}`}
                      >
                        {user.isApproved ? "Approved" : "Pending"}
                      </Badge>
                      <Button variant="ghost" size="sm" data-testid={`button-view-user-${index}`}>
                        View
                      </Button>
                    </div>
                  </div>
                ))}
                {schoolUsers.length > 5 && (
                  <Button variant="outline" className="w-full" data-testid="button-view-all-users">
                    View All Users ({schoolUsers.length})
                  </Button>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500" data-testid="empty-users">
                <Users className="mx-auto mb-4 text-gray-400" size={48} />
                <p>No users registered yet.</p>
                <p className="text-sm">Create the first user account to get started!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
