import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";

interface Question {
  id: string;
  type: 'mcq' | 'true_false' | 'fill_blank' | 'drag_drop' | 'ranking' | 'matching';
  text: string;
  options?: any;
  correctAnswer: any;
}

interface QuestionTypesProps {
  question: Question;
  value?: any;
  onChange: (answer: any) => void;
}

export default function QuestionTypes({ question, value, onChange }: QuestionTypesProps) {
  const [draggedItem, setDraggedItem] = useState<string | null>(null);

  const renderMCQ = () => {
    const options = question.options || [];
    
    return (
      <div className="space-y-3" data-testid="mcq-options">
        <RadioGroup value={value} onValueChange={onChange}>
          {options.map((option: any, index: number) => (
            <div 
              key={index}
              className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RadioGroupItem value={option.value} id={`option-${index}`} />
              <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                {option.text}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </div>
    );
  };

  const renderTrueFalse = () => {
    return (
      <div className="space-y-3" data-testid="true-false-options">
        <RadioGroup value={value} onValueChange={onChange}>
          <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <RadioGroupItem value="true" id="true" />
            <Label htmlFor="true" className="flex-1 cursor-pointer">
              True
            </Label>
          </div>
          <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <RadioGroupItem value="false" id="false" />
            <Label htmlFor="false" className="flex-1 cursor-pointer">
              False
            </Label>
          </div>
        </RadioGroup>
      </div>
    );
  };

  const renderFillBlank = () => {
    const blanks = question.text.split('_____');
    const answers = Array.isArray(value) ? value : [];

    return (
      <div className="space-y-4" data-testid="fill-blank-inputs">
        <p className="text-sm text-gray-600 mb-4">
          Fill in the blanks with appropriate answers:
        </p>
        {blanks.map((part, index) => (
          <div key={index} className="flex items-center space-x-2">
            <span>{part}</span>
            {index < blanks.length - 1 && (
              <Input
                type="text"
                placeholder={`Answer ${index + 1}`}
                value={answers[index] || ''}
                onChange={(e) => {
                  const newAnswers = [...answers];
                  newAnswers[index] = e.target.value;
                  onChange(newAnswers);
                }}
                className="w-32"
                data-testid={`fill-blank-input-${index}`}
              />
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderDragDrop = () => {
    const items = question.options?.items || [];
    const containers = question.options?.containers || [];
    const currentAnswers = value || {};

    const handleDragStart = (e: React.DragEvent, itemId: string) => {
      setDraggedItem(itemId);
      e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent, containerId: string) => {
      e.preventDefault();
      if (draggedItem) {
        const newAnswers = { ...currentAnswers };
        
        // Remove item from previous container
        Object.keys(newAnswers).forEach(key => {
          if (newAnswers[key] === draggedItem) {
            delete newAnswers[key];
          }
        });
        
        // Add item to new container
        newAnswers[containerId] = draggedItem;
        onChange(newAnswers);
        setDraggedItem(null);
      }
    };

    return (
      <div className="space-y-6" data-testid="drag-drop-interface">
        <div>
          <h4 className="font-medium mb-3">Items to drag:</h4>
          <div className="flex flex-wrap gap-2">
            {items.filter((item: any) => !Object.values(currentAnswers).includes(item.id)).map((item: any) => (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => handleDragStart(e, item.id)}
                className="px-3 py-2 bg-blue-100 text-blue-800 rounded-lg cursor-move hover:bg-blue-200 transition-colors"
                data-testid={`drag-item-${item.id}`}
              >
                {item.text}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-medium mb-3">Drop zones:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {containers.map((container: any) => (
              <div
                key={container.id}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, container.id)}
                className="min-h-24 p-4 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:border-blue-400 transition-colors"
                data-testid={`drop-zone-${container.id}`}
              >
                <div className="text-center">
                  <p className="font-medium mb-2">{container.text}</p>
                  {currentAnswers[container.id] && (
                    <div className="px-3 py-2 bg-green-100 text-green-800 rounded-lg">
                      {items.find((item: any) => item.id === currentAnswers[container.id])?.text}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderRanking = () => {
    const items = question.options?.items || [];
    const currentOrder = value || items.map((item: any) => item.id);

    const moveItem = (fromIndex: number, toIndex: number) => {
      const newOrder = [...currentOrder];
      const [movedItem] = newOrder.splice(fromIndex, 1);
      newOrder.splice(toIndex, 0, movedItem);
      onChange(newOrder);
    };

    return (
      <div className="space-y-4" data-testid="ranking-interface">
        <p className="text-sm text-gray-600 mb-4">
          Arrange the items in the correct order (drag to reorder):
        </p>
        <div className="space-y-2">
          {currentOrder.map((itemId: string, index: number) => {
            const item = items.find((i: any) => i.id === itemId);
            return (
              <div
                key={itemId}
                className="flex items-center space-x-3 p-4 bg-white border border-gray-200 rounded-lg shadow-sm"
                data-testid={`ranking-item-${index}`}
              >
                <span className="w-8 h-8 bg-[#1565C0] text-white rounded-full flex items-center justify-center text-sm font-semibold">
                  {index + 1}
                </span>
                <span className="flex-1">{item?.text}</span>
                <div className="flex space-x-1">
                  {index > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => moveItem(index, index - 1)}
                      data-testid={`move-up-${index}`}
                    >
                      ↑
                    </Button>
                  )}
                  {index < currentOrder.length - 1 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => moveItem(index, index + 1)}
                      data-testid={`move-down-${index}`}
                    >
                      ↓
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderMatching = () => {
    const leftItems = question.options?.leftItems || [];
    const rightItems = question.options?.rightItems || [];
    const currentMatches = value || {};

    const handleMatch = (leftId: string, rightId: string) => {
      const newMatches = { ...currentMatches };
      
      // Remove any existing match for this left item
      delete newMatches[leftId];
      
      // Remove any existing match for this right item
      Object.keys(newMatches).forEach(key => {
        if (newMatches[key] === rightId) {
          delete newMatches[key];
        }
      });
      
      // Add new match
      newMatches[leftId] = rightId;
      onChange(newMatches);
    };

    return (
      <div className="space-y-4" data-testid="matching-interface">
        <p className="text-sm text-gray-600 mb-4">
          Match the items from the left column with the correct items from the right column:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-3">Column A</h4>
            <div className="space-y-2">
              {leftItems.map((item: any) => (
                <div
                  key={item.id}
                  className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
                  data-testid={`left-item-${item.id}`}
                >
                  {item.text}
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-3">Column B</h4>
            <div className="space-y-2">
              {rightItems.map((item: any) => {
                const isMatched = Object.values(currentMatches).includes(item.id);
                const matchedLeftId = Object.keys(currentMatches).find(key => currentMatches[key] === item.id);
                
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (matchedLeftId) {
                        // If already matched, remove the match
                        const newMatches = { ...currentMatches };
                        delete newMatches[matchedLeftId];
                        onChange(newMatches);
                      }
                    }}
                    className={`w-full p-3 text-left rounded-lg transition-colors ${
                      isMatched 
                        ? 'bg-green-100 border border-green-300 text-green-800' 
                        : 'bg-gray-50 border border-gray-200 hover:bg-gray-100'
                    }`}
                    data-testid={`right-item-${item.id}`}
                  >
                    {item.text}
                    {isMatched && matchedLeftId && (
                      <div className="text-xs mt-1">
                        Matched with: {leftItems.find((l: any) => l.id === matchedLeftId)?.text}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        
        {/* Matching interface */}
        <Card className="mt-4">
          <CardContent className="p-4">
            <h4 className="font-medium mb-3">Make your matches:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leftItems.map((leftItem: any) => (
                <div key={leftItem.id} className="flex items-center space-x-2">
                  <span className="text-sm flex-1">{leftItem.text}</span>
                  <select
                    value={currentMatches[leftItem.id] || ''}
                    onChange={(e) => {
                      if (e.target.value) {
                        handleMatch(leftItem.id, e.target.value);
                      }
                    }}
                    className="px-3 py-1 border border-gray-300 rounded text-sm"
                    data-testid={`match-select-${leftItem.id}`}
                  >
                    <option value="">Select match...</option>
                    {rightItems.map((rightItem: any) => (
                      <option key={rightItem.id} value={rightItem.id}>
                        {rightItem.text}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  const renderQuestion = () => {
    switch (question.type) {
      case 'mcq':
        return renderMCQ();
      case 'true_false':
        return renderTrueFalse();
      case 'fill_blank':
        return renderFillBlank();
      case 'drag_drop':
        return renderDragDrop();
      case 'ranking':
        return renderRanking();
      case 'matching':
        return renderMatching();
      default:
        return (
          <div className="text-center py-8 text-gray-500" data-testid="unsupported-question-type">
            <p>Unsupported question type: {question.type}</p>
          </div>
        );
    }
  };

  return (
    <div className="w-full" data-testid="question-types-container">
      {renderQuestion()}
    </div>
  );
}
