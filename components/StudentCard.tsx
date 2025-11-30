import React from 'react';
import { ArrowRight, Check, Square, CheckSquare } from 'lucide-react';
import { Student } from '../types';

interface StudentCardProps {
  student: Student;
  onOpenForm: (student: Student) => void;
  isSubmitted?: boolean;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelection?: (student: Student) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({ 
  student, 
  onOpenForm, 
  isSubmitted = false,
  selectionMode = false,
  isSelected = false,
  onToggleSelection
}) => {
  const isDisabled = !student.warriorTimeName;

  const handleClick = () => {
    if (selectionMode && onToggleSelection) {
      onToggleSelection(student);
    } else if (!isDisabled) {
      onOpenForm(student);
    }
  };

  // Determine border and background styles based on state
  let borderClass = 'border-gray-100 hover:border-organic-sage hover:bg-organic-mint cursor-pointer shadow-sm hover:shadow-md';
  let bgClass = 'bg-white';
  
  if (isDisabled) {
    borderClass = 'border-gray-100 opacity-60 cursor-not-allowed';
  } else if (selectionMode) {
    if (isSelected) {
      borderClass = 'border-organic-sage shadow-md ring-1 ring-organic-sage';
      bgClass = 'bg-organic-mint';
    } else {
      borderClass = 'border-gray-200 hover:border-gray-300 opacity-70 hover:opacity-100 cursor-pointer';
    }
  } else if (isSubmitted) {
    borderClass = 'border-organic-sage shadow-sm';
    bgClass = 'bg-organic-mint/30';
  }

  return (
    <div 
      className={`group flex items-center justify-between gap-4 p-4 border-2 rounded-xl transition-all duration-200 relative overflow-hidden ${borderClass} ${bgClass}`}
      onClick={(e) => {
        if (!isDisabled) handleClick();
      }}
    >
      {/* Text Area */}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <div className="flex items-center gap-2">
          {/* Selection Checkbox */}
          {selectionMode && (
             <div className={`shrink-0 transition-colors ${isSelected ? 'text-organic-sage-dark' : 'text-gray-300'}`}>
               {isSelected ? <CheckSquare className="w-5 h-5 fill-organic-mint" /> : <Square className="w-5 h-5" />}
             </div>
          )}

          <span className={`text-lg font-bold truncate transition-colors ${isSubmitted && !selectionMode ? 'text-organic-sage-dark' : 'text-gray-700 group-hover:text-gray-900'}`}>
            {student.lastName}, {student.firstName}
          </span>
          
          {isSubmitted && !selectionMode && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-organic-sage/20 text-organic-sage-dark text-xs font-bold uppercase tracking-wide">
              <Check className="w-3 h-3" />
              Done
            </span>
          )}
        </div>
      </div>

      {/* Action Button (Slide-in) - Only show if NOT in selection mode */}
      {!selectionMode && (
        <div className="shrink-0 relative h-9 w-[100px] flex items-center justify-end">
          {/* State 1: Idle (Arrow or Check) */}
          <div className={`absolute right-0 transition-all duration-300 ${isDisabled ? 'hidden' : 'opacity-100 group-hover:opacity-0 group-hover:translate-x-4'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isSubmitted ? 'bg-organic-sage text-white' : 'bg-gray-50 text-gray-400'}`}>
               {isSubmitted ? <Check className="w-5 h-5" /> : <ArrowRight className="w-4 h-4" />}
            </div>
          </div>

          {/* State 2: Hover (Request Button) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClick();
            }}
            disabled={isDisabled}
            className={`absolute right-0 flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm shadow-md transition-all duration-300
              ${isDisabled
                ? 'hidden'
                : 'bg-gradient-to-r from-organic-sage to-organic-sage-dark text-white opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0'
              }`}
          >
            <span>{isSubmitted ? 'Edit' : 'Request'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};