import React from 'react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh]">
            <div className="glass-card w-full max-w-5xl rounded-2xl p-8 md:p-12 text-center transition-all duration-500">
                
                <div className="mb-6 inline-flex items-center justify-center p-4 rounded-full bg-primary/10 border border-primary/30">
                    <span className="material-symbols-outlined text-primary text-4xl">hub</span>
                </div>

                <h2 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
                    MACHINE <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-red-400">LEARNING</span>
                </h2>
                
                <p className="text-gray-400 text-lg max-w-2xl mx-auto mb-10">
                    Platform analisis tekstur dan klasifikasi citra. Pilih modul pembelajaran di bawah ini untuk memulai eksperimen neural network.
                </p>

                {/* GRID MENU */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    
                    {/* CARD 1: GLCM */}
                    <Link to="/glcm" className="glass-card group p-6 rounded-xl text-left hover:-translate-y-2 transition-transform duration-300">
                        <div className="mb-4 text-primary group-hover:scale-110 transition-transform origin-left">
                            <span className="material-symbols-outlined text-4xl">texture</span>
                        </div>
                        <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">GLCM</h3>
                        <p className="text-sm text-gray-400 mt-2">Analisis Tekstur & Ekstraksi Fitur Citra.</p>
                    </Link>

                    {/* CARD 2: SKIN */}
                    <Link to="/skin-detection" className="glass-card group p-6 rounded-xl text-left hover:-translate-y-2 transition-transform duration-300">
                        <div className="mb-4 text-primary group-hover:scale-110 transition-transform origin-left">
                            <span className="material-symbols-outlined text-4xl">face</span>
                        </div>
                        <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">Skin Detect</h3>
                        <p className="text-sm text-gray-400 mt-2">Deteksi warna kulit dengan KNN & MLP.</p>
                    </Link>

                    {/* CARD 3: DECISION TREE */}
                    <Link to="/decision-tree" className="glass-card group p-6 rounded-xl text-left hover:-translate-y-2 transition-transform duration-300">
                        <div className="mb-4 text-primary group-hover:scale-110 transition-transform origin-left">
                            <span className="material-symbols-outlined text-4xl">account_tree</span>
                        </div>
                        <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">Decision Tree</h3>
                        <p className="text-sm text-gray-400 mt-2">Visualisasi Pohon Keputusan ID3.</p>
                    </Link>

                    {/* CARD 4: NAIVE BAYES */}
                    <Link to="/naive-bayes" className="glass-card group p-6 rounded-xl text-left hover:-translate-y-2 transition-transform duration-300">
                        <div className="mb-4 text-primary group-hover:scale-110 transition-transform origin-left">
                            <span className="material-symbols-outlined text-4xl">calculate</span>
                        </div>
                        <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">Naive Bayes</h3>
                        <p className="text-sm text-gray-400 mt-2">Prediksi Probabilitas Statistik.</p>
                    </Link>

                </div>
            </div>
        </div>
    );
};

export default Dashboard;