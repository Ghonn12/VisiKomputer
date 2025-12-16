import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
    const cursorGlowRef = useRef(null);
    const location = useLocation();

    // ... (LOGIKA USEEFFECT MOUSE TETAP SAMA, JANGAN DIUBAH) ...
    useEffect(() => {
        const cursor = cursorGlowRef.current;
        if (!cursor) return;
        const moveCursor = (e) => {
            requestAnimationFrame(() => {
                cursor.style.left = `${e.clientX}px`;
                cursor.style.top = `${e.clientY}px`;
            });
        };
        const expandCursor = () => {
            cursor.style.background = 'radial-gradient(circle, rgba(255, 0, 51, 0.3) 0%, rgba(255, 0, 51, 0) 70%)';
            cursor.style.width = '500px';
            cursor.style.height = '500px';
        };
        const shrinkCursor = () => {
            cursor.style.background = 'radial-gradient(circle, rgba(255, 0, 51, 0.15) 0%, rgba(255, 0, 51, 0) 70%)';
            cursor.style.width = '600px';
            cursor.style.height = '600px';
        };
        window.addEventListener('mousemove', moveCursor);
        window.addEventListener('mousedown', expandCursor);
        window.addEventListener('mouseup', shrinkCursor);
        return () => {
            window.removeEventListener('mousemove', moveCursor);
            window.removeEventListener('mousedown', expandCursor);
            window.removeEventListener('mouseup', shrinkCursor);
        };
    }, []);
    // ... (AKHIR LOGIKA MOUSE) ...


    const isActive = (path) => location.pathname === path ? 'text-primary' : 'text-gray-400 hover:text-white';

    return (
        <div className="font-display text-white antialiased min-h-screen relative overflow-x-hidden selection:bg-primary selection:text-black bg-black">
            
            {/* --- LAYER 1: CURSOR GLOW (Cahaya Mouse) --- */}
            <div 
                ref={cursorGlowRef} 
                className="fixed w-[600px] h-[600px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2 z-0 transition-opacity duration-300"
                style={{
                    background: 'radial-gradient(circle, rgba(255, 0, 51, 0.15) 0%, rgba(255, 0, 51, 0) 70%)'
                }}
            ></div>

            {/* --- LAYER 2: FLOATING PARTICLES (Partikel Lama) --- */}
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none opacity-30">
                <div className="absolute rounded-full bg-primary shadow-[0_0_10px_#ff0033] animate-float w-1 h-1 top-[15%] left-[20%]"></div>
                <div className="absolute rounded-full bg-primary shadow-[0_0_10px_#ff0033] animate-float-delayed w-0.5 h-0.5 top-[25%] left-[80%]"></div>
                <div className="absolute rounded-full bg-primary shadow-[0_0_10px_#ff0033] animate-float w-1.5 h-1.5 top-[40%] left-[10%]"></div>
                {/* ... tambahkan partikel lain jika mau ... */}
            </div>

            {/* ================================================================== */}
            {/* --- LAYER BARU: COMPUTER VISION HUD ANIMATION --- */}
            {/* ================================================================== */}
            <div className="cv-background-container">
                {/* Grid samar */}
                <div className="cv-grid-overlay"></div>
                
                {/* Kotak Deteksi 1 */}
                <div className="cv-box cv-box-1">
                    <div className="cv-label">ANALYZING...</div>
                </div>
                
                {/* Kotak Deteksi 2 */}
                <div className="cv-box cv-box-2">
                    <div className="cv-label">OBJECT: UNKNOWN (89%)</div>
                </div>
                
                {/* Kotak Deteksi 3 */}
                <div className="cv-box cv-box-3">
                     <div className="cv-label">SCANNING</div>
                </div>

                 {/* Kotak Deteksi 4 */}
                 <div className="cv-box cv-box-4">
                     <div className="cv-label">DATA STREAM ACTIVE</div>
                </div>
            </div>
            {/* ================================================================== */}


            {/* --- LAYER 4: CONTENT (Header & Main) --- */}
            <div className="relative z-10 flex min-h-screen flex-col bg-black/10">
                
                {/* HEADER */}
                <header className="flex items-center justify-between border-b border-primary/20 bg-black/50 backdrop-blur-md px-6 py-4 sticky top-0 z-50">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="size-8 text-primary group-hover:animate-pulse">
                            <span className="material-symbols-outlined text-4xl">neurology</span>
                        </div>
                        <h1 className="text-xl font-bold tracking-wider text-white">
                            NEURO<span className="text-primary group-hover:text-white transition-colors">RED</span>
                        </h1>
                    </Link>
                    
                    <div className="flex items-center gap-6 text-sm font-bold">
                        <Link to="/" className={isActive('/')}>DASHBOARD</Link>
                        <div className="hidden md:flex items-center gap-4">
                            <Link to="/glcm" className={isActive('/glcm')}>GLCM</Link>
                            <Link to="/skin-detection" className={isActive('/skin-detection')}>SKIN</Link>
                            <Link to="/decision-tree" className={isActive('/decision-tree')}>TREE</Link>
                            <Link to="/naive-bayes" className={isActive('/naive-bayes')}>BAYES</Link>
                        </div>
                        {/* Indikator Status */}
                        <div className="flex items-center gap-2 text-xs text-primary bg-primary/10 px-2 py-1 rounded-full border border-primary/30 animate-pulse-slow">
                            <span className="material-symbols-outlined text-sm">view_in_ar</span>
                            CV VISION: ON
                        </div>
                    </div>
                </header>

                {/* MAIN CHILDREN CONTENT */}
                <main className="flex-1 flex flex-col p-4 md:p-8">
                    {children}
                </main>

                {/* FOOTER */}
                <footer className="text-center py-6 text-gray-600 text-sm border-t border-white/5 bg-black z-20 relative">
                    <p>&copy; 2025 Neural Red System. Computer Vision Dashboard.</p>
                </footer>
            </div>
        </div>
    );
};

export default Layout;