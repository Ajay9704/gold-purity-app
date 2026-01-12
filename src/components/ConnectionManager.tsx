import React, { useState, useEffect } from 'react';
import esp32Service from '../services/esp32Connection';

interface ConnectionManagerProps {
  isConnected: boolean;
  setIsConnected: (connected: boolean) => void;
}

const ConnectionManager: React.FC<ConnectionManagerProps> = ({ isConnected, setIsConnected }) => {
  const [connectionType, setConnectionType] = useState<'wifi' | 'bluetooth'>('wifi');
  const [deviceName, setDeviceName] = useState<string>('ESP32-GoldTester');
  const [connecting, setConnecting] = useState<boolean>(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [availableDevices, setAvailableDevices] = useState<Array<{id: string, name: string, address: string, signalStrength?: number}>>([]);
  const [scanning, setScanning] = useState<boolean>(false);

  useEffect(() => {
    // Set up connection status listener
    const handleConnectionStatus = (connected: boolean) => {
      setIsConnected(connected);
      setConnecting(false); // Stop showing connecting state when connection status changes
    };
    
    esp32Service.setOnConnectionStatusChange(handleConnectionStatus);
    
    // Check initial connection status
    setIsConnected(esp32Service.isConnectedToESP32());
    
    // Set up online/offline status listeners
    const handleOnline = () => {
      setIsOnline(true);
      // Re-scan for devices when coming online
      setScanning(true);
      esp32Service.startScanning();
    };
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Initial check
    setIsOnline(navigator.onLine);
    
    // Start scanning for available devices
    setScanning(true);
    esp32Service.startScanning();
    
    // Update available devices periodically
    const deviceUpdateInterval = setInterval(() => {
      const devices = esp32Service.getAvailableDevices();
      setAvailableDevices(devices);
    }, 2000);
    
    return () => {
      esp32Service.setOnConnectionStatusChange(null);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      esp32Service.stopScanning();
      clearInterval(deviceUpdateInterval);
    };
  }, [setIsConnected]);

  const handleConnect = async () => {
    // Check if we have network connectivity
    const hasConnectivity = await esp32Service.hasNetworkConnectivity();
    if (!hasConnectivity) {
      setConnectionError('No network connection available. Please check your WiFi or internet connection.');
      return;
    }
    
    setConnecting(true);
    setConnectionError(null);
    
    try {
      // Find the selected device's address from available devices
      const selectedDevice = availableDevices.find(device => device.name === deviceName);
      const deviceAddress = selectedDevice ? selectedDevice.address : undefined;
      
      await esp32Service.connect(connectionType, deviceName, deviceAddress);
    } catch (error: any) {
      console.error('Connection failed:', error);
      setConnecting(false);
      setConnectionError(error.message || 'Failed to connect to ESP32 device');
    }
  };

  const handleDisconnect = async () => {
    try {
      await esp32Service.disconnect();
    } catch (error) {
      console.error('Disconnection failed:', error);
    }
  };

  return (
    <div className="connection-manager">
      <h2>ESP32 Connection</h2>
      <div className="connection-controls">
        <div className="connection-type-selector">
          <label>
            <input
              type="radio"
              value="wifi"
              checked={connectionType === 'wifi'}
              onChange={() => setConnectionType('wifi')}
            />
            WiFi
          </label>
          <label>
            <input
              type="radio"
              value="bluetooth"
              checked={connectionType === 'bluetooth'}
              onChange={() => setConnectionType('bluetooth')}
            />
            Bluetooth
          </label>
        </div>

        <div className="device-selection">
          <label htmlFor="device-select">Available Devices:</label>
          {scanning ? (
            <div className="scanning-indicator">Scanning for devices...</div>
          ) : availableDevices.length > 0 ? (
            <select
              id="device-select"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              className="device-dropdown"
            >
              {availableDevices.map(device => (
                <option key={device.id} value={device.name}>
                  {device.name} {device.signalStrength ? `(Signal: ${device.signalStrength}dBm)` : ''} - {device.address}
                </option>
              ))}
            </select>
          ) : (
            <div className="no-devices-found">
              No ESP32 devices found. Make sure your device is powered on and connected to the same network.
            </div>
          )}
          <button 
            type="button" 
            onClick={() => {
              setScanning(true);
              esp32Service.startScanning();
              setTimeout(() => {
                const devices = esp32Service.getAvailableDevices();
                setAvailableDevices(devices);
                setScanning(false);
              }, 2000);
            }}
            disabled={scanning}
            className="refresh-btn"
          >
            {scanning ? 'Scanning...' : 'Refresh'}
          </button>
        </div>

        <div className="connection-status">
          <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
          {connecting && (
            <span className="connecting-text">(attempting connection...)</span>
          )}
        </div>

        <div className="connection-actions">
          {!isConnected ? (
            <>
              <button 
                onClick={handleConnect} 
                disabled={connecting || !isOnline}
                className="connect-btn"
              >
                {connecting ? 'Connecting...' : !isOnline ? 'No Network' : 'Connect to ESP32'}
              </button>
              {connectionError && (
                <div className="connection-error">
                  {connectionError}
                </div>
              )}
              {!isOnline && (
                <div className="network-warning">
                  Please connect to WiFi or internet to enable ESP32 connection.
                </div>
              )}
            </>
          ) : (
            <button 
              onClick={handleDisconnect}
              className="disconnect-btn"
            >
              Disconnect
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConnectionManager;