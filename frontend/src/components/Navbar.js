import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  // Fungsi helper untuk menandai menu aktif
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="fas fa-brain me-2"></i>AI Platform
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/')}`} to="/">Dashboard</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/glcm')}`} to="/glcm">Minggu 1 (GLCM)</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/skin-detection')}`} to="/skin-detection">Minggu 2 (Skin)</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/decision-tree')}`} to="/decision-tree">Minggu 3 (Tree)</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/naive-bayes')}`} to="/naive-bayes">Minggu 4 (Bayes)</Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;