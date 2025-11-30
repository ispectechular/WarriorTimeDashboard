import React, { useEffect, useRef } from 'react';

interface DateBarProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

export const DateBar: React.FC<DateBarProps> = ({ selectedDate, onSelectDate }) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Generate the next 30 weekdays (Monday - Friday) starting from today
  const dates = React.useMemo(() => {
    const result: Date[] = [];
    const today = new Date();
    // Reset time to start of day for accurate comparison
    today.setHours(0, 0, 0, 0);
    
    let current = new Date(today);
    let count = 0;

    // Generate enough dates to scroll through
    while (count < 30) {
      const day = current.getDay();
      // 0 is Sunday, 6 is Saturday
      if (day !== 0 && day !== 6) {
        result.push(new Date(current));
        count++;
      }
      current.setDate(current.getDate() + 1);
    }
    return result;
  }, []);

  // Helper to check if two dates are the same day
  const isSameDay = (d1: Date, d2: Date) => {
    return d1.getDate() === d2.getDate() &&
           d1.getMonth() === d2.getMonth() &&
           d1.getFullYear() === d2.getFullYear();
  };

  const isToday = (d: Date) => {
    return isSameDay(d, new Date());
  };

  return (
    <div className="w-full flex flex-col gap-2">
      <div 
        ref={scrollContainerRef}
        className="flex items-center gap-3 overflow-x-auto pb-4 pt-2 px-1 scrollbar-hide snap-x"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {dates.map((date) => {
          const isSelected = isSameDay(date, selectedDate);
          const isCurrentDay = isToday(date);
          
          return (
            <button
              key={date.toISOString()}
              onClick={() => onSelectDate(date)}
              className={`
                group relative flex-shrink-0 flex flex-col items-center justify-center 
                w-[4.5rem] h-20 rounded-2xl border-2 transition-all duration-300 snap-start
                ${isSelected 
                  ? 'bg-gradient-to-b from-organic-sage to-organic-sage-dark border-transparent shadow-lg shadow-organic-sage/30 scale-105 z-10' 
                  : 'bg-white border-gray-100 text-gray-400 hover:border-organic-sage/50 hover:shadow-md'
                }
              `}
            >
              {/* Day Name (MON) */}
              <span className={`text-[0.65rem] font-bold uppercase tracking-wider mb-0.5 ${isSelected ? 'text-white/90' : 'text-gray-400 group-hover:text-organic-sage'}`}>
                {date.toLocaleDateString('en-US', { weekday: 'short' })}
              </span>

              {/* Day Number (24) */}
              <span className={`text-2xl font-extrabold leading-none ${isSelected ? 'text-white' : 'text-gray-700 group-hover:text-organic-sage-dark'}`}>
                {date.getDate()}
              </span>

              {/* Month (OCT) */}
              <span className={`text-[0.6rem] font-bold uppercase mt-0.5 ${isSelected ? 'text-white/80' : 'text-gray-300'}`}>
                {date.toLocaleDateString('en-US', { month: 'short' })}
              </span>

              {/* Today Indicator */}
              {isCurrentDay && !isSelected && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-organic-sage rounded-full border-2 border-white" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};