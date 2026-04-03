import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gray-50 dark:bg-gray-900">
      <h1 className="text-5xl font-bold text-indigo-600 mb-4">Smart Adaptive Learning Platform</h1>
      <p className="text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-2xl text-center">
        Personalize your education with AI-driven adaptive learning. Master concepts at your own pace with intelligent tracking and customized roadmaps.
      </p>
      <div className="flex gap-4">
        <Link to="/login" className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition">
          Login
        </Link>
        <Link to="/register" className="px-6 py-3 bg-white text-indigo-600 border border-indigo-600 rounded-lg font-semibold hover:bg-gray-50 transition">
          Get Started
        </Link>
      </div>
    </div>
  );
};

export default LandingPage;
