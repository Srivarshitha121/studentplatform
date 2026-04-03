import React, { useState, useEffect } from 'react';
import * as jspdf from 'jspdf';
import { Award, FileDown, Search, CheckCircle, Star, ShieldCheck, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { learningService } from '../../services/api';

const Certificates = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [generating, setGenerating] = useState(null);

  useEffect(() => {
    const fetchCerts = async () => {
      if (!user?.email) return;
      try {
        const results = await learningService.getResults(user.email);
        // A certificate is earned if score is >= 80% (which means passed)
        const earned = results.filter(r => parseInt(r.score) >= 80);
        setCertificates(earned);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCerts();
  }, [user]);

  const downloadCertificate = (cert) => {
    setGenerating(cert._id);
    try {
      const jsPDFConstructor = jspdf.jsPDF || jspdf.default || jspdf;
      
      const doc = new jsPDFConstructor({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const studentName = (user?.displayName || 'Student Learner').toUpperCase();
      const courseName = (cert.courseTitle || 'Professional Certification').toUpperCase();
      const completionDate = new Date(cert.createdAt || Date.now()).toLocaleDateString();
      const score = cert.score || 'A+';

      // --- LAYERED BORDERS ---
      // Outer Indigo Border
      doc.setDrawColor(79, 70, 229); // Indigo-600
      doc.setLineWidth(5);
      doc.rect(5, 5, 287, 200);

      // Inner Gold Pin-Stripe
      doc.setDrawColor(251, 191, 36); // Amber-400
      doc.setLineWidth(0.5);
      doc.rect(12, 12, 273, 186);

      // --- CORNER DECORATIONS ---
      doc.setLineWidth(1);
      doc.setDrawColor(79, 70, 229);
      // Top Left
      doc.line(15, 25, 15, 15); doc.line(15, 15, 25, 15);
      // Top Right
      doc.line(272, 15, 282, 15); doc.line(282, 15, 282, 25);
      // Bottom Left
      doc.line(15, 185, 15, 195); doc.line(15, 195, 25, 195);
      // Bottom Right
      doc.line(272, 195, 282, 195); doc.line(282, 195, 282, 185);

      // --- WATERMARK / LOGO AREA ---
      doc.setFontSize(10);
      doc.setTextColor(200, 200, 200);
      doc.text('SMART ADAPTIVE LEARNING SYSTEMS', 148, 192, { align: 'center' });

      // --- MAIN CONTENT ---
      doc.setFontSize(48);
      doc.setTextColor(79, 70, 229); // Indigo
      doc.text('CERTIFICATE', 148, 55, { align: 'center' });
      
      doc.setFontSize(18);
      doc.setTextColor(100, 100, 100);
      doc.text('OF COMPLETION AND MASTERY', 148, 65, { align: 'center' });

      doc.setFontSize(14);
      doc.setTextColor(150, 150, 150);
      doc.text('THIS PRESTIGIOUS AWARD IS GRANTED TO', 148, 85, { align: 'center' });

      // Student Name
      doc.setFontSize(36);
      doc.setTextColor(20, 20, 20);
      doc.text(studentName, 148, 105, { align: 'center' });
      doc.setLineWidth(0.5);
      doc.line(70, 110, 226, 110); // Underline for name

      // Completion Text
      doc.setFontSize(16);
      doc.setTextColor(100, 100, 100);
      doc.text('for successfully demonstrating exceptional proficiency in', 148, 125, { align: 'center' });

      // Course Name
      doc.setFontSize(26);
      doc.setTextColor(79, 70, 229);
      doc.text(courseName, 148, 140, { align: 'center' });

      // Results Metadata
      doc.setFontSize(12);
      doc.setTextColor(120, 120, 120);
      doc.text(`Official Level: High Performance Mastery`, 148, 152, { align: 'center' });
      doc.text(`Completed on ${completionDate} | Grade Achieved: ${score}`, 148, 158, { align: 'center' });

      // --- GOLD MASTERY SEAL ---
      doc.setDrawColor(251, 191, 36);
      doc.setFillColor(251, 191, 36);
      doc.circle(255, 160, 18, 'F'); // Main Seal
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(1);
      doc.circle(255, 160, 15, 'S'); // Inner Seal border
      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255);
      doc.text('VERIFIED', 255, 162, { align: 'center' });
      doc.text('★', 255, 154, { align: 'center' });

      // --- FOOTER SIGNATURES ---
      doc.setFontSize(12);
      doc.setTextColor(80, 80, 80);
      doc.text('Academic Director', 60, 180, { align: 'center' });
      doc.line(35, 175, 85, 175);
      
      doc.text('Platform Registrar', 148, 180, { align: 'center' });
      doc.line(123, 175, 173, 175);

      // File Naming: Certificate_[NAME]_[COURSE].pdf
      const safeName = studentName.replace(/\s+/g, '_');
      const safeCourse = courseName.replace(/\s+/g, '_');
      doc.save(`Certificate_${safeName}_${safeCourse}.pdf`);
      
    } catch (err) {
      console.error("Critical Certificate Error:", err);
      alert("System could not generate the achievement PDF. Our team has been notified.");
    } finally {
      setGenerating(null);
    }
  };

  const filteredCerts = certificates.filter(c => 
    c.courseTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
          <div>
            <h1 className="text-4xl font-black text-gray-800 dark:text-white flex items-center tracking-tight">
              <Award className="mr-4 text-indigo-600" size={40} /> Earned Certificates
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">Formal recognition for your dedication and skill development.</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Filter by course..." 
              className="w-full pl-12 pr-6 py-4 bg-white dark:bg-gray-800 border-none outline-none rounded-2xl shadow-sm focus:ring-4 focus:ring-indigo-600/10 transition font-bold"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
             <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
             <p className="font-black text-gray-400 uppercase tracking-widest text-xs">Authenticating Credentials...</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
               {filteredCerts.map((cert) => (
                 <div key={cert._id} className="bg-white dark:bg-gray-800 rounded-[3rem] shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col group transition hover:shadow-2xl hover:-translate-y-2">
                   <div className="h-44 bg-gradient-to-br from-indigo-700 to-purple-800 flex flex-col items-center justify-center p-8 text-center text-white relative">
                     <ShieldCheck className="absolute top-6 right-6 text-white/30" size={32} />
                     <h3 className="text-xl font-black leading-tight mb-2 uppercase tracking-tight">{cert.courseTitle}</h3>
                     <div className="flex items-center text-[10px] text-indigo-200 font-black tracking-widest uppercase bg-white/10 px-3 py-1 rounded-lg backdrop-blur-md">
                       <Star size={12} className="mr-2 fill-amber-300 text-amber-300" /> Professional Certification
                     </div>
                   </div>
                   <div className="p-8 flex-grow flex flex-col">
                     <div className="flex items-center justify-between mb-8">
                        <div>
                           <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Completion Date</p>
                           <p className="text-sm font-black text-gray-800 dark:text-white">{new Date(cert.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="text-right">
                           <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Final Grade</p>
                           <p className="text-lg font-black text-emerald-500 uppercase">{cert.score}</p>
                        </div>
                     </div>
                     
                     <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-2xl flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400 font-bold border border-transparent group-hover:border-indigo-100 transition">
                        <div className="w-8 h-8 bg-white dark:bg-gray-700 rounded-lg flex items-center justify-center shadow-sm">
                           <CheckCircle size={16} className="text-emerald-500" />
                        </div>
                        <span>Verified by Smart Adaptive Systems</span>
                     </div>
    
                     <button 
                       disabled={generating === cert._id}
                       onClick={() => downloadCertificate(cert)}
                       className="mt-auto flex items-center justify-center space-x-2 w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 transition active:scale-95 disabled:opacity-50"
                     >
                       {generating === cert._id ? (
                         <>
                           <Loader2 className="animate-spin" size={18} />
                           <span>Generating Achievement...</span>
                         </>
                       ) : (
                         <>
                           <FileDown size={18} />
                           <span>Export Achievement PDF</span>
                         </>
                       )}
                     </button>
                   </div>
                 </div>
               ))}
            </div>
    
            {filteredCerts.length === 0 && (
              <div className="text-center py-32 bg-white dark:bg-gray-800 rounded-[3rem] shadow-sm border border-gray-100 dark:border-gray-700">
                 < Award size={64} className="mx-auto text-gray-200 dark:text-gray-700 mb-6" />
                 <p className="text-gray-500 dark:text-gray-400 font-black text-lg uppercase tracking-widest">No certifications found</p>
                 <p className="text-gray-400 dark:text-gray-500 mt-2 font-medium">Complete course assessments with 80% or higher to earn one.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Certificates;
