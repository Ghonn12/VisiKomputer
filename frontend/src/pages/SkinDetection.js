import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import RocChart from '../components/RocChart';

const SkinDetection = () => {
    const [algorithm, setAlgorithm] = useState('knn');
    const [kValue, setKValue] = useState(3);
    const [imageFile, setImageFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [result, setResult] = useState(null);
    const [showRoc, setShowRoc] = useState(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isCameraReady, setIsCameraReady] = useState(false);

    useEffect(() => {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then(stream => {
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        setIsCameraReady(true);
                    }
                })
                .catch(err => console.error("Camera Error:", err));
        }
    }, []);

    const handleFileChange = (e) => setImageFile(e.target.files[0]);

    const handleProcessUpload = async (e) => {
        e.preventDefault();
        if (!imageFile) return alert("Pilih gambar!");
        setLoading(true); setError(''); setResult(null); setShowRoc(false);

        const formData = new FormData();
        formData.append('image', imageFile);
        formData.append('algorithm', algorithm);
        formData.append('k_value', kValue);
        formData.append('color_space', 'RGB');

        try {
            const res = await axios.post('http://localhost:5000/skin_process', formData);
            if (res.data.status === 'success') {
                setResult(res.data);
                if (res.data.roc_auc) setShowRoc(true);
            } else setError(res.data.message);
        } catch (err) { setError("Server Error"); } 
        finally { setLoading(false); }
    };

    const handleCapture = async () => {
        if (!videoRef.current || !canvasRef.current) return;
        const context = canvasRef.current.getContext('2d');
        context.drawImage(videoRef.current, 0, 0, 400, 300);
        const dataURL = canvasRef.current.toDataURL('image/jpeg');

        setLoading(true); setError('');
        
        try {
            const res = await axios.post('http://localhost:5000/skin_camera_process', {
                image: dataURL, algorithm, k_value: kValue, color_space: 'RGB'
            });
            
            if (res.data.status === 'success') {
                setResult({
                    camera_image_base64: res.data.image,
                    fpr: res.data.fpr, tpr: res.data.tpr, roc_auc: res.data.roc_auc
                });
                 if (res.data.roc_auc) setShowRoc(true);
            } else setError(res.data.message);
        } catch (err) { setError("Camera Process Failed"); } 
        finally { setLoading(false); }
    };

    const getImageUrl = (path) => path ? `http://localhost:5000${path}` : '';

    return (
        <div className="w-full max-w-6xl mx-auto">
            <div className="mb-8 border-l-4 border-primary pl-4">
                <h2 className="text-3xl font-bold text-white">Skin Detection</h2>
                <p className="text-gray-400">Segmentation using KNN, MLP & Naive Bayes</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* --- CONFIGURATION --- */}
                <div className="space-y-6">
                    <div className="glass-card p-6 rounded-2xl">
                        <h5 className="flex items-center text-xl font-bold text-primary mb-6">
                            <span className="material-symbols-outlined mr-2">settings</span> Setup
                        </h5>
                        <form onSubmit={handleProcessUpload} className="space-y-4">
                            <div>
                                <label className="text-sm text-gray-400">Algorithm</label>
                                <select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 text-white rounded-lg p-2 mt-1 focus:border-primary outline-none">
                                    <option value="knn">K-Nearest Neighbor (KNN)</option>
                                    <option value="mlp">Multilayer Perceptron (MLP)</option>
                                    <option value="nb">Naive Bayes</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400">K-Value (KNN Only)</label>
                                <select value={kValue} onChange={(e) => setKValue(e.target.value)} disabled={algorithm !== 'knn'}
                                    className="w-full bg-black/40 border border-white/10 text-white rounded-lg p-2 mt-1 focus:border-primary outline-none disabled:opacity-30">
                                    {[1, 3, 5, 7, 9, 11, 15].map(k => <option key={k} value={k}>K = {k}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm text-gray-400">Upload Image</label>
                                <input type="file" accept="image/*" onChange={handleFileChange}
                                    className="block w-full text-xs text-gray-400 file:mr-2 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-primary/20 file:text-primary mt-1 cursor-pointer bg-black/40 rounded-lg border border-white/10"/>
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-white hover:text-black text-white font-bold py-2 rounded-lg transition-all">
                                {loading ? 'Scanning...' : 'Process Image'}
                            </button>
                        </form>
                    </div>

                    {/* ROC CHART TOGGLE */}
                    <div className="glass-card p-6 rounded-2xl text-center">
                         <h6 className="text-gray-400 font-bold mb-3">Model Evaluation</h6>
                         <button 
                            onClick={() => setShowRoc(!showRoc)}
                            disabled={!result || !result.roc_auc}
                            className={`w-full py-2 rounded border border-dashed transition-all ${showRoc ? 'border-primary text-primary' : 'border-gray-600 text-gray-400 hover:border-white hover:text-white'}`}
                        >
                            {showRoc ? 'Hide ROC Curve' : 'Show ROC Curve'}
                        </button>
                        {showRoc && result?.roc_auc && (
                            <div className="mt-4 p-2 bg-black/40 rounded border border-white/5">
                                <RocChart fpr={result.fpr} tpr={result.tpr} auc={result.roc_auc} />
                            </div>
                        )}
                    </div>
                </div>

                {/* --- RESULTS AREA --- */}
                <div className="lg:col-span-2 space-y-6">
                    {error && <div className="p-4 bg-red-900/20 border border-red-500 text-red-500 rounded-lg">{error}</div>}

                    <div className="glass-card p-6 rounded-2xl">
                        <h5 className="text-white font-bold mb-4 flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">compare</span> Segmentation Result
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <p className="text-xs text-gray-500 uppercase">Original</p>
                                <div className="aspect-square bg-black/40 rounded-lg border border-white/10 flex items-center justify-center overflow-hidden relative">
                                    {loading ? <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"/> : 
                                     result?.original_image ? <img src={getImageUrl(result.original_image)} className="w-full h-full object-contain" alt="Original"/> : 
                                     <span className="text-gray-700">No Image</span>}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <p className="text-xs text-gray-500 uppercase">Segmented Mask</p>
                                <div className="aspect-square bg-black/40 rounded-lg border border-primary/30 flex items-center justify-center overflow-hidden relative">
                                    {loading ? <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"/> : 
                                     result ? (result.segmented_image ? <img src={getImageUrl(result.segmented_image)} className="w-full h-full object-contain" alt="Res"/> : 
                                     result.camera_image_base64 ? <img src={result.camera_image_base64} className="w-full h-full object-contain" alt="Res"/> : null) :
                                     <span className="text-gray-700">No Result</span>}
                                     {/* Overlay Scan Effect */}
                                     {loading && <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/20 to-transparent animate-float h-full w-full"></div>}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CAMERA SECTION */}
                    <div className="glass-card p-6 rounded-2xl text-center">
                        <h5 className="text-white font-bold mb-4 flex items-center justify-center gap-2">
                            <span className="material-symbols-outlined text-primary">videocam</span> Live Detection
                        </h5>
                        <div className="relative inline-block rounded-lg overflow-hidden border-2 border-white/10">
                            <video ref={videoRef} width="400" height="300" autoPlay playsInline className="bg-black transform scale-x-[-1]"></video>
                            <canvas ref={canvasRef} width="400" height="300" className="hidden"></canvas>
                            <div className="absolute inset-0 pointer-events-none border border-primary/30 rounded-lg"></div>
                            {/* Crosshair UI */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 border border-primary/50 rounded-full opacity-50"></div>
                        </div>
                        <br/>
                        <button onClick={handleCapture} disabled={loading || !isCameraReady} 
                            className="mt-4 bg-white/10 hover:bg-primary hover:text-black text-white px-6 py-2 rounded-full font-bold transition-all flex items-center gap-2 mx-auto">
                            <span className="material-symbols-outlined">camera</span> Capture Frame
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SkinDetection;