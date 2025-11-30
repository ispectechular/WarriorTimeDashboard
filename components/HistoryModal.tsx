import React, { useState, useMemo, useEffect } from 'react';
import { X, Trash2, Calendar, UserCheck, ChevronLeft, ChevronRight, LayoutGrid, List } from 'lucide-react';
import { Student } from '../types';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: Date; // The reference date selected in App
  history: Record<string, string[]>; // Full history
  allStudents: Student[];
  onRemove: (studentId: string, targetDate?: Date) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  onClose,
  date,
  history,
  allStudents,
  onRemove
}) => {
  const [viewMode, setViewMode] = useState<'daily' | 'weekly'>('daily');
  const [weekOffset, setWeekOffset] = useState(0);

  // Reset state when opening
  useEffect(() => {
    if (isOpen) {
      setWeekOffset(0);
      // We don't reset viewMode to let user keep preference during session
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Helper: Get Date Key YYYY-MM-DD
  const getDateKey = (d: Date) => d.toLocaleDateString('en-CA');

  // Helper: Get Students for a specific date
  const getStudentsForDate = (d: Date) => {
    const ids = history[getDateKey(d)] || [];
    return ids
      .map(id => allStudents.find(s => s.id === id))
      .filter((s): s is Student => !!s)
      .sort((a, b) => a.lastName.localeCompare(b.lastName));
  };

  // --- Date Logic ---
  
  // Calculate the 5 days (Mon-Fri) based on reference `date` + `weekOffset`
  const weekDays = useMemo(() => {
    const start = new Date(date);
    // Adjust to Monday of the current week
    const day = start.getDay(); // 0=Sun, 1=Mon, ...
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff + (weekOffset * 7));

    const days = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  }, [date, weekOffset]);

  const handlePrevWeek = () => setWeekOffset(prev => prev - 1);
  const handleNextWeek = () => setWeekOffset(prev => prev + 1);

  // --- Content ---

  const renderDailyView = () => {
    const students = getStudentsForDate(date);

    return (
      <div className="flex-1 overflow-y-auto p-6 bg-white min-h-[300px]">
        {students.length > 0 ? (
          <div className="flex flex-col gap-3">
            {students.map(student => (
              <div key={student.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-md transition-all group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-organic-mint flex items-center justify-center text-organic-sage-dark">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-800">{student.lastName}, {student.firstName}</p>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Grade {student.grade}</p>
                  </div>
                </div>
                
                <button 
                  onClick={() => onRemove(student.id, date)}
                  className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                  title="Remove from history"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <UserCheck className="w-8 h-8 text-gray-300" />
            </div>
            <p className="font-bold text-lg">No requests for today</p>
          </div>
        )}
      </div>
    );
  };

  const renderWeeklyView = () => {
    return (
      <div className="flex-1 overflow-x-auto overflow-y-auto bg-white min-h-[400px]">
        <div className="grid grid-cols-5 min-w-[800px] h-full divide-x divide-gray-100">
          {weekDays.map((day) => {
            const students = getStudentsForDate(day);
            const isToday = new Date().toDateString() === day.toDateString();

            return (
              <div key={day.toISOString()} className="flex flex-col h-full">
                {/* Column Header */}
                <div className={`p-4 border-b border-gray-100 flex flex-col items-center justify-center gap-1 ${isToday ? 'bg-organic-mint/30' : 'bg-gray-50/50'}`}>
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                    {day.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span className={`text-lg font-extrabold ${isToday ? 'text-organic-sage-dark' : 'text-gray-700'}`}>
                     {day.getDate()}
                  </span>
                </div>
                
                {/* Column Content */}
                <div className="flex-1 p-2 flex flex-col gap-2 overflow-y-auto">
                   {students.map(student => (
                     <div key={`${day.toISOString()}-${student.id}`} className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm group hover:border-organic-sage hover:shadow-md transition-all">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-xs font-bold text-gray-800 leading-tight mb-1">{student.lastName}, {student.firstName}</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wide">Gr {student.grade}</p>
                          </div>
                          <button 
                            onClick={() => onRemove(student.id, day)}
                            className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                     </div>
                   ))}
                   {students.length === 0 && (
                     <div className="flex-1 flex items-center justify-center opacity-30">
                       <div className="w-1 h-1 bg-gray-300 rounded-full" />
                     </div>
                   )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const maxWidClass = viewMode === 'weekly' ? 'max-w-6xl' : 'max-w-lg';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div 
        className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in" 
        onClick={onClose}
      />

      <div className={`relative w-full ${maxWidClass} bg-white rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5 transition-all`}>
        
        {/* Header */}
        <div className="bg-organic-bg px-8 py-6">
          <div className="flex items-start justify-between">
            <div className="text-white">
              <h2 className="text-2xl font-extrabold flex items-center gap-2">
                <Calendar className="w-6 h-6 text-organic-mint" />
                Submission History
              </h2>
              <div className="text-organic-mint/90 font-medium mt-1 flex items-center gap-2">
                 {viewMode === 'daily' ? (
                    <span>Requests for {date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
                 ) : (
                    <div className="flex items-center gap-4">
                       <button onClick={handlePrevWeek} className="p-1 hover:bg-white/20 rounded-full transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                       <span>
                          Week of {weekDays[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - {weekDays[4].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                       </span>
                       <button onClick={handleNextWeek} className="p-1 hover:bg-white/20 rounded-full transition-colors"><ChevronRight className="w-4 h-4" /></button>
                    </div>
                 )}
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* View Toggles */}
          <div className="mt-6 flex bg-black/10 p-1 rounded-xl w-fit">
            <button
              onClick={() => setViewMode('daily')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'daily' ? 'bg-white text-organic-bg shadow-sm' : 'text-white hover:bg-white/10'}`}
            >
              <List className="w-4 h-4" />
              Daily View
            </button>
            <button
              onClick={() => setViewMode('weekly')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${viewMode === 'weekly' ? 'bg-white text-organic-bg shadow-sm' : 'text-white hover:bg-white/10'}`}
            >
              <LayoutGrid className="w-4 h-4" />
              Weekly Overview
            </button>
          </div>
        </div>

        {/* Content */}
        {viewMode === 'daily' ? renderDailyView() : renderWeeklyView()}

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end items-center">
          <button 
             onClick={onClose}
             className="px-6 py-2 bg-white border border-gray-200 hover:border-gray-300 text-gray-700 font-bold rounded-xl shadow-sm transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};