import React, { useMemo, useState, useEffect } from 'react';
import { ClipboardList, Search, Users, FilePlus, CheckSquare, X, Play } from 'lucide-react';
import { STUDENTS, RESPONSES_URL } from './data/students';
import { StudentCard } from './components/StudentCard';
import { FormModal } from './components/FormModal';
import { HistoryModal } from './components/HistoryModal';
import { DateBar } from './components/DateBar';
import { buildWarriorTimeUrl, getBlankFormUrl } from './utils/formHelper';
import { Student } from './types';

// Type for submission history: { "2023-10-27": ["studentId1", "studentId2"] }
type SubmissionHistory = Record<string, string[]>;

type ModalMode = 'student' | 'responses' | 'blank' | 'none';

function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>('none');
  
  // Selection / Batch Mode State
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [batchQueue, setBatchQueue] = useState<string[]>([]); // List of student IDs to process
  const [batchIndex, setBatchIndex] = useState(0); // Current position in queue

  // History Modal State
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  
  // Initialize selectedDate to today, or next Monday if it's the weekend
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    const day = d.getDay();
    if (day === 6) { // Saturday
      d.setDate(d.getDate() + 2);
    } else if (day === 0) { // Sunday
      d.setDate(d.getDate() + 1);
    }
    return d;
  });

  // History State
  const [history, setHistory] = useState<SubmissionHistory>(() => {
    try {
      const saved = localStorage.getItem('wt_submission_history');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      console.error("Failed to load history", e);
      return {};
    }
  });

  // Save history on change
  useEffect(() => {
    localStorage.setItem('wt_submission_history', JSON.stringify(history));
  }, [history]);

  // Helper to get date key for storage (YYYY-MM-DD)
  const getDateKey = (date: Date) => date.toLocaleDateString('en-CA');

  const addStudentToHistory = (studentId: string) => {
    const dateKey = getDateKey(selectedDate);
    const currentList = history[dateKey] || [];
    if (!currentList.includes(studentId)) {
      setHistory(prev => ({
        ...prev,
        [dateKey]: [...currentList, studentId]
      }));
    }
  };

  const removeStudentFromHistory = (studentId: string, targetDate?: Date) => {
    const dateKey = getDateKey(targetDate || selectedDate);
    const currentList = history[dateKey] || [];
    setHistory(prev => ({
      ...prev,
      [dateKey]: currentList.filter(id => id !== studentId)
    }));
  };

  // --- Single Submission Logic ---
  const handleMarkSubmitted = () => {
    if (modalMode === 'student' && selectedStudent) {
      addStudentToHistory(selectedStudent.id);
      handleCloseModal();
    }
  };

  // --- Batch Submission Logic ---
  const handleStartBatch = () => {
    const queue = Array.from(selectedStudentIds);
    if (queue.length === 0) return;

    setBatchQueue(queue);
    setBatchIndex(0);
    
    // Load first student
    const student = STUDENTS.find(s => s.id === queue[0]);
    if (student) {
      setSelectedStudent(student);
      setModalMode('student');
    }
  };

  const handleBatchNext = () => {
    // 1. Mark current as submitted
    if (selectedStudent) {
      addStudentToHistory(selectedStudent.id);
    }
    advanceBatch();
  };

  const handleBatchSkip = () => {
    advanceBatch();
  };

  const advanceBatch = () => {
    const nextIndex = batchIndex + 1;
    if (nextIndex < batchQueue.length) {
      // Move to next
      setBatchIndex(nextIndex);
      const student = STUDENTS.find(s => s.id === batchQueue[nextIndex]);
      if (student) {
        setSelectedStudent(student);
      }
    } else {
      // Done
      handleCloseModal();
      setIsSelectionMode(false);
      setSelectedStudentIds(new Set());
      setBatchQueue([]);
      setBatchIndex(0);
    }
  };

  // --- Selection Logic ---
  const toggleSelectionMode = () => {
    if (isSelectionMode) {
      // Cancel
      setIsSelectionMode(false);
      setSelectedStudentIds(new Set());
    } else {
      // Start
      setIsSelectionMode(true);
    }
  };

  const toggleStudentSelection = (student: Student) => {
    const newSet = new Set(selectedStudentIds);
    if (newSet.has(student.id)) {
      newSet.delete(student.id);
    } else {
      newSet.add(student.id);
    }
    setSelectedStudentIds(newSet);
  };

  // --- Check Status ---
  const isStudentSubmitted = (studentId: string) => {
    const dateKey = getDateKey(selectedDate);
    return history[dateKey]?.includes(studentId);
  };

  // Sorting logic
  const sortedStudents = useMemo(() => {
    return [...STUDENTS].sort((a, b) => {
      const getGradeValue = (g: string) => {
        if (g === '12+') return 13;
        return parseInt(g, 10) || 0;
      };
      const gradeDiff = getGradeValue(a.grade) - getGradeValue(b.grade);
      if (gradeDiff !== 0) return gradeDiff;
      return a.lastName.localeCompare(b.lastName);
    });
  }, []);

  // Filter based on search
  const filteredStudents = useMemo(() => {
    const lowerTerm = searchTerm.toLowerCase();
    return sortedStudents.filter(s => 
      s.lastName.toLowerCase().includes(lowerTerm) || 
      s.firstName.toLowerCase().includes(lowerTerm) ||
      s.grade.includes(lowerTerm)
    );
  }, [sortedStudents, searchTerm]);

  // Quadrant Buckets
  const studentsGrade9 = filteredStudents.filter(s => s.grade === '9');
  const studentsGrade10 = filteredStudents.filter(s => s.grade === '10');
  const studentsGrade11 = filteredStudents.filter(s => s.grade === '11');
  const studentsGrade12 = filteredStudents.filter(s => s.grade === '12' || s.grade === '12+');

  const handleOpenForm = (student: Student) => {
    if (student.warriorTimeName) {
      setSelectedStudent(student);
      setModalMode('student');
    }
  };

  const handleCloseModal = () => {
    setSelectedStudent(null);
    setModalMode('none');
    // If we closed the modal mid-batch, clear the queue? 
    // Usually yes, or we could keep it paused. For now, let's reset to avoid stuck state.
    if (batchQueue.length > 0) {
      setBatchQueue([]);
      setBatchIndex(0);
    }
  };

  // Determine Modal Props
  let modalUrl = '';
  let modalTitle: React.ReactNode = '';
  let showSubmitButton = false;
  let batchProgress = undefined;

  switch (modalMode) {
    case 'student':
      if (selectedStudent) {
        modalUrl = buildWarriorTimeUrl(selectedStudent, selectedDate);
        // Different title for Batch Mode vs Single
        if (batchQueue.length > 0) {
           modalTitle = `Requesting for ${selectedStudent.firstName} ${selectedStudent.lastName}`;
           batchProgress = { current: batchIndex + 1, total: batchQueue.length };
        } else {
           modalTitle = <>Requesting for <span className="text-organic-sage-dark">{selectedStudent.firstName} {selectedStudent.lastName}</span></>;
           showSubmitButton = true;
        }
      }
      break;
    case 'responses':
      modalUrl = RESPONSES_URL;
      modalTitle = "Warrior Time Responses";
      showSubmitButton = false;
      break;
    case 'blank':
      modalUrl = getBlankFormUrl();
      modalTitle = "Warrior Time Request (Blank Form)";
      showSubmitButton = false;
      break;
  }

  const submittedCount = history[getDateKey(selectedDate)]?.length || 0;

  return (
    <div className="h-full w-full flex items-center justify-center p-4 sm:p-8 relative">
      
      {/* Floating Card Container */}
      <div className="w-full max-w-[1400px] h-full max-h-[92vh] bg-white rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-fade-in ring-1 ring-black/5">
        
        {/* Header Section */}
        <div className="flex-none px-8 pt-8 pb-2 bg-white z-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            
            {/* Branding */}
            <div className="flex flex-col gap-1">
              <span className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em]">Student Movement System</span>
              <h1 className="text-4xl font-extrabold text-gray-800 tracking-tight leading-none">
                Warrior Time
              </h1>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto items-center">
              
              {/* Search */}
              <div className="relative w-full sm:w-80 group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400 group-focus-within:text-organic-sage transition-colors" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-100 bg-gray-50 text-gray-800 placeholder-gray-400 focus:bg-white focus:border-organic-sage focus:ring-0 text-lg transition-all duration-200"
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  disabled={isSelectionMode}
                />
              </div>

              {/* Action Buttons Group */}
              <div className="flex w-full sm:w-auto gap-3">
                {/* Submit Blank Form (Replaces old Selection Toggle) */}
                <button
                   onClick={() => setModalMode('blank')}
                   disabled={isSelectionMode}
                   className={`flex-1 sm:flex-none flex items-center justify-center gap-2 border-2 px-5 py-3.5 rounded-xl font-bold transition-all duration-200 shadow-sm
                     ${isSelectionMode 
                       ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed' 
                       : 'bg-white border-gray-100 hover:border-organic-sage text-gray-600 hover:text-organic-sage-dark hover:shadow-md'
                     }`}
                >
                  <FilePlus className="w-5 h-5" />
                  <span className="whitespace-nowrap">Submit Blank Form</span>
                </button>

                {/* View Responses */}
                {!isSelectionMode && (
                  <button 
                    onClick={() => setModalMode('responses')}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-gradient-to-r from-gray-800 to-gray-700 hover:to-gray-900 text-white px-6 py-3.5 rounded-xl shadow-lg shadow-gray-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-bold"
                  >
                    <ClipboardList className="w-5 h-5" />
                    <span>Responses</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Date Selection Bar */}
          <div className="mt-8 mb-2">
            <DateBar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          </div>
          
          {/* Divider/Stats */}
          <div className="border-b border-gray-100 pb-4 flex items-center justify-between">
             <div className="flex items-center gap-3">
               <div className="bg-organic-mint text-organic-sage-dark px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" />
                  {filteredStudents.length} Students Listed
               </div>
               
               {/* Daily Submission Count - Clickable for History */}
               {submittedCount > 0 && (
                 <button 
                    onClick={() => setShowHistoryModal(true)}
                    className="bg-organic-sage/10 hover:bg-organic-sage/20 text-organic-sage-dark px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 animate-fade-in transition-colors cursor-pointer"
                 >
                    <ClipboardList className="w-3.5 h-3.5" />
                    {submittedCount} Signed Out
                 </button>
               )}
             </div>

             {/* Select Multiple Text Link (Replaces old Submit Blank link) */}
             <button 
                onClick={toggleSelectionMode}
                className={`text-xs font-bold flex items-center gap-1 transition-colors ${isSelectionMode ? 'text-red-500 hover:text-red-600' : 'text-gray-400 hover:text-organic-sage-dark'}`}
             >
               {isSelectionMode ? (
                 <>
                   <X className="w-3.5 h-3.5" />
                   Cancel Selection
                 </>
               ) : (
                 <>
                   <CheckSquare className="w-3.5 h-3.5" />
                   Select Multiple
                 </>
               )}
             </button>
          </div>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-8 bg-white scroll-smooth pb-32">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-12 gap-y-10">
            
            <QuadrantSection title="Grade 9" count={studentsGrade9.length}>
              {studentsGrade9.map(student => (
                <StudentCard 
                  key={student.id} 
                  student={student} 
                  onOpenForm={handleOpenForm}
                  isSubmitted={isStudentSubmitted(student.id)}
                  selectionMode={isSelectionMode}
                  isSelected={selectedStudentIds.has(student.id)}
                  onToggleSelection={toggleStudentSelection}
                />
              ))}
            </QuadrantSection>

            <QuadrantSection title="Grade 10" count={studentsGrade10.length}>
              {studentsGrade10.map(student => (
                <StudentCard 
                  key={student.id} 
                  student={student} 
                  onOpenForm={handleOpenForm}
                  isSubmitted={isStudentSubmitted(student.id)}
                  selectionMode={isSelectionMode}
                  isSelected={selectedStudentIds.has(student.id)}
                  onToggleSelection={toggleStudentSelection}
                />
              ))}
            </QuadrantSection>

            <QuadrantSection title="Grade 11" count={studentsGrade11.length}>
              {studentsGrade11.map(student => (
                <StudentCard 
                  key={student.id} 
                  student={student} 
                  onOpenForm={handleOpenForm}
                  isSubmitted={isStudentSubmitted(student.id)}
                  selectionMode={isSelectionMode}
                  isSelected={selectedStudentIds.has(student.id)}
                  onToggleSelection={toggleStudentSelection}
                />
              ))}
            </QuadrantSection>

            <QuadrantSection title="Grade 12 & 12+" count={studentsGrade12.length}>
              {studentsGrade12.map(student => (
                <StudentCard 
                  key={student.id} 
                  student={student} 
                  onOpenForm={handleOpenForm}
                  isSubmitted={isStudentSubmitted(student.id)}
                  selectionMode={isSelectionMode}
                  isSelected={selectedStudentIds.has(student.id)}
                  onToggleSelection={toggleStudentSelection}
                />
              ))}
            </QuadrantSection>

          </div>
        </div>
      </div>
      
      {/* BATCH ACTION BAR */}
      {isSelectionMode && selectedStudentIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white rounded-full shadow-2xl px-2 py-2 pr-2 flex items-center gap-4 z-40 border-2 border-organic-sage/20 animate-slide-up">
           <div className="pl-4 pr-2">
             <span className="text-gray-500 font-bold text-sm uppercase tracking-wider">{selectedStudentIds.size} Selected</span>
           </div>
           <button
             onClick={handleStartBatch}
             className="bg-gradient-to-r from-organic-sage to-organic-sage-dark text-white pl-4 pr-5 py-3 rounded-full font-bold shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center gap-2"
           >
             <span>Start Requests</span>
             <Play className="w-4 h-4 fill-current" />
           </button>
        </div>
      )}

      {/* Main Form Modal */}
      <FormModal 
        isOpen={modalMode !== 'none'}
        url={modalUrl}
        title={modalTitle}
        onClose={handleCloseModal}
        onSubmit={batchQueue.length > 0 ? handleBatchNext : handleMarkSubmitted}
        showSubmitButton={showSubmitButton}
        batchProgress={batchProgress}
        onSkip={handleBatchSkip}
      />

      {/* History / Daily Summary Modal */}
      <HistoryModal
        isOpen={showHistoryModal}
        onClose={() => setShowHistoryModal(false)}
        date={selectedDate}
        history={history}
        allStudents={STUDENTS}
        onRemove={removeStudentFromHistory}
      />
    </div>
  );
}

// Section Component
interface QuadrantSectionProps {
  title: string;
  count: number;
  children: React.ReactNode;
}

const QuadrantSection: React.FC<QuadrantSectionProps> = ({ title, count, children }) => {
  return (
    <div className="flex flex-col gap-4 animate-slide-up">
      <div className="flex items-center justify-between border-b-2 border-gray-100 pb-2">
        <h2 className="text-xl font-extrabold text-gray-800 tracking-tight">
          {title}
        </h2>
        <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-md">
          {count}
        </span>
      </div>
      
      {React.Children.count(children) > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {children}
        </div>
      ) : (
        <div className="h-32 flex flex-col items-center justify-center text-gray-300 gap-2 border-2 border-dashed border-gray-100 rounded-2xl">
          <Users className="w-6 h-6" />
          <span className="font-semibold text-sm">No students</span>
        </div>
      )}
    </div>
  );
};

export default App;