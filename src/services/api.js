// Centralized API/Data Service with localStorage Persistence
// This mimics a real backend/database for the Smart Adaptive Platform.

const USE_MOCK = true;
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// --- DATA INITIALIZATION ---

const DEFAULT_COURSES = [
  {
    _id: 'c1',
    title: 'Python Mastery for Beginners',
    description: 'Learn Python from absolute zero. We cover syntax, data structures, and real-world projects.',
    level: 'Beginner',
    duration: '12h',
    rating: 4.8,
    students: 1250,
    image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?auto=format&fit=crop&w=600&q=80',
    syllabus: [
      { 
        id: 'm1', 
        title: 'Introduction & Setup', 
        lessons: [
          { id: 'l1', title: 'What is Python?', content: 'Python is a high-level, interpreted programming language known for its readability. It was created by Guido van Rossum and first released in 1991.' },
          { id: 'l2', title: 'Environment Setup', content: 'To get started, download Python from python.org and install Visual Studio Code as your IDE. Run "python --version" in your terminal to verify installation.' }
        ]
      },
      { 
        id: 'm2', 
        title: 'Python Syntax Basics', 
        lessons: [
          { id: 'l3', title: 'Variables & Data Types', content: 'In Python, you can declare variables like "name = \"Alex\"" and "age = 25". Common types include strings, integers, floats, and booleans.' },
          { id: 'l4', title: 'Control Structures', content: 'Python uses indentation to define code blocks. Use "if", "elif", and "else" for conditional logic. Use "for" and "while" for loops.' }
        ]
      }
    ],
    quiz: [
      { q: "Who created Python?", a: ["Guido van Rossum", "Dennis Ritchie", "Elon Musk"], c: 0 },
      { q: "Which symbol is used for comments in Python?", a: ["//", "#", "/*"], c: 1 },
      { q: "How do you start a code block in Python?", a: ["Curley Braces {}", "Indentation", "Semicolons ;"], c: 1 }
    ]
  },
  {
    _id: 'c2',
    title: 'Advanced React Patterns',
    description: 'Master higher-order components, compound components, and hooks-based architecture.',
    level: 'Advanced',
    duration: '18h',
    rating: 4.9,
    students: 840,
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=600&q=80',
    syllabus: [
      { 
        id: 'm1', 
        title: 'Advanced Hooks', 
        lessons: [
          { id: 'l1', title: 'useMemo & useCallback', content: 'These hooks are essential for performance optimization by memoizing values and function references across re-renders.' },
          { id: 'l2', title: 'Custom Hooks Architecture', content: 'Learn how to abstract complex logic into reusable custom hooks following best practices like the separation of concerns.' }
        ]
      }
    ],
    quiz: [
      { q: "What is the purpose of useMemo?", a: ["Optimize rendering", "Handle async calls", "Create global state"], c: 0 },
      { q: "Which hook is used for direct DOM access?", a: ["useState", "useRef", "useEffect"], c: 1 }
    ]
  },
  {
    _id: 'c3',
    title: 'Fullstack Web Development',
    description: 'Build complete applications using the MERN stack (MongoDB, Express, React, Node).',
    level: 'Intermediate',
    duration: '40h',
    rating: 4.9,
    students: 2100,
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=600&q=80',
    syllabus: [
      { 
        id: 'm1', 
        title: 'Backend with Node & Express', 
        lessons: [
          { id: 'l1', title: 'RESTful API Design', content: 'Learn how to build scalable APIs using Express.js middleware and controller patterns.' }
        ]
      }
    ],
    quiz: [
      { q: "What does 'M' stand for in MERN?", a: ["MySQL", "MongoDB", "MariaDB"], c: 1 }
    ]
  }
];

// --- PERSISTENCE UTILITY ---

const getDB = () => {
  const data = localStorage.getItem('ADAPTIVE_LMS_DB');
  if (!data) {
    const initialDB = {
      courses: DEFAULT_COURSES,
      enrollments: [],
      doubts: [
        { 
          _id: 'd1', 
          title: 'Segment Fault in C++', 
          description: 'I keep getting segfaults when using pointers in my linked list. Any tips?',
          studentName: 'John Student', 
          course: 'Data Structures', 
          tags: ['C++', 'Pointers'], 
          createdAt: new Date().toISOString(), 
          replies: [], 
          isAnonymous: false, 
          status: 'unanswered' 
        }
      ],
      results: [],
      users: []
    };
    localStorage.setItem('ADAPTIVE_LMS_DB', JSON.stringify(initialDB));
    return initialDB;
  }
  const db = JSON.parse(data);
  // HARDEN: Ensure all essential properties are valid arrays
  return {
    courses: Array.isArray(db.courses) ? db.courses : [],
    enrollments: Array.isArray(db.enrollments) ? db.enrollments : [],
    results: Array.isArray(db.results) ? db.results : [],
    doubts: Array.isArray(db.doubts) ? db.doubts : [],
    users: Array.isArray(db.users) ? db.users : []
  };
};

const saveDB = (db) => {
  localStorage.setItem('ADAPTIVE_LMS_DB', JSON.stringify(db));
};

// --- SERVICES ---
export const authService = {
  login: async (credentials) => {
    await delay(600);
    const db = getDB();
    const existing = db.users.find(u => u.email === credentials.email);
    if (!existing) {
      db.users.push({
        ...credentials,
        registeredAt: new Date().toISOString()
      });
      saveDB(db);
    }
    return { success: true, user: credentials };
  }
};

export const courseService = {
  getAll: async () => {
    if (USE_MOCK) {
      await delay(400);
      const db = getDB();
      // Calculate dynamic student count: Base count + real enrollments
      return db.courses.map(course => {
        const realEnrollments = db.enrollments.filter(e => e.courseId === course._id).length;
        return {
          ...course,
          students: (course.students || 0) + realEnrollments
        };
      });
    }
    const response = await fetch(`${API_URL}/courses`);
    return response.json();
  },
  getById: async (id) => {
    if (USE_MOCK) {
       const db = getDB();
       return db.courses.find(c => c._id === id);
    }
    const response = await fetch(`${API_URL}/courses/${id}`);
    return response.json();
  },
  createCourse: async (courseData) => {
    await delay(800);
    const db = getDB();
    const newCourse = {
      ...courseData,
      _id: 'c' + (db.courses.length + 1),
      rating: 5.0,
      students: 0,
      syllabus: courseData.syllabus || [
        { title: 'Introduction', lessons: [{ title: 'Getting Started', content: 'Welcome to ' + courseData.title }] }
      ]
    };
    db.courses.push(newCourse);
    saveDB(db);
    return newCourse;
  },
  deleteCourse: async (id) => {
    await delay(400);
    const db = getDB();
    db.courses = db.courses.filter(c => c._id !== id);
    saveDB(db);
    return { success: true };
  }
};

export const adminService = {
  getSystemUsers: async () => {
    await delay(300);
    const db = getDB();
    const registrations = (db.users || []).filter(u => u.role === 'student');
    const results = db.results || [];
    const enrollments = db.enrollments || [];
    
    return registrations.map((user, idx) => {
      const userResults = results.filter(r => r.studentEmail === user.email);
      const userEnrollments = enrollments.filter(e => e.studentEmail === user.email);
      const avgScore = userResults.length 
        ? Math.round(userResults.reduce((sum, r) => sum + parseInt(r.score), 0) / userResults.length) 
        : 0;
      
      return {
        id: 'user-' + idx,
        name: user.displayName || user.email.split('@')[0],
        email: user.email,
        level: avgScore > 80 ? 'Advanced' : avgScore > 50 ? 'Intermediate' : 'Beginner',
        courses: userEnrollments.length,
        completion: userResults.length > 0 ? (Math.round((userResults.length / (userEnrollments.length || 1)) * 100) + '%') : '0%',
        lastActive: 'Just now',
        risk: avgScore < 40 && userResults.length > 0 ? 'high' : 'low',
        score: avgScore
      };
    });
  },
  getDashboardStats: async () => {
    await delay(400);
    const db = getDB();
    const results = db.results || [];
    const enrollments = db.enrollments || [];
    const users = db.users || [];
    const students = users.filter(u => u.role === 'student');
    const doubts = db.doubts || [];
    
    const learningGaps = results.filter(r => parseInt(r.score || 0) < 50).length;
    const completions = results.filter(r => parseInt(r.score || 0) >= 80).length;
    
    return {
      totalStudents: students.length, 
      atRisk: results.filter(r => parseInt(r.score || 0) < 40).length,
      avgCompletion: enrollments.length > 0 ? Math.round((completions / enrollments.length) * 100) : 0,
      activeDoubts: doubts.filter(d => d.status === 'unanswered').length,
      learningGaps: learningGaps
    };
  }
};

export const learningService = {
  enroll: async (courseId, studentEmail) => {
    await delay(600);
    const db = getDB();
    const alreadyEnrolled = db.enrollments.find(e => e.courseId === courseId && e.studentEmail === studentEmail);
    if (!alreadyEnrolled) {
      db.enrollments.push({ courseId, studentEmail, enrolledAt: new Date().toISOString() });
      saveDB(db);
    }
    return { success: true };
  },
  getEnrollments: async (studentEmail) => {
    await delay(300);
    const db = getDB();
    const enrolledIds = db.enrollments.filter(e => e.studentEmail === studentEmail).map(e => e.courseId);
    return db.courses.filter(c => enrolledIds.includes(c._id));
  },
  saveResult: async (resultData) => {
    await delay(500);
    const db = getDB();
    db.results.push({ ...resultData, _id: Date.now().toString(), createdAt: new Date().toISOString() });
    
    // Update Streak logic placeholder
    const lastActive = localStorage.getItem('last_active_date');
    const today = new Date().toISOString().split('T')[0];
    if (lastActive !== today) {
       const currentStreak = parseInt(localStorage.getItem('user_streak') || '0');
       localStorage.setItem('user_streak', (currentStreak + 1).toString());
       localStorage.setItem('last_active_date', today);
    }

    saveDB(db);
    return { success: true };
  },
  getResults: async (studentEmail) => {
     const db = getDB();
     return db.results.filter(r => r.studentEmail === studentEmail);
  }
};

export const forumService = {
  getDoubts: async () => {
    await delay(400);
    return getDB().doubts;
  },
  postDoubt: async (doubtData) => {
    await delay(600);
    const db = getDB();
    const newDoubt = { 
      ...doubtData, 
      _id: Date.now().toString(), 
      createdAt: new Date().toISOString(), 
      replies: [], 
      status: 'unanswered',
      upvotes: 0
    };
    db.doubts.unshift(newDoubt);
    saveDB(db);
    return newDoubt;
  },
  addReply: async (doubtId, replyData) => {
    await delay(500);
    const db = getDB();
    const doubt = db.doubts.find(d => d._id === doubtId);
    if (doubt) {
      doubt.replies.push({ ...replyData, createdAt: new Date().toISOString() });
      doubt.status = 'answered';
      saveDB(db);
    }
    return doubt;
  }
};
