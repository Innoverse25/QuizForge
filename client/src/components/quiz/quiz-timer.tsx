import { useState, useEffect } from "react";
import { Clock, AlertCircle } from "lucide-react";

interface QuizTimerProps {
  duration: number; // in seconds
  onTimeUp: () => void;
  className?: string;
}

export default function QuizTimer({ duration, onTimeUp, className = "" }: QuizTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isWarning, setIsWarning] = useState(false);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - 1;
        
        // Set warning when 5 minutes (300 seconds) or less remain
        if (newTime <= 300 && !isWarning) {
          setIsWarning(true);
        }
        
        return newTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeUp, isWarning]);

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerColor = (): string => {
    if (timeLeft <= 60) return 'text-red-300'; // Last minute - red
    if (timeLeft <= 300) return 'text-yellow-300'; // Last 5 minutes - yellow
    return 'text-white'; // Normal - white
  };

  const getBackgroundColor = (): string => {
    if (timeLeft <= 60) return 'bg-red-600';
    if (timeLeft <= 300) return 'bg-yellow-600';
    return 'bg-transparent';
  };

  return (
    <div 
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${getBackgroundColor()} ${className}`}
      data-testid="quiz-timer"
    >
      {isWarning && <AlertCircle size={16} className="text-yellow-300" />}
      <Clock size={16} className={getTimerColor()} />
      <span 
        className={`text-2xl font-bold ${getTimerColor()}`}
        data-testid="timer-display"
      >
        {formatTime(timeLeft)}
      </span>
    </div>
  );
}
