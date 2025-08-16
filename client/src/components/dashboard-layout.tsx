import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { 
  GraduationCap, 
  LogOut, 
  Menu, 
  X,
  Home,
  Users,
  BookOpen,
  BarChart3,
  Settings,
  HelpCircle,
  UserCheck
} from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  navigation: Array<{
    name: string;
    icon: React.ComponentType<{ size?: number }>;
    href: string;
    current?: boolean;
  }>;
}

export default function DashboardLayout({ children, title, subtitle, navigation }: DashboardLayoutProps) {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const queryClient = useQueryClient();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const roleSwitchMutation = useMutation({
    mutationFn: async (role: string) => {
      return await apiRequest('/api/auth/switch-role', {
        method: 'POST',
        body: { role }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      window.location.reload(); // Refresh to show the new dashboard
    }
  });

  const getUserInitials = (firstName?: string, lastName?: string) => {
    if (!firstName && !lastName) return "U";
    return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
  };

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'super_admin': return 'bg-purple-100 text-purple-800';
      case 'school_admin': return 'bg-blue-100 text-blue-800';
      case 'teacher': return 'bg-green-100 text-green-800';
      case 'student': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleDisplayName = (role?: string) => {
    switch (role) {
      case 'super_admin': return 'Super Admin';
      case 'school_admin': return 'School Admin';
      case 'teacher': return 'Teacher';
      case 'student': return 'Student';
      default: return 'User';
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="dashboard-layout">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-[#1565C0] rounded-lg flex items-center justify-center">
              <GraduationCap className="text-white" size={18} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#1565C0]" data-testid="text-sidebar-title">Oxford Quiz</h1>
              <p className="text-xs text-gray-500">Platform</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
            data-testid="button-close-sidebar"
          >
            <X size={20} />
          </Button>
        </div>

        {/* User Profile Section */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={user?.profileImageUrl} alt="Profile" />
              <AvatarFallback className="bg-[#1565C0] text-white">
                {getUserInitials(user?.firstName, user?.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate" data-testid="text-user-name">
                {user?.firstName} {user?.lastName}
              </p>
              <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getRoleBadgeColor(user?.role)}`}>
                {getRoleDisplayName(user?.role)}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navigation.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                item.current
                  ? 'bg-[#1565C0] text-white'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
              data-testid={`link-nav-${item.name.toLowerCase().replace(' ', '-')}`}
            >
              <item.icon size={20} className="mr-3" />
              {item.name}
            </a>
          ))}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-200">
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-600 hover:text-gray-900"
            data-testid="button-help"
          >
            <HelpCircle size={20} className="mr-3" />
            Help & Support
          </Button>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            data-testid="button-logout"
          >
            <LogOut size={20} className="mr-3" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b border-gray-200" data-testid="dashboard-header">
          <div className="flex items-center justify-between h-16 px-6">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden mr-4"
                onClick={() => setSidebarOpen(true)}
                data-testid="button-open-sidebar"
              >
                <Menu size={20} />
              </Button>
              <div>
                <h2 className="text-2xl font-bold text-gray-900" data-testid="text-page-title">{title}</h2>
                {subtitle && <p className="text-sm text-gray-600">{subtitle}</p>}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* Role Switcher for Demo */}
              <div className="flex items-center space-x-2">
                <UserCheck size={16} className="text-gray-500" />
                <Select 
                  value={user?.role} 
                  onValueChange={(role) => roleSwitchMutation.mutate(role)}
                  disabled={roleSwitchMutation.isPending}
                >
                  <SelectTrigger className="w-40 h-8 text-xs" data-testid="select-role">
                    <SelectValue placeholder="Switch role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="super_admin">Super Admin</SelectItem>
                    <SelectItem value="school_admin">School Admin</SelectItem>
                    <SelectItem value="teacher">Teacher</SelectItem>
                    <SelectItem value="student">Student</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button variant="ghost" size="sm" data-testid="button-settings">
                <Settings size={20} />
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-6" data-testid="dashboard-main">
          {children}
        </main>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          data-testid="sidebar-overlay"
        />
      )}
    </div>
  );
}
