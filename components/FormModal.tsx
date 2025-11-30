import React from 'react';
import { X, ExternalLink, CheckCircle, ArrowRight, SkipForward } from 'lucide-react';

interface FormModalProps {
  url: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: () => void; // Standard single submission
  title: React.ReactNode; 
  showSubmitButton?: boolean;
  
  // Batch Mode Props
  batchProgress?: { current: number; total: number };
  onSkip?: () => void;
}

export const FormModal: React.FC<FormModalProps> = ({ 
  url, 
  isOpen, 
  onClose, 
  onSubmit, 
  title,
  showSubmitButton = false,
  batchProgress,
  onSkip
}) => {
  if (!isOpen) return null;

  const handleTitleClick = () => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const isBatchMode = !!batchProgress;
  const isLastStep = isBatchMode && batchProgress.current === batchProgress.total;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/20 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-5xl h-[90vh] sm:h-[85vh] bg-white rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 ring-1 ring-black/5">
        
        {/* Header */}
        <div className="bg-white px-6 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between border-b border-gray-100 z-10 shrink-0 gap-4 sm:gap-0">
          
          <div className="flex flex-col gap-1 overflow-hidden w-full sm:w-auto">
             {isBatchMode && (
               <span className="text-xs font-bold uppercase tracking-wider text-organic-sage-dark">
                 Batch Request: Step {batchProgress.current} of {batchProgress.total}
               </span>
             )}
            <div 
              className="flex items-center gap-2 cursor-pointer group truncate" 
              onClick={handleTitleClick}
              title="Click to open in new tab"
            >
              <h3 className="font-extrabold text-lg sm:text-xl text-gray-800 group-hover:text-organic-sage-dark transition-colors flex items-center gap-2 truncate">
                {title}
                <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-organic-sage-dark transition-all shrink-0" />
              </h3>
            </div>
          </div>
          
          <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto justify-end">
            
            {/* BATCH MODE CONTROLS */}
            {isBatchMode ? (
              <>
                <button
                  onClick={onSkip}
                  className="px-4 py-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl font-bold transition-all flex items-center gap-2"
                >
                  <SkipForward className="w-4 h-4" />
                  <span className="hidden sm:inline">Skip</span>
                </button>
                <button
                  onClick={onSubmit}
                  className="flex items-center gap-2 px-5 py-2.5 bg-organic-sage hover:bg-organic-sage-dark text-white rounded-xl font-bold transition-all shadow-md hover:shadow-lg active:scale-95"
                >
                  {isLastStep ? (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      <span>Finish</span>
                    </>
                  ) : (
                    <>
                      <span>Submit & Next</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </>
            ) : (
              /* SINGLE MODE CONTROLS */
              showSubmitButton && onSubmit && (
                <button
                  onClick={onSubmit}
                  className="flex items-center gap-2 px-5 py-2.5 bg-organic-sage hover:bg-organic-sage-dark text-white rounded-xl font-bold transition-all shadow-md hover:shadow-lg active:scale-95"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>Mark as Submitted</span>
                </button>
              )
            )}

            <div className="h-8 w-px bg-gray-200 mx-1 hidden sm:block"></div>

            <button 
              onClick={onClose}
              className="p-2.5 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors focus:outline-none"
              title={isBatchMode ? "Cancel Batch" : "Close"}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Iframe Container */}
        <div className="flex-1 bg-organic-mint/30 relative">
          <iframe
            src={url}
            title="Content"
            className="absolute inset-0 w-full h-full border-0"
            allowFullScreen
          >
            Loading...
          </iframe>
        </div>
      </div>
    </div>
  );
};