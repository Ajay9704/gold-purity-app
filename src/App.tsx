import { useState, useEffect } from 'react';
import './App.css';
import ConnectionManager from './components/ConnectionManager';
import SensorDataDisplay from './components/SensorDataDisplay';
import MLProcessor from './components/MLProcessor';
import ResultsDisplay from './components/ResultsDisplay'; // Ensure ResultsDisplay component is properly exported
import esp32Service from './services/esp32Connection';

interface SensorData {
  galvanic: number;
  thermal: number;
  vibrational: number;
  timestamp: number;
}

interface ProcessingResult {
  galvanic: number;
  thermal: number;
  vibrational: number;
  timestamp: number;
}

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [processingResult, setProcessingResult] = useState<ProcessingResult | null>(null);
  
  // Set up ESP32 data listener
  useEffect(() => {
    const handleDataReceived = (data: any) => {
      setSensorData(data);
    };
    
    esp32Service.setOnDataReceived(handleDataReceived);
    
    return () => {
      esp32Service.setOnDataReceived(null);
    };
  }, []);
  
  // Handle processed results from ML processor
  const handleMLResult = (result: ProcessingResult) => {
    setProcessingResult(result);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Gold Purity Testing System</h1>
      </header>
      
      <main className="app-main">
        <ConnectionManager isConnected={isConnected} setIsConnected={setIsConnected} />
        
        {isConnected && (
          <>
            <SensorDataDisplay sensorData={sensorData} />
            <MLProcessor sensorData={sensorData} onResult={handleMLResult} />
            <ResultsDisplay testResult={processingResult} />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
