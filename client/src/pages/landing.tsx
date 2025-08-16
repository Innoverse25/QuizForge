import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, School, Users, Trophy, Database, Puzzle, BarChart3, Building2 } from "lucide-react";

const userRoles = [
  {
    title: "Super Admin",
    subtitle: "Oxford - Full platform control",
    icon: "👑",
    color: "from-purple-50 to-purple-100 border-purple-200",
    buttonColor: "bg-purple-600 hover:bg-purple-700",
    iconBg: "bg-purple-600",
    features: ["Manage all schools", "Approve accounts", "Global analytics"]
  },
  {
    title: "School Admin", 
    subtitle: "Manage your institution",
    icon: "🏫",
    color: "from-blue-50 to-blue-100 border-blue-200",
    buttonColor: "bg-[#1565C0] hover:bg-blue-700",
    iconBg: "bg-[#1565C0]",
    features: ["Create user accounts", "Content management", "School oversight"]
  },
  {
    title: "Teacher",
    subtitle: "Create and manage quizzes", 
    icon: "👩‍🏫",
    color: "from-green-50 to-green-100 border-green-200",
    buttonColor: "bg-[#2E7D32] hover:bg-green-700",
    iconBg: "bg-[#2E7D32]",
    features: ["Question creation", "Quiz generation", "Student tracking"]
  },
  {
    title: "Student",
    subtitle: "Take quizzes and track progress",
    icon: "👨‍🎓", 
    color: "from-orange-50 to-orange-100 border-orange-200",
    buttonColor: "bg-[#F57C00] hover:bg-orange-600",
    iconBg: "bg-[#F57C00]",
    features: ["Attempt quizzes", "View results", "Leaderboards"]
  }
];

const features = [
  {
    title: "Multi-Role Access",
    description: "Four distinct user roles with tailored permissions and dashboard views for optimal workflow management.",
    icon: Users,
    color: "bg-[#1565C0]",
    features: ["Role-based authentication", "Customized interfaces", "Secure access control"]
  },
  {
    title: "Question Bank Management", 
    description: "Isolated school question banks plus access to Oxford's global repository with approval workflows.",
    icon: Database,
    color: "bg-[#2E7D32]",
    features: ["Custom school banks", "Oxford global access", "Quality control system"]
  },
  {
    title: "Advanced Quiz Creation",
    description: "Multiple question types with difficulty levels, timing controls, and flexible quiz generation options.",
    icon: Puzzle,
    color: "bg-[#F57C00]",
    features: ["6 question types", "Difficulty distribution", "Timed assessments"]
  },
  {
    title: "Analytics & Reporting",
    description: "Comprehensive performance tracking with detailed analytics and exportable reports.",
    icon: BarChart3,
    color: "bg-purple-600",
    features: ["Performance metrics", "Export capabilities", "Trend analysis"]
  },
  {
    title: "Gamification Elements",
    description: "Engaging leaderboards, badges, and achievements to motivate student participation and performance.",
    icon: Trophy,
    color: "bg-red-500",
    features: ["Dynamic leaderboards", "Achievement badges", "Performance milestones"]
  },
  {
    title: "Multi-School Architecture",
    description: "Scalable B2B solution supporting multiple educational institutions with isolated data management.",
    icon: Building2,
    color: "bg-indigo-600",
    features: ["Tenant isolation", "Scalable infrastructure", "Centralized oversight"]
  }
];

export default function Landing() {
  const { isLoading } = useAuth();

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#1565C0]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200" data-testid="header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#1565C0] rounded-lg flex items-center justify-center">
                <GraduationCap className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#1565C0]" data-testid="text-platform-title">Oxford Quiz Platform</h1>
                <p className="text-xs text-gray-500">Educational Excellence</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-600 hover:text-[#1565C0] transition-colors">Features</a>
              <a href="#roles" className="text-gray-600 hover:text-[#1565C0] transition-colors">User Roles</a>
              <Button 
                onClick={handleLogin}
                className="bg-[#1565C0] text-white hover:bg-blue-700"
                data-testid="button-login"
              >
                <span className="mr-2">🔑</span>Login
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#1565C0] to-blue-700 text-white py-20" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight" data-testid="text-hero-title">
                Transform Education with
                <span className="text-yellow-300"> Smart Quiz Platform</span>
              </h2>
              <p className="text-xl mb-8 text-blue-100 leading-relaxed" data-testid="text-hero-description">
                Comprehensive B2B quiz solution for schools with multi-role access, custom question banks, 
                and advanced analytics. Powered by Oxford's educational expertise.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleLogin}
                  className="bg-white text-[#1565C0] hover:bg-gray-100 px-8 py-3 font-semibold"
                  data-testid="button-get-started"
                >
                  <span className="mr-2">🚀</span>Get Started
                </Button>
                <Button 
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white hover:text-[#1565C0] px-8 py-3 font-semibold"
                  data-testid="button-watch-demo"
                >
                  <span className="mr-2">▶️</span>Watch Demo
                </Button>
              </div>
            </div>
            <div className="relative">
              <Card className="transform rotate-3 hover:rotate-0 transition-transform duration-300 shadow-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                    <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-8 bg-[#1565C0] rounded"></div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="h-6 bg-[#2E7D32] rounded"></div>
                      <div className="h-6 bg-[#F57C00] rounded"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-2 bg-gray-200 rounded"></div>
                      <div className="h-2 bg-gray-200 rounded w-5/6"></div>
                      <div className="h-2 bg-gray-200 rounded w-4/6"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Login Section */}
      <section id="login" className="py-16 bg-white" data-testid="login-section">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-access-dashboard-title">Access Your Dashboard</h3>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Select your role to access the appropriate dashboard with tailored features and permissions.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {userRoles.map((role, index) => (
              <Card 
                key={index}
                className={`bg-gradient-to-br ${role.color} hover:shadow-lg transition-all duration-300 cursor-pointer group`}
                data-testid={`card-role-${role.title.toLowerCase().replace(' ', '-')}`}
              >
                <CardContent className="p-6 text-center">
                  <div className={`w-16 h-16 ${role.iconBg} rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform text-2xl`}>
                    {role.icon}
                  </div>
                  <h4 className="text-xl font-semibold text-gray-900 mb-2" data-testid={`text-role-title-${index}`}>{role.title}</h4>
                  <p className="text-sm text-gray-600 mb-4">{role.subtitle}</p>
                  <ul className="text-xs text-gray-500 space-y-1 mb-4">
                    {role.features.map((feature, featureIndex) => (
                      <li key={featureIndex}>• {feature}</li>
                    ))}
                  </ul>
                  <Button 
                    onClick={handleLogin}
                    className={`w-full ${role.buttonColor} text-white transition-colors`}
                    data-testid={`button-login-${role.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <span className="mr-2">🔑</span>Login
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 bg-gray-50" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-gray-900 mb-4" data-testid="text-features-title">Comprehensive Quiz Management</h3>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Advanced features designed for educational institutions with multi-school support and role-based access control.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="bg-white hover:shadow-md transition-shadow" data-testid={`card-feature-${index}`}>
                <CardContent className="p-6">
                  <div className={`w-12 h-12 ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                    <feature.icon className="text-white" size={24} />
                  </div>
                  <h4 className="text-xl font-semibold mb-3" data-testid={`text-feature-title-${index}`}>{feature.title}</h4>
                  <p className="text-gray-600 mb-4">{feature.description}</p>
                  <ul className="text-sm text-gray-500 space-y-1">
                    {feature.features.map((item, itemIndex) => (
                      <li key={itemIndex}>• {item}</li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#212121] text-white py-12" data-testid="footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-[#1565C0] rounded-lg flex items-center justify-center">
                  <GraduationCap className="text-white" size={20} />
                </div>
                <div>
                  <h4 className="text-xl font-bold" data-testid="text-footer-title">Oxford Quiz Platform</h4>
                  <p className="text-gray-400 text-sm">Educational Excellence</p>
                </div>
              </div>
              <p className="text-gray-300 mb-4 max-w-md">
                Transforming education through innovative quiz management solutions. 
                Empowering schools with comprehensive assessment tools and analytics.
              </p>
            </div>

            <div>
              <h5 className="font-semibold mb-4">Platform</h5>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">User Roles</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Documentation</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold mb-4">Support</h5>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Training</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Status</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 Oxford Quiz Platform. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Privacy Policy</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Terms of Service</a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
