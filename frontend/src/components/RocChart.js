import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const RocChart = ({ fpr, tpr, auc }) => {
  const dataPoints = fpr.map((val, index) => ({ x: val, y: tpr[index] }));
  dataPoints.sort((a, b) => a.x - b.x);

  const data = {
    datasets: [
      {
        label: `ROC Curve (AUC = ${auc.toFixed(4)})`,
        data: dataPoints,
        borderColor: '#ff0033', // Merah Neon
        backgroundColor: 'rgba(255, 0, 51, 0.2)',
        pointBackgroundColor: '#fff',
        fill: true,
        tension: 0.3,
        pointRadius: 3,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        labels: { color: '#ccc' } // Label Legend Putih
      },
      tooltip: {
        backgroundColor: 'rgba(0,0,0,0.8)',
        titleColor: '#ff0033',
        bodyColor: '#fff',
        borderColor: 'rgba(255, 0, 51, 0.5)',
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        type: 'linear',
        min: 0,
        max: 1,
        title: { display: true, text: 'False Positive Rate', color: '#888' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' }, // Grid tipis
        ticks: { color: '#aaa' }
      },
      y: {
        type: 'linear',
        min: 0,
        max: 1,
        title: { display: true, text: 'True Positive Rate', color: '#888' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
        ticks: { color: '#aaa' }
      },
    },
  };

  return <Line options={options} data={data} />;
};

export default RocChart;