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
  School, 
  BarChart3, 
  Settings,
  Building2,
  TrendingUp,
  UserCheck,
  BookOpen
} from "lucide-react";

const navigation = [
  { name: 'Dashboard', icon: Home, href: '/', current: true },
  { name: 'Schools', icon: School, href: '/schools', current: false },
  { name: 'Users', icon: Users, href: '/users', current: false },
  { name: 'Analytics', icon: BarChart3, href: '/analytics', current: false },
  { name: 'Settings', icon: Settings, href: '/settings', current: false },
];

export default function SuperAdminDashboard() {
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

  // Fetch schools data
  const { data: schools, isLoading: schoolsLoading } = useQuery({
    queryKey: ["/api/schools"],
    enabled: isAuthenticated && user?.role === 'super_admin',
    retry: false,
  });

  // Handle unauthorized access
  useEffect(() => {
    if (user && user.role !== 'super_admin') {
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

  if (!isAuthenticated || user?.role !== 'super_admin') {
    return null;
  }

  return (
    <DashboardLayout
      title="Super Admin Dashboard"
      subtitle="Oxford Global Management"
      navigation={navigation}
    >
      <div className="space-y-6" data-testid="super-admin-dashboard">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card data-testid="card-total-schools">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Building2 className="text-[#1565C0] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Total Schools</p>
                  <p className="text-2xl font-bold text-[#1565C0]" data-testid="text-school-count">
                    {schools?.length || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-active-users">
            <CardContent className="p-6">
              <div className="flex items-center">
                <UserCheck className="text-[#2E7D32] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold text-[#2E7D32]" data-testid="text-active-users">1,247</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-total-quizzes">
            <CardContent className="p-6">
              <div className="flex items-center">
                <BookOpen className="text-[#F57C00] mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Total Quizzes</p>
                  <p className="text-2xl font-bold text-[#F57C00]" data-testid="text-quiz-count">8,934</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-performance">
            <CardContent className="p-6">
              <div className="flex items-center">
                <TrendingUp className="text-purple-600 mr-3" size={24} />
                <div>
                  <p className="text-sm text-gray-600">Avg Performance</p>
                  <p className="text-2xl font-bold text-purple-600" data-testid="text-avg-performance">87.3%</p>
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
                className="bg-[#1565C0] hover:bg-blue-700 text-white p-4 h-auto flex-col"
                data-testid="button-create-school"
              >
                <School className="mb-2" size={24} />
                Create New School
              </Button>
              <Button 
                className="bg-[#2E7D32] hover:bg-green-700 text-white p-4 h-auto flex-col"
                data-testid="button-approve-users"
              >
                <UserCheck className="mb-2" size={24} />
                Approve Users
              </Button>
              <Button 
                className="bg-[#F57C00] hover:bg-orange-600 text-white p-4 h-auto flex-col"
                data-testid="button-view-analytics"
              >
                <BarChart3 className="mb-2" size={24} />
                View Analytics
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Schools Overview */}
        <Card data-testid="card-schools-overview">
          <CardHeader>
            <CardTitle>Schools Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {schoolsLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1565C0]"></div>
              </div>
            ) : schools && schools.length > 0 ? (
              <div className="space-y-4">
                {schools.slice(0, 5).map((school: any, index: number) => (
                  <div 
                    key={school.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
                    data-testid={`school-item-${index}`}
                  >
                    <div>
                      <h6 className="font-medium" data-testid={`text-school-name-${index}`}>{school.name}</h6>
                      <p className="text-sm text-gray-600">{school.contactEmail}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={school.isActive ? "default" : "secondary"}
                        className={school.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                        data-testid={`badge-school-status-${index}`}
                      >
                        {school.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Button variant="ghost" size="sm" data-testid={`button-view-school-${index}`}>
                        View
                      </Button>
                    </div>
                  </div>
                ))}
                {schools.length > 5 && (
                  <Button variant="outline" className="w-full" data-testid="button-view-all-schools">
                    View All Schools ({schools.length})
                  </Button>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500" data-testid="empty-schools">
                No schools registered yet.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card data-testid="card-recent-activity">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg" data-testid="activity-item-0">
                <div className="w-2 h-2 bg-[#1565C0] rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">New school registration</p>
                  <p className="text-xs text-gray-600">Westminster Academy requested access • 2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg" data-testid="activity-item-1">
                <div className="w-2 h-2 bg-[#2E7D32] rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">User approved</p>
                  <p className="text-xs text-gray-600">15 teacher accounts approved for St. Mary's School • 4 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 bg-orange-50 rounded-lg" data-testid="activity-item-2">
                <div className="w-2 h-2 bg-[#F57C00] rounded-full mt-2"></div>
                <div>
                  <p className="text-sm font-medium">System update</p>
                  <p className="text-xs text-gray-600">Quiz analytics module updated • 1 day ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
