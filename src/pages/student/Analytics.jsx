import React, { useState, useEffect } from 'react';
import * as jspdf from 'jspdf';
import { useAuth } from '../../context/AuthContext';
import { learningService } from '../../services/api';
import { 
  Chart as ChartJS, 
  CategoryScale, 
  LinearScale, 
  PointElement, 
  LineElement, 
  BarElement,
  RadialLinearScale,
  Tooltip, 
  Legend, 
  Filler 
} from 'chart.js';
import { Line, Radar, Bar } from 'react-chartjs-2';
import { TrendingUp, FileDown, PieChart, Activity, Target, Zap } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Tooltip,
  Legend,
  Filler
);

const Analytics = () => {
  // Mock Data for Line Chart (Weekly XP)
  const lineData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      label: 'Points (XP)',
      data: [120, 250, 180, 420, 310, 500, 450],
      borderColor: '#4f46e5',
      backgroundColor: 'rgba(79, 70, 229, 0.1)',
      fill: true,
      tension: 0.4,
    }]
  };

  // Mock Data for Radar Chart (Skill Profile)
  const radarData = {
    labels: ['Logic', 'Algorithms', 'Syntax', 'Problem Solving', 'Frameworks', 'Databases'],
    datasets: [{
      label: 'Performance Level',
      data: [85, 70, 95, 65, 80, 75],
      backgroundColor: 'rgba(79, 70, 229, 0.2)',
      borderColor: '#4f46e5',
      pointBackgroundColor: '#4f46e5',
    }]
  };

  const { user } = useAuth();
  const [stats, setStats] = useState({ streak: 0, concepts: 0, loading: true });
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      if (!user?.email) return;
      try {
        const results = await learningService.getResults(user.email);
        const streak = parseInt(localStorage.getItem('user_streak') || '0');
        setStats({ 
          streak, 
          concepts: results.length,
          loading: false 
        });
      } catch (err) {
        console.error(err);
      }
    };
    loadStats();
  }, [user]);

  const handleDownloadReport = () => {
    setGenerating(true);
    try {
      const jsPDFConstructor = jspdf.jsPDF || jspdf.default || jspdf;
      const doc = new jsPDFConstructor();
      
      const studentName = (user?.displayName || 'Student Learner').toUpperCase();
      const reportDate = new Date().toLocaleDateString();

      // --- PREMIUM HEADER BANNER ---
      doc.setFillColor(79, 70, 229); // Indigo-600
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setFontSize(26);
      doc.setTextColor(255, 255, 255);
      doc.text('WEEKLY PERFORMANCE REPORT', 105, 25, { align: 'center' });
      
      doc.setFontSize(10);
      doc.text('SMART ADAPTIVE LEARNING SYSTEMS | OFFICIAL TRANSCRIPT', 105, 33, { align: 'center' });

      // --- PAGE BORDER ---
      doc.setDrawColor(230, 230, 230);
      doc.setLineWidth(0.5);
      doc.rect(5, 5, 200, 287);

      // --- STUDENT LOGISTICS ---
      doc.setFontSize(12);
      doc.setTextColor(60, 60, 60);
      doc.text(`Student Identity: ${studentName}`, 20, 60);
      doc.text(`Report Period: ${reportDate}`, 20, 67);
      
      doc.setDrawColor(79, 70, 229);
      doc.setLineWidth(1);
      doc.line(20, 75, 190, 75);

      // --- PROGRESS SUMMARY SECTION ---
      doc.setFontSize(18);
      doc.setTextColor(20, 20, 20);
      doc.text('Summary of Mastery Progress', 20, 95);

      // Data Points with Indigo Bullets
      const dataX = 25;
      const metrics = [
        { label: 'Current Learning Streak', val: `${stats.streak} Days` },
        { label: 'Mastered Learning Concepts', val: `${stats.concepts}` },
        { label: 'Overall Proficiency Level', val: '82% (Intermediate)' }
      ];

      doc.setFontSize(13);
      metrics.forEach((m, i) => {
        const y = 110 + (i * 12);
        doc.setFillColor(79, 70, 229);
        doc.rect(dataX - 5, y - 4, 3, 3, 'F'); // Indigo Bullet
        doc.setTextColor(100, 100, 100);
        doc.text(m.label, dataX, y);
        doc.setTextColor(20, 20, 20);
        doc.text(m.val, 190, y, { align: 'right' });
      });

      // --- OFFICIAL FOOTER ---
      doc.line(20, 140, 190, 140);
      doc.setFontSize(10);
      doc.setTextColor(150, 150, 150);
      doc.text('This document is electronically verified and does not require a physical signature.', 105, 148, { align: 'center' });
      doc.text('Adaptive Learning Platform © 2026', 105, 154, { align: 'center' });
      
      doc.save(`Weekly_Report_${studentName.replace(/\s+/g, '_')}.pdf`);
    } catch (err) {
      console.error(err);
      alert("A system error occurred during PDF generation. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: { beginAtZero: true, grid: { display: false } },
      x: { grid: { display: false } }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white flex items-center">
              <Activity className="mr-3 text-indigo-600" /> Learning Analytics
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Deep dive into your performance, habits, and growth areas.</p>
          </div>
          <button 
            disabled={generating}
            onClick={handleDownloadReport}
            className="flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition shadow-lg shadow-indigo-200 dark:shadow-none disabled:opacity-50"
          >
            <FileDown size={20} className="mr-2" /> 
            {generating ? 'Generating...' : 'Download Weekly Report (PDF)'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Chart - Weekly Activity */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white flex items-center">
                <TrendingUp className="mr-2 text-indigo-500" /> Weekly XP Growth
              </h3>
              <div className="text-xs font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-lg">
                +24% Improvement
              </div>
            </div>
            <div className="flex-grow min-h-[300px]">
              <Line data={lineData} options={options} />
            </div>
          </div>

          {/* Skill Profile Radar */}
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-10 flex items-center">
              <Target className="mr-2 text-indigo-500" /> Skill Profile
            </h3>
            <div className="flex-grow flex items-center justify-center">
              <Radar data={radarData} options={{ scales: { r: { grid: { color: 'rgba(128, 128, 128, 0.1)' } } } }} />
            </div>
          </div>

          {/* Key Insights Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 lg:col-span-3 gap-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center space-x-4">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 rounded-2xl">
                <PieChart size={24} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Mastery Level</p>
                <h4 className="text-xl font-black text-gray-800 dark:text-white">Intermediate</h4>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center space-x-4">
              <div className="p-4 bg-amber-50 dark:bg-amber-900/20 text-amber-500 rounded-2xl">
                <Zap size={24} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Active Streak</p>
                <h4 className="text-xl font-black text-gray-800 dark:text-white">{stats.streak} Days</h4>
              </div>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center space-x-4">
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 rounded-2xl">
                <Activity size={24} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Concepts Learnt</p>
                <h4 className="text-xl font-black text-gray-800 dark:text-white">{stats.concepts}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
