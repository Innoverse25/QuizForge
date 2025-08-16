import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import QuizTimer from "@/components/quiz/quiz-timer";
import QuestionTypes from "@/components/quiz/question-types";
import { ChevronLeft, ChevronRight, Flag, Clock, CheckCircle } from "lucide-react";

interface QuizInterfaceProps {
  quizId: string;
}

export default function QuizInterface({ quizId }: QuizInterfaceProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set());
  const [quizStartTime] = useState(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  // Fetch quiz data
  const { data: quiz, isLoading: quizLoading, error } = useQuery({
    queryKey: ["/api/quiz", quizId],
    enabled: isAuthenticated && !!quizId,
    retry: false,
  });

  // Submit quiz attempt mutation
  const submitQuizMutation = useMutation({
    mutationFn: async (attemptData: any) => {
      return await apiRequest("POST", "/api/quiz-attempts", attemptData);
    },
    onSuccess: () => {
      toast({
        title: "Quiz Submitted",
        description: "Your quiz has been submitted successfully!",
      });
      // Redirect to results or dashboard
      window.location.href = "/";
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Submission Failed",
        description: "Failed to submit quiz. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || quizLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#1565C0]"></div>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-red-600 mb-4">Failed to load quiz</p>
            <Button onClick={() => window.location.href = "/"}>
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = quiz.questions?.[currentQuestionIndex];
  const totalQuestions = quiz.questions?.length || 0;
  const progress = totalQuestions > 0 ? ((currentQuestionIndex + 1) / totalQuestions) * 100 : 0;

  const handleAnswerChange = (questionId: string, answer: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleFlag = () => {
    setFlaggedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(currentQuestionIndex)) {
        newSet.delete(currentQuestionIndex);
      } else {
        newSet.add(currentQuestionIndex);
      }
      return newSet;
    });
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);
    
    const timeSpent = Math.floor((new Date().getTime() - quizStartTime.getTime()) / 1000);
    
    const attemptData = {
      quizId: quiz.id,
      answers,
      timeSpent,
      totalMarks: quiz.totalMarks,
      isCompleted: true,
      submittedAt: new Date().toISOString(),
    };

    await submitQuizMutation.mutateAsync(attemptData);
  };

  const handleTimeUp = () => {
    toast({
      title: "Time's Up!",
      description: "Quiz time has expired. Submitting automatically...",
      variant: "destructive",
    });
    handleSubmit();
  };

  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const answeredQuestions = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="quiz-interface">
      {/* Quiz Header */}
      <div className="bg-[#1565C0] text-white p-6" data-testid="quiz-header">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold" data-testid="text-quiz-title">{quiz.title}</h1>
              <p className="text-blue-200" data-testid="text-quiz-progress">
                Question {currentQuestionIndex + 1} of {totalQuestions}
              </p>
            </div>
            <div className="text-right">
              {quiz.timeLimit && (
                <div className="mb-2">
                  <p className="text-sm text-blue-200">Time Remaining</p>
                  <QuizTimer 
                    duration={quiz.timeLimit * 60} 
                    onTimeUp={handleTimeUp}
                    data-testid="quiz-timer"
                  />
                </div>
              )}
              <div className="flex items-center space-x-2">
                <CheckCircle size={16} />
                <span className="text-sm">
                  {answeredQuestions}/{totalQuestions} Answered
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-gray-200 h-2">
        <Progress value={progress} className="h-2" data-testid="quiz-progress-bar" />
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-6">
        <Card className="mb-6" data-testid="question-card">
          <CardContent className="p-8">
            {currentQuestion && (
              <div>
                <div className="flex items-start mb-6">
                  <span className="bg-[#1565C0] text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold mr-4 mt-1">
                    {currentQuestionIndex + 1}
                  </span>
                  <div className="flex-1">
                    <div className="mb-4">
                      <h2 className="text-lg font-semibold mb-2" data-testid="text-question-text">
                        {currentQuestion.question.text}
                      </h2>
                      <div className="flex items-center space-x-2">
                        <Badge 
                          className={`${
                            currentQuestion.question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                            currentQuestion.question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}
                        >
                          {currentQuestion.question.difficulty}
                        </Badge>
                        <Badge className="bg-blue-100 text-blue-800">
                          {currentQuestion.question.type}
                        </Badge>
                        <Badge className="bg-gray-100 text-gray-800">
                          {currentQuestion.marks} {currentQuestion.marks === 1 ? 'mark' : 'marks'}
                        </Badge>
                      </div>
                    </div>

                    <QuestionTypes
                      question={currentQuestion.question}
                      value={answers[currentQuestion.question.id]}
                      onChange={(answer) => handleAnswerChange(currentQuestion.question.id, answer)}
                      data-testid="question-component"
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            data-testid="button-previous"
          >
            <ChevronLeft size={16} className="mr-2" />
            Previous
          </Button>

          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={handleFlag}
              className={flaggedQuestions.has(currentQuestionIndex) ? "bg-yellow-100 text-yellow-800" : ""}
              data-testid="button-flag"
            >
              <Flag size={16} className="mr-2" />
              {flaggedQuestions.has(currentQuestionIndex) ? "Unflag" : "Flag for Review"}
            </Button>

            {isLastQuestion ? (
              <Button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700 text-white"
                data-testid="button-submit"
              >
                {isSubmitting ? "Submitting..." : "Submit Quiz"}
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                className="bg-[#1565C0] hover:bg-blue-700 text-white"
                data-testid="button-next"
              >
                Next
                <ChevronRight size={16} className="ml-2" />
              </Button>
            )}
          </div>
        </div>

        {/* Question Navigator */}
        <Card className="mt-6" data-testid="question-navigator">
          <CardHeader>
            <h3 className="text-sm font-semibold">Question Navigator</h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-10 gap-2">
              {Array.from({ length: totalQuestions }, (_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuestionIndex(index)}
                  className={`w-8 h-8 rounded text-sm font-medium transition-colors ${
                    index === currentQuestionIndex
                      ? 'bg-[#1565C0] text-white'
                      : answers[quiz.questions[index]?.question?.id]
                      ? 'bg-green-100 text-green-800'
                      : flaggedQuestions.has(index)
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  data-testid={`question-nav-${index}`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-center space-x-6 mt-4 text-xs text-gray-600">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-[#1565C0] rounded mr-2"></div>
                Current
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-100 border border-green-300 rounded mr-2"></div>
                Answered
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-100 border border-yellow-300 rounded mr-2"></div>
                Flagged
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-gray-100 border border-gray-300 rounded mr-2"></div>
                Not Visited
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
