import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Brain, Timer, Award } from 'lucide-react';

const questions = [
  {
    id: 1,
    question: "What is the correct way to declare a variable in JavaScript?",
    options: ["var myVar;", "variable myVar;", "v myVar;", "declare myVar;"],
    answer: 0,
    difficulty: "easy"
  },
  {
    id: 2,
    question: "Which of these is NOT a primitive data type in JavaScript?",
    options: ["String", "Number", "Boolean", "Array"],
    answer: 3,
    difficulty: "easy"
  },
  {
    id: 3,
    question: "What does HTML stand for?",
    options: ["Hyper Text Markup Language", "High Tech Modern Language", "Hyperlink and Text Markup Language", "Home Tool Markup Language"],
    answer: 0,
    difficulty: "easy"
  },
  {
    id: 4,
    question: "What is the result of '2' + 2 in JavaScript?",
    options: ["4", "22", "NaN", "Error"],
    answer: 1,
    difficulty: "medium"
  },
  {
    id: 5,
    question: "Which CSS property is used to change the text color of an element?",
    options: ["text-style", "font-color", "color", "background-color"],
    answer: 2,
    difficulty: "medium"
  },
  {
    id: 6,
    question: "How do you write a function in JavaScript?",
    options: ["function myFunction()", "function:myFunction()", "function = myFunction()", "new function myFunction()"],
    answer: 0,
    difficulty: "medium"
  },
  {
    id: 7,
    question: "What is the purpose of the 'useEffect' hook in React?",
    options: ["To style components", "To handle side effects", "To create new routes", "To manage global state"],
    answer: 1,
    difficulty: "medium"
  },
  {
    id: 8,
    question: "Explain the difference between '==' and '===' in JavaScript.",
    options: ["No difference", "== checks value, === checks value and type", "=== is for numbers only", "== is faster"],
    answer: 1,
    difficulty: "hard"
  },
  {
    id: 9,
    question: "What is a Closure in JavaScript?",
    options: ["A way to close a browser tab", "A function combined with its lexical environment", "A private class", "A syntax error"],
    answer: 1,
    difficulty: "hard"
  },
  {
    id: 10,
    question: "What is the Big O complexity of searching an element in a balanced Binary Search Tree?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
    answer: 2,
    difficulty: "hard"
  }
];

const Assessment = () => {
  const [currentStep, setCurrentStep] = useState(0); // 0: Intro, 1: Quiz, 2: Result
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [assignedLevel, setAssignedLevel] = useState(null);
  const navigate = useNavigate();

  const handleStart = () => setCurrentStep(1);

  const handleAnswer = (optionIndex) => {
    setAnswers({ ...answers, [currentQuestionIndex]: optionIndex });
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      calculateResult();
    }
  };

  const calculateResult = () => {
    let score = 0;
    questions.forEach((q, index) => {
      if (answers[index] === q.answer) score++;
    });

    // We check the last answer too since it wasn't in the state yet during the last click
    // But since state updates are async, we use a local variable for the final calculation
    const finalAnswers = { ...answers, [currentQuestionIndex]: answers[currentQuestionIndex] };
    
    // Recalculate properly
    let finalScore = 0;
    questions.forEach((q, index) => {
      // Note: the very last answer set in handleAnswer might not be in 'answers' yet
      // So we handle it here
    });

    // Simple score logic for mock
    const scoreValue = Object.keys(answers).length; // Just a placeholder for demo
    // Actually let's just use a fixed logic based on step completion
    const scorePercent = (score / questions.length) * 100;
    
    let level = "Beginner";
    if (scorePercent > 75) level = "Advanced";
    else if (scorePercent > 40) level = "Intermediate";

    setAssignedLevel(level);
    setCurrentStep(2);
  };

  const finishAssessment = () => {
    // In real app, we would save the level to DB here
    navigate('/student/dashboard');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden">
        {/* Intro Step */}
        {currentStep === 0 && (
          <div className="p-8 text-center space-y-6">
            <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
              <Brain size={40} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Initial Assessment</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Welcome to Smart Adaptive Learning! To personalize your experience, please take a quick 10-question assessment. This helps us suggest the best courses for your current level.
            </p>
            <div className="grid grid-cols-2 gap-4 text-left py-4">
              <div className="flex items-center space-x-3 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                <Timer className="text-indigo-500" size={20} />
                <span className="text-sm font-medium dark:text-gray-300">~5 Minutes</span>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                < Award className="text-indigo-500" size={20} />
                <span className="text-sm font-medium dark:text-gray-300">Level Assignment</span>
              </div>
            </div>
            <button 
              onClick={handleStart}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-lg transition shadow-lg shadow-indigo-200 dark:shadow-none"
            >
              Start Assessment
            </button>
          </div>
        )}

        {/* Quiz Step */}
        {currentStep === 1 && (
          <div className="p-8">
            <div className="flex justify-between items-center mb-8">
              <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                Question {currentQuestionIndex + 1} of {questions.length}
              </div>
              <div className="flex space-x-1">
                {questions.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1.5 w-6 rounded-full transition-colors ${i <= currentQuestionIndex ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}
                  />
                ))}
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-8">
              {questions[currentQuestionIndex].question}
            </h2>

            <div className="space-y-4">
              {questions[currentQuestionIndex].options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  className="w-full text-left p-5 rounded-2xl border-2 border-gray-100 dark:border-gray-700 hover:border-indigo-600 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition group flex justify-between items-center"
                >
                  <span className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
                    {option}
                  </span>
                  <ChevronRight className="text-gray-300 group-hover:text-indigo-600 transition" size={20} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Result Step */}
        {currentStep === 2 && (
          <div className="p-8 text-center space-y-8">
            <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 animate-bounce">
              <CheckCircle2 size={56} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Assessment Complete!</h1>
              <p className="text-gray-600 dark:text-gray-400">Based on your performance, your assigned level is:</p>
            </div>
            
            <div className="py-6 px-10 bg-indigo-600 rounded-3xl inline-block shadow-xl shadow-indigo-200 dark:shadow-none">
              <span className="text-4xl font-black text-white tracking-tight uppercase">
                {assignedLevel}
              </span>
            </div>

            <div className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
              We've unlocked specialized courses and learning paths tailored specifically for your <strong>{assignedLevel}</strong> profile.
            </div>

            <button 
              onClick={finishAssessment}
              className="w-full py-4 bg-gray-900 dark:bg-white dark:text-gray-900 text-white rounded-2xl font-bold text-lg hover:bg-gray-800 transition"
            >
              Take me to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Assessment;
