import React, { useEffect } from 'react';
import esp32Service from '../services/esp32Connection';

interface TestResult {
  galvanic: number;
  thermal: number;
  vibrational: number;
  timestamp: number;
}

interface ResultsDisplayProps {
  testResult: TestResult | null;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ testResult }) => {
  // Send results to ESP32 when they change
  useEffect(() => {
    if (testResult) {
      // Send raw sensor data to ESP32 for display on attached screen
      esp32Service.sendResultsToESP32(testResult);
    }
  }, [testResult]);

  return (
    <div className="results-display">
      <h2>Test Results</h2>
      
      {testResult ? (
        <div className="results-container">
          <div className="result-summary">
            <div className="status-badge">
              TEST COMPLETE
            </div>
            
            <div className="result-metrics">
              <div className="metric">
                <h3>Galvanic Value</h3>
                <div className="metric-value">{testResult.galvanic.toFixed(2)} V</div>
              </div>
              
              <div className="metric">
                <h3>Thermal Value</h3>
                <div className="metric-value">{testResult.thermal.toFixed(2)} °C</div>
              </div>
              
              <div className="metric">
                <h3>Vibrational Value</h3>
                <div className="metric-value">{testResult.vibrational.toFixed(2)}</div>
              </div>
            </div>
          </div>
          
          <div className="detailed-results">
            <h3>Detailed Analysis</h3>
            <div className="analysis-grid">
              <div className="analysis-item">
                <span className="label">Galvanic Reading:</span>
                <span className="value">{testResult.galvanic.toFixed(2)} V</span>
              </div>
              <div className="analysis-item">
                <span className="label">Thermal Reading:</span>
                <span className="value">{testResult.thermal.toFixed(2)} °C</span>
              </div>
              <div className="analysis-item">
                <span className="label">Vibrational Reading:</span>
                <span className="value">{testResult.vibrational.toFixed(2)}</span>
              </div>
              <div className="analysis-item">
                <span className="label">Timestamp:</span>
                <span className="value">{new Date(testResult.timestamp).toLocaleString()}</span>
              </div>
              <div className="analysis-item">
                <span className="label">Status:</span>
                <span className="value">Complete</span>
              </div>
            </div>
          </div>
          
          <div className="transmission-info">
            <h3>Results Transmission</h3>
            <p>The results are being transmitted to:</p>
            <ul>
              <li>Web Interface (Current Display)</li>
              <li>ESP32 Device Display</li>
            </ul>
            <p className="transmission-note">
              Both displays will show the same results for verification and convenience.
            </p>
          </div>
        </div>
      ) : (
        <div className="no-results">
          <p>Waiting for sensor data from ESP32...</p>
          <p>Connect to ESP32 and run a test to see results here.</p>
        </div>
      )}
    </div>
  );
};

// Explicitly export the component
export default ResultsDisplay;