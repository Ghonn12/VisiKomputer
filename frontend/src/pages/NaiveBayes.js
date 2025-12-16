import React, { useState } from 'react';
import axios from 'axios';

const NaiveBayes = () => {
    const [formData, setFormData] = useState({
        penghasilan: 'Rendah', pekerjaan: 'PNS', promo1: 'Ada',
        usia: 'Muda', pendapatan: 'Rendah', promo2: 'Ya'
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = async (e) => {
        e.preventDefault(); setLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/api/tugas4/predict', formData);
            setResult(res.data);
        } catch (err) { alert("Error"); } 
        finally { setLoading(false); }
    };

    // Helper component untuk Select Input
    const SelectGroup = ({ label, name, value, options }) => (
        <div className="mb-4">
            <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">{label}</label>
            <select name={name} value={value} onChange={handleChange}
                className="w-full bg-black/40 border border-white/10 text-white rounded p-2 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all">
                {options.map(opt => <option key={opt} value={opt} className="bg-black">{opt}</option>)}
            </select>
        </div>
    );

    return (
        <div className="w-full max-w-6xl mx-auto">
            <div className="mb-8 border-l-4 border-primary pl-4">
                <h2 className="text-3xl font-bold text-white">Naive Bayes</h2>
                <p className="text-gray-400">Probabilistic Classification Models</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* --- FORM INPUT --- */}
                <div className="lg:col-span-1">
                    <div className="glass-card p-6 rounded-2xl sticky top-24">
                        <h5 className="text-xl font-bold text-primary mb-6 flex items-center gap-2">
                            <span className="material-symbols-outlined">input</span> Input Data
                        </h5>
                        <form onSubmit={handleSubmit}>
                            {/* Model 1 Section */}
                            <div className="mb-6 p-4 rounded border border-white/10 bg-white/5 relative">
                                <span className="absolute -top-3 left-3 bg-black px-2 text-xs text-primary font-bold">MODEL 1</span>
                                <SelectGroup label="Penghasilan" name="penghasilan" value={formData.penghasilan} options={['Rendah', 'Sedang', 'Tinggi']} />
                                <SelectGroup label="Pekerjaan" name="pekerjaan" value={formData.pekerjaan} options={['PNS', 'Swasta', 'Mahasiswa']} />
                                <SelectGroup label="Promo" name="promo1" value={formData.promo1} options={['Ada', 'Tidak']} />
                            </div>

                            {/* Model 2 Section */}
                            <div className="mb-6 p-4 rounded border border-white/10 bg-white/5 relative">
                                <span className="absolute -top-3 left-3 bg-black px-2 text-xs text-yellow-500 font-bold">MODEL 2</span>
                                <SelectGroup label="Usia" name="usia" value={formData.usia} options={['Muda', 'Tengah', 'Tua']} />
                                <SelectGroup label="Pendapatan" name="pendapatan" value={formData.pendapatan} options={['Rendah', 'Sedang', 'Tinggi']} />
                                <SelectGroup label="Promo" name="promo2" value={formData.promo2} options={['Ya', 'Tidak']} />
                            </div>

                            <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-white hover:text-black text-white font-bold py-3 rounded transition-all shadow-lg shadow-primary/20">
                                {loading ? 'Calculating...' : 'Run Prediction'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* --- RESULTS --- */}
                <div className="lg:col-span-2 space-y-6">
                    {!result ? (
                        <div className="glass-card p-12 rounded-2xl flex flex-col items-center justify-center text-gray-600 h-full min-h-[400px]">
                            <span className="material-symbols-outlined text-6xl mb-4 animate-pulse-slow">neurology</span>
                            <p className="text-lg">Waiting for data input...</p>
                        </div>
                    ) : (
                        <>
                            {/* Result Card 1 */}
                            {result.result_nb1 && (
                                <div className="glass-card p-6 rounded-2xl border-l-4 border-primary">
                                    <h5 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2 flex justify-between">
                                        Model 1 Results <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">Pandas DF</span>
                                    </h5>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-3">
                                            <div className="bg-black/30 p-3 rounded">
                                                <p className="text-xs text-gray-500">Manual Prediction</p>
                                                <p className="text-xl font-bold text-green-400">{result.result_nb1.manual_prediction}</p>
                                            </div>
                                            <div className="bg-black/30 p-3 rounded">
                                                <p className="text-xs text-gray-500">Sklearn Prediction</p>
                                                <p className="text-xl font-bold text-blue-400">{result.result_nb1.sklearn_prediction}</p>
                                            </div>
                                        </div>
                                        <div className="bg-black/30 p-3 rounded text-xs font-mono text-gray-300 overflow-hidden">
                                            <p className="text-gray-500 mb-1">Posterior Probabilities:</p>
                                            <pre>{JSON.stringify(result.result_nb1.manual_posterior, null, 2)}</pre>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Result Card 2 */}
                            {result.result_nb2 && (
                                <div className="glass-card p-6 rounded-2xl border-l-4 border-yellow-500">
                                    <h5 className="text-lg font-bold text-white mb-4 border-b border-white/10 pb-2 flex justify-between">
                                        Model 2 Results <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-1 rounded">List/Numpy</span>
                                    </h5>
                                    <div className="flex items-center justify-between bg-black/30 p-4 rounded">
                                        <div>
                                            <p className="text-sm text-gray-400">Input Vector</p>
                                            <p className="font-mono text-sm">{Object.values(result.result_nb2.input).join('  |  ')}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm text-gray-400">Decision</p>
                                            <p className="text-2xl font-bold text-yellow-400">{result.result_nb2.prediction}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default NaiveBayes;