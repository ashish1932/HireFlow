import React from 'react';
import { Routes, Route } from 'react-router-dom';
import IndeedPortal from './pages/IndeedPortal';
import CandidateAuth from './pages/CandidateAuth';

import CandidateProfile from './pages/CandidateProfile';

const CareersApp = () => {
  return (
    <Routes>
      <Route path="/" element={<IndeedPortal />} />
      <Route path="/login" element={<CandidateAuth />} />
      <Route path="/profile" element={<CandidateProfile />} />
    </Routes>
  );
};

export default CareersApp;
