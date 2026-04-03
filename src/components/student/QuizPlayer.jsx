import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, ChevronRight, Clock, Trophy, ArrowLeft, RotateCcw } from 'lucide-react';
import { learningService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const QuizPlayer = ({ quiz, courseTitle, onClose }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0); // 0: Start, 1: Quiz, 2: Result
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timer, setTimer] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    let interval;
    if (currentStep === 1 && !isFinished) {
      interval = setInterval(() => setTimer(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [currentStep, isFinished]);

  const handleStart = () => setCurrentStep(1);

  const handleSelect = (optionIdx) => {
    if (isFinished) return;
    setAnswers({ ...answers, [currentQuestionIdx]: optionIdx });
  };

  const handleNext = () => {
    if (currentQuestionIdx < quiz.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      calculateResult();
    }
  };

  const calculateResult = async () => {
    setIsFinished(true);
    let correctCount = 0;
    quiz.forEach((q, idx) => {
      if (answers[idx] === q.c) correctCount++;
    });
    const finalScore = Math.round((correctCount / quiz.length) * 100);
    setScore(finalScore);
    
    // Save to DB
    if (user?.email) {
      await learningService.saveResult({
        studentEmail: user.email,
        courseTitle,
        score: `${finalScore}%`,
        correctCount,
        totalQuestions: quiz.length,
        timeSpent: `${Math.floor(timer / 60)}m ${timer % 60}s`
      });
    }
    
    setCurrentStep(2);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  if (currentStep === 0) {
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 z-[200] flex flex-col items-center justify-center p-8">
        <div className="max-w-xl w-full text-center space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
          <div className="w-24 h-24 bg-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto shadow-2xl shadow-indigo-200 dark:shadow-none">
            <Trophy className="text-white" size={48} />
          </div>
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-600 mb-2">Technical Assessment</h2>
            <h1 className="text-4xl font-black text-gray-800 dark:text-white leading-tight">{courseTitle} Final Test</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-4 text-lg font-medium">
              This test consists of {quiz.length} questions. You will be graded based on accuracy and speed.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700">
               <div className="text-2xl font-black text-gray-800 dark:text-white">{quiz.length}</div>
               <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Questions</div>
             </div>
             <div className="bg-gray-50 dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700">
               <div className="text-2xl font-black text-gray-800 dark:text-white">80%</div>
               <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Passing Score</div>
             </div>
          </div>
          <div className="flex gap-4">
            <button onClick={onClose} className="flex-1 py-5 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-400 hover:text-gray-600 transition">
              Maybe Later
            </button>
            <button 
              onClick={handleStart}
              className="flex-[2] py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-2xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition active:scale-95"
            >
              Start Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 1) {
    const q = quiz[currentQuestionIdx];
    const progress = ((currentQuestionIdx + 1) / quiz.length) * 100;

    return (
      <div className="fixed inset-0 bg-gray-50 dark:bg-gray-900 z-[200] flex flex-col">
        {/* Quiz Header */}
        <div className="bg-white dark:bg-gray-800 px-8 py-6 flex items-center justify-between border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-6">
            <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition">
              <ArrowLeft size={20} className="text-gray-400" />
            </button>
            <div>
              <h2 className="text-sm font-black text-gray-800 dark:text-white">{courseTitle}</h2>
              <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">Question {currentQuestionIdx + 1} of {quiz.length}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 text-gray-500 font-bold bg-gray-50 dark:bg-gray-700/50 px-4 py-2 rounded-xl">
             <Clock size={16} />
             <span>{formatTime(timer)}</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 flex-shrink-0">
          <div 
            className="h-full bg-indigo-600 transition-all duration-500" 
            style={{ width: `${progress}%` }} 
          />
        </div>

        {/* Question Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
          <div className="max-w-3xl w-full">
            <h1 className="text-3xl md:text-4xl font-black text-gray-800 dark:text-white mb-12 text-center leading-tight">
              {q.q}
            </h1>
            <div className="grid grid-cols-1 gap-4">
              {q.a.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => handleSelect(i)}
                  className={`p-6 md:p-8 rounded-[2rem] border-2 transition-all text-left flex items-center justify-between ${
                    answers[currentQuestionIdx] === i
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/10'
                      : 'border-white dark:border-gray-800 bg-white dark:bg-gray-800 hover:border-gray-200 dark:hover:border-gray-700'
                  }`}
                >
                  <span className={`text-lg font-bold ${answers[currentQuestionIdx] === i ? 'text-indigo-800 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-300'}`}>
                    {opt}
                  </span>
                  <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${answers[currentQuestionIdx] === i ? 'border-indigo-600 bg-indigo-600 shadow-lg' : 'border-gray-200'}`}>
                    {answers[currentQuestionIdx] === i && <div className="w-2 h-2 bg-white rounded-full" />}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-white dark:bg-gray-800 p-8 border-t border-gray-100 dark:border-gray-700 flex justify-center">
          <button
            disabled={answers[currentQuestionIdx] === undefined}
            onClick={handleNext}
            className="w-full max-w-md py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-2xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition active:scale-95 disabled:opacity-30 flex items-center justify-center"
          >
            {currentQuestionIdx === quiz.length - 1 ? 'Finish Assessment' : 'Next Question'}
            <ChevronRight className="ml-2" />
          </button>
        </div>
      </div>
    );
  }

  if (currentStep === 2) {
    const passed = score >= 80;
    return (
      <div className="fixed inset-0 bg-white dark:bg-gray-900 z-[200] flex flex-col items-center justify-center p-8 overflow-y-auto">
         <div className="max-w-xl w-full text-center space-y-10 animate-in zoom-in duration-500">
            <div className={`w-32 h-32 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-2xl ${passed ? 'bg-emerald-500 text-white shadow-emerald-200' : 'bg-rose-500 text-white shadow-rose-200'}`}>
               {passed ? <CheckCircle2 size={64} /> : <XCircle size={64} />}
            </div>
            
            <div>
               <h1 className="text-5xl font-black text-gray-800 dark:text-white leading-none">{score}%</h1>
               <p className={`text-lg font-black uppercase tracking-[0.2em] mt-3 ${passed ? 'text-emerald-500' : 'text-rose-500'}`}>
                 {passed ? 'Assessment Passed' : 'Assessment Failed'}
               </p>
               <p className="text-gray-500 dark:text-gray-400 mt-6 text-lg font-medium">
                  {passed 
                    ? "Fantastic! You've mastered this topic and earned a new badge." 
                    : "Don't worry, even experts fail sometimes. Review the content and try again!"}
               </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 p-8 rounded-[2.5rem] border border-gray-100 dark:border-gray-700 grid grid-cols-2 gap-8">
               <div className="text-left border-r border-gray-200 dark:border-gray-700 pr-8">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Time Took</div>
                  <div className="text-xl font-bold text-gray-800 dark:text-white">{formatTime(timer)}</div>
               </div>
               <div className="text-left">
                  <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Status</div>
                  <div className={`text-xl font-bold ${passed ? 'text-emerald-500' : 'text-rose-500'}`}>{passed ? 'Expert' : 'Learning'}</div>
               </div>
            </div>

            <div className="flex gap-4">
               {passed ? (
                 <button 
                  onClick={onClose}
                  className="flex-1 py-5 bg-indigo-600 text-white rounded-2xl font-black shadow-2xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition"
                 >
                  Back to Hub
                 </button>
               ) : (
                 <>
                   <button 
                    onClick={onClose}
                    className="flex-1 py-5 rounded-2xl font-black text-xs uppercase tracking-widest text-gray-400 hover:text-gray-600 transition"
                   >
                    Exit
                   </button>
                   <button 
                    onClick={() => {
                      setCurrentStep(0);
                      setCurrentQuestionIdx(0);
                      setAnswers({});
                      setTimer(0);
                      setIsFinished(false);
                    }}
                    className="flex-1 py-5 bg-gray-800 text-white rounded-2xl font-black hover:bg-gray-900 transition flex items-center justify-center"
                   >
                    <RotateCcw size={16} className="mr-2" /> Retry
                   </button>
                 </>
               )}
            </div>
         </div>
      </div>
    );
  }

  return null;
};

export default QuizPlayer;
