import React, { useEffect, useState } from 'react';
import axios from 'axios';

const DecisionTree = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('http://localhost:5000/api/tugas3')
            .then(res => {
                console.log("STRUCTURE CHECK:", res.data.gains); // Cek console browser (F12)
                setData(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching tree data:", err);
                setLoading(false);
            });
    }, []);

    // --- FUNGSI FORMATTER (SOLUSI ERROR) ---
    // Fungsi ini memastikan apapun datanya, akan diubah jadi Teks/Angka yang aman
    const safeRender = (value) => {
        if (value === null || value === undefined) return "-";
        if (typeof value === 'number') return value.toFixed(5);
        if (typeof value === 'object') return JSON.stringify(value); // Ubah objek jadi string
        return String(value);
    };

    const renderGainRows = () => {
        if (!data || !data.gains) return <tr><td colSpan="2" className="text-center p-4">No Data</td></tr>;

        let itemsToRender = [];

        // NORMALISASI DATA
        // Kita ubah semua format data menjadi array standar: [[Key, Value], [Key, Value]]
        
        if (Array.isArray(data.gains)) {
            // Jika formatnya List: [{'Outlook': 0.1}, {'Wind': 0.2}]
            itemsToRender = data.gains.map(item => {
                // Jika item adalah objek {Outlook: 0.1}
                if (typeof item === 'object' && item !== null) {
                    const keys = Object.keys(item);
                    if (keys.length > 0) {
                        const keyName = keys[0]; // Ambil "Outlook"
                        return [keyName, item[keyName]]; // Return ["Outlook", 0.1]
                    }
                }
                return ["Unknown", item];
            });
        } else if (typeof data.gains === 'object') {
            // Jika formatnya Dictionary: {'Outlook': 0.1, 'Wind': 0.2}
            itemsToRender = Object.entries(data.gains);
        }

        // RENDER KE TABEL
        return itemsToRender.map(([key, val], idx) => (
            <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                <td className="p-3 font-bold">{String(key)}</td>
                <td className="p-3 font-mono text-primary-light">
                    {/* Gunakan safeRender agar tidak error Object invalid */}
                    {safeRender(val)}
                </td>
            </tr>
        ));
    };

    if (loading) return (
        <div className="flex h-[50vh] items-center justify-center">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="w-full max-w-5xl mx-auto">
            <div className="mb-8 border-l-4 border-primary pl-4">
                <h2 className="text-3xl font-bold text-white">Decision Tree</h2>
                <p className="text-gray-400">Play Golf Dataset Analysis (ID3 Algorithm)</p>
            </div>

            {/* INFO GAIN TABLE */}
            <div className="glass-card p-6 rounded-2xl mb-6">
                <h5 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined">bar_chart</span> Information Gain
                </h5>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-primary/20 text-primary">
                            <tr>
                                <th className="p-3 rounded-tl-lg">Attribute</th>
                                <th className="p-3 rounded-tr-lg">Gain Value</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-300">
                            {renderGainRows()}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MANUAL TREE STRUCTURE */}
            <div className="glass-card p-6 rounded-2xl mb-6">
                <h5 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined">account_tree</span> Manual ID3 Structure
                </h5>
                <pre className="bg-black/50 p-4 rounded-lg text-sm text-green-400 font-mono overflow-x-auto border border-white/10 shadow-inner">
                    {/* Gunakan safeRender juga di sini jaga-jaga */}
                    {typeof data?.manual_tree === 'object' 
                        ? JSON.stringify(data.manual_tree, null, 2) 
                        : data?.manual_tree || "No tree data generated."}
                </pre>
            </div>

            {/* SKLEARN VISUALIZATION */}
            <div className="glass-card p-6 rounded-2xl text-center">
                <h5 className="text-xl font-bold text-white mb-6">Sklearn Visualization</h5>
                <div className="inline-block bg-white/90 p-4 rounded-lg shadow-lg">
                    {data?.sklearn_tree ? (
                        <img 
                            src={`data:image/png;base64,${data.sklearn_tree}`} 
                            className="max-w-full h-auto rounded" 
                            alt="Tree Visualization" 
                        />
                    ) : (
                        <div className="text-black p-4">
                            <p>No Visualization Data Available.</p>
                            <small className="text-gray-500">Pastikan graphviz terinstall di backend.</small>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DecisionTree;