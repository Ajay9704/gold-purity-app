import React from 'react';
import { Line } from 'react-chartjs-2';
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface SensorData {
  galvanic: number;
  thermal: number;
  vibrational: number;
  timestamp: number;
}

interface SensorDataDisplayProps {
  sensorData: SensorData | null;
}

const SensorDataDisplay: React.FC<SensorDataDisplayProps> = ({ sensorData }) => {
  // Sample data for chart visualization
  // Prepare chart data with live sensor readings
  const chartData = {
    labels: ['Galvanic', 'Thermal', 'Vibrational'],
    datasets: [
      {
        label: 'Live Sensor Readings',
        data: sensorData ? [sensorData.galvanic, sensorData.thermal, sensorData.vibrational] : [0, 0, 0],
        borderColor: sensorData ? 'rgb(75, 192, 192)' : 'rgb(200, 200, 200)',
        backgroundColor: sensorData ? 'rgba(75, 192, 192, 0.2)' : 'rgba(200, 200, 200, 0.2)',
        borderWidth: sensorData ? 2 : 1,
        pointRadius: sensorData ? 4 : 0,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    animation: {
      duration: 300, // Animation duration for real-time updates
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: sensorData ? 'Live Sensor Data Feed' : 'Waiting for Sensor Data',
      },
      tooltip: {
        enabled: !!sensorData, // Only show tooltips when data is available
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Value'
        }
      }
    }
  };

  return (
    <div className="sensor-data-display">
      <h2>Sensor Data</h2>
      <div className="sensor-values">
        <div className="sensor-value-card">
          <h3>Galvanic Method</h3>
          <div className="value-display">
            {sensorData ? (
              <span className="sensor-value live-data">{sensorData.galvanic.toFixed(2)} V</span>
            ) : (
              <span className="sensor-value no-data">No data</span>
            )}
          </div>
          <p className="sensor-description">Measures galvanic potential difference</p>
          {sensorData && (
            <div className="timestamp">Last updated: {new Date(sensorData.timestamp).toLocaleTimeString()}</div>
          )}
        </div>

        <div className="sensor-value-card">
          <h3>Thermal Method</h3>
          <div className="value-display">
            {sensorData ? (
              <span className="sensor-value live-data">{sensorData.thermal.toFixed(2)} °C</span>
            ) : (
              <span className="sensor-value no-data">No data</span>
            )}
          </div>
          <p className="sensor-description">Monitors thermal diffusivity</p>
          {sensorData && (
            <div className="timestamp">Last updated: {new Date(sensorData.timestamp).toLocaleTimeString()}</div>
          )}
        </div>

        <div className="sensor-value-card">
          <h3>Vibrational Method</h3>
          <div className="value-display">
            {sensorData ? (
              <span className="sensor-value live-data">{sensorData.vibrational.toFixed(2)}</span>
            ) : (
              <span className="sensor-value no-data">No data</span>
            )}
          </div>
          <p className="sensor-description">Calculates Q-factor from vibration decay</p>
          {sensorData && (
            <div className="timestamp">Last updated: {new Date(sensorData.timestamp).toLocaleTimeString()}</div>
          )}
        </div>
      </div>

      <div className="sensor-chart">
        <Line data={chartData} options={chartOptions} />
      </div>
    </div>
  );
};

export default SensorDataDisplay;