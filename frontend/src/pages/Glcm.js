import React, { useState } from 'react';
import axios from 'axios';

const Glcm = () => {
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [angle, setAngle] = useState(0);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setResult(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!imageFile) return;

        setLoading(true);
        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('angle', angle);

        try {
            const res = await axios.post('http://localhost:5000/process', formData);
            setResult(res.data);
        } catch (err) {
            console.error(err);
            alert("Gagal memproses gambar GLCM");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-6xl mx-auto">
            {/* Header Judul */}
            <div className="mb-8 border-l-4 border-primary pl-4">
                <h2 className="text-3xl font-bold text-white">GLCM Analysis</h2>
                <p className="text-gray-400">Gray Level Co-occurrence Matrix Texture Extraction</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* --- PANEL KONTROL (KIRI) --- */}
                <div className="glass-card p-6 rounded-2xl h-fit">
                    <h5 className="flex items-center text-xl font-bold text-primary mb-6">
                        <span className="material-symbols-outlined mr-2">tune</span>
                        Configuration
                    </h5>
                    
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-400 mb-2">1. Upload Image</label>
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={handleFileChange} 
                                className="block w-full text-sm text-gray-400
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-full file:border-0
                                file:text-sm file:font-semibold
                                file:bg-primary/20 file:text-primary
                                hover:file:bg-primary/40
                                cursor-pointer bg-black/40 rounded-lg border border-white/10"
                                required 
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-400 mb-2">2. Angle (θ)</label>
                            <select 
                                value={angle} 
                                onChange={(e) => setAngle(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 text-white rounded-lg p-3 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            >
                                <option value="0">0° (Horizontal)</option>
                                <option value="45">45° (Diagonal)</option>
                                <option value="90">90° (Vertical)</option>
                                <option value="135">135° (Anti-Diagonal)</option>
                            </select>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading || !imageFile}
                            className="w-full bg-primary hover:bg-white hover:text-black text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 shadow-[0_0_15px_rgba(255,0,51,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Processing...' : 'Extract Texture'}
                        </button>
                    </form>
                </div>

                {/* --- HASIL (KANAN) --- */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Preview Gambar */}
                    <div className="glass-card p-6 rounded-2xl flex flex-col items-center justify-center min-h-[300px]">
                        <h6 className="text-gray-400 text-sm font-bold mb-4 w-full text-left border-b border-white/10 pb-2">IMAGE PREVIEW</h6>
                        {previewUrl ? (
                            <img src={previewUrl} className="max-h-[300px] rounded-lg border-2 border-primary/30 shadow-lg" alt="Preview" />
                        ) : (
                            <div className="text-gray-600 flex flex-col items-center">
                                <span className="material-symbols-outlined text-6xl mb-2">image</span>
                                <p>Waiting for input...</p>
                            </div>
                        )}
                    </div>

                    {/* Output Data */}
                    <div className="glass-card p-6 rounded-2xl">
                        <h6 className="text-gray-400 text-sm font-bold mb-4 border-b border-white/10 pb-2">EXTRACTION RESULTS</h6>
                        
                        {loading ? (
                            <div className="text-center py-10">
                                <div className="inline-block w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                                <p className="text-primary mt-3 animate-pulse">Analyzing Pixels...</p>
                            </div>
                        ) : result ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="text-primary border-b border-primary/30">
                                            <th className="py-3 px-4">Feature Name</th>
                                            <th className="py-3 px-4 text-right">Value</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-gray-300">
                                        {Object.entries(result).map(([key, value]) => (
                                            key !== 'status' && key !== 'message' && (
                                                <tr key={key} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                                    <td className="py-3 px-4 capitalize">{key.replace('_', ' ')}</td>
                                                    <td className="py-3 px-4 text-right font-mono text-primary-light">
                                                        {typeof value === 'number' ? value.toFixed(5) : value}
                                                    </td>
                                                </tr>
                                            )
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-600">
                                <span className="material-symbols-outlined text-4xl mb-2">bar_chart</span>
                                <p>Results will appear here.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Glcm;