import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout'; // Import Layout Baru
import Dashboard from './pages/Dashboard';
import Glcm from './pages/Glcm';
import SkinDetection from './pages/SkinDetection';
import DecisionTree from './pages/DecisionTree';
import NaiveBayes from './pages/NaiveBayes';

function App() {
  return (
    <Router>
      <Layout> {/* Bungkus semua konten dengan Layout Cyberpunk */}
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/glcm" element={<Glcm />} />
          <Route path="/skin-detection" element={<SkinDetection />} />
          <Route path="/decision-tree" element={<DecisionTree />} />
          <Route path="/naive-bayes" element={<NaiveBayes />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;