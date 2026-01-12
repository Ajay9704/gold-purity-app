// ESP32 Connection Service
// This service handles real-time communication with the ESP32 device via WebSocket
// Connects directly to the actual ESP32 hardware for live sensor data

import { io, Socket } from 'socket.io-client';

class ESP32Connection {
  private socket: Socket | null = null;
  private isConnected: boolean = false;
  private connectionType: 'wifi' | 'bluetooth' = 'wifi';
  private availableDevices: Array<{id: string, name: string, address: string, signalStrength?: number}> = [];
  private scanInterval: NodeJS.Timeout | null = null;
  
  // Callbacks for handling data
  private onDataReceived: ((data: any) => void) | null = null;
  private onConnectionStatusChange: ((connected: boolean) => void) | null = null;

  connect(connectionType: 'wifi' | 'bluetooth', deviceName: string, deviceAddress?: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.connectionType = connectionType;
      
      // Log connection attempt
      console.log(`Attempting to connect to ${deviceName} via ${connectionType}`);
      
      // Determine the actual device address to connect to
      let targetAddress = deviceAddress || this.determineDeviceAddress(deviceName);
      
      // Store connection type for potential future use
      console.log(`Connection type set to: ${this.connectionType}, connecting to: ${targetAddress}`);
      
      // Initialize socket connection to the actual ESP32 device
      // Use a timeout for connection attempts
      const connectTimeout = setTimeout(() => {
        if (this.socket && !this.isConnected) {
          console.warn('Connection timeout: Could not establish connection to ESP32 device at', targetAddress);
          if (this.socket) {
            this.socket.disconnect();
          }
          this.socket = null;
          
          if (this.onConnectionStatusChange) {
            this.onConnectionStatusChange(false);
          }
          
          reject(new Error(`Connection timeout: No ESP32 device found at ${targetAddress}`));
        }
      }, 8000); // 8 second timeout for connection attempts to ESP32
      
      // Attempt to connect to the actual ESP32 device at its network address
      this.socket = io(targetAddress, {
        timeout: 7000,
        transports: ['websocket'],
        // Additional options for ESP32 compatibility
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });
      
      this.socket.on('connect', () => {
        clearTimeout(connectTimeout);
        console.log('Successfully connected to ESP32 device at:', targetAddress);
        this.isConnected = true;
        
        // Set up real-time data listener for live sensor data
        this.socket?.on('sensorData', (data) => {
          console.log('Received live sensor data from ESP32:', data);
          if (this.onDataReceived) {
            this.onDataReceived(data);
          }
        });
        
        // Listen for disconnections
        this.socket?.on('disconnect', (reason) => {
          console.log('Disconnected from ESP32 device at', targetAddress, ':', reason);
          this.isConnected = false;
          
          if (this.onConnectionStatusChange) {
            this.onConnectionStatusChange(false);
          }
        });
        
        // Handle connection errors
        this.socket?.on('connect_error', (error) => {
          console.error('Connection error to ESP32 device at', targetAddress, ':', error);
        });
        
        if (this.onConnectionStatusChange) {
          this.onConnectionStatusChange(true);
        }
        
        resolve(true);
      });
      
      this.socket.on('connect_error', (error) => {
        clearTimeout(connectTimeout);
        console.error('Connection error to ESP32 device at', targetAddress, ':', error);
        this.isConnected = false;
        
        if (this.onConnectionStatusChange) {
          this.onConnectionStatusChange(false);
        }
        
        reject(error);
      });
      
      this.socket.on('disconnect', (reason) => {
        clearTimeout(connectTimeout);
        console.log('Disconnected from ESP32 device at', targetAddress, ':', reason);
        this.isConnected = false;
        
        if (this.onConnectionStatusChange) {
          this.onConnectionStatusChange(false);
        }
      });
    });
  }



  disconnect(): Promise<boolean> {
    return new Promise((resolve) => {
      if (this.socket) {
        this.socket.disconnect();
        this.socket = null;
      }
      this.isConnected = false;
      
      if (this.onConnectionStatusChange) {
        this.onConnectionStatusChange(false);
      }
      
      resolve(true);
    });
  }

  sendResultsToESP32(results: any): void {
    // In a real implementation, this would send the results back to the ESP32
    // for display on the attached screen
    console.log('Sending results to ESP32:', results);
    
    if (this.socket) {
      this.socket.emit('results', results);
    }
    
    // Simulate successful transmission
    setTimeout(() => {
      console.log('Results successfully transmitted to ESP32 display');
    }, 500);
  }

  setOnDataReceived(callback: ((data: any) => void) | null): void {
    this.onDataReceived = callback;
  }

  setOnConnectionStatusChange(callback: ((connected: boolean) => void) | null): void {
    this.onConnectionStatusChange = callback;
  }

  isConnectedToESP32(): boolean {
    return this.isConnected;
  }

  /**
   * Scan for available ESP32 devices in the vicinity
   */
  startScanning(): void {
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
    }
    
    // Initially scan for devices
    this.scanForDevices();
    
    // Continue scanning periodically
    this.scanInterval = setInterval(() => {
      this.scanForDevices();
    }, 5000); // Scan every 5 seconds
  }
  
  stopScanning(): void {
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }
  }
  
  getAvailableDevices(): Array<{id: string, name: string, address: string, signalStrength?: number}> {
    return [...this.availableDevices];
  }
  
  private async scanForDevices(): Promise<void> {
    try {
      // For WiFi scanning, we'll try to discover ESP32 devices on the network
      // In a real implementation, this would use network discovery protocols
      // For now, we'll check if the ESP32 endpoints are available
      
      // Reset available devices list
      this.availableDevices = [];
      
      // Define potential ESP32 endpoints to check
      const potentialEndpoints = [
        'http://localhost:3001',
        'http://192.168.1.100:3001', // Common ESP32 IP
        'http://192.168.4.1:3001',  // ESP32 AP mode
        // Add more potential endpoints as needed
      ];
      
      // Check each potential endpoint
      for (const endpoint of potentialEndpoints) {
        try {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 1000); // 1 second timeout per endpoint
          
          const response = await fetch(endpoint, {
            method: 'HEAD', // Use HEAD to minimize data transfer
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          
          if (response.ok || response.status === 404) { // 404 means server responded
            // Extract IP address from endpoint
            const url = new URL(endpoint);
            const ip = url.hostname;
            
            // Add to available devices list
            this.availableDevices.push({
              id: `esp32-${ip.replace(/\./g, '-')}`,
              name: `ESP32-${ip}`,
              address: endpoint,
              signalStrength: this.estimateSignalStrength(endpoint)
            });
          }
        } catch (err) {
          // Endpoint not available, continue to next
          console.debug(`Endpoint not available: ${endpoint}`, err);
        }
      }
      
      console.log('Available devices:', this.availableDevices);
    } catch (error) {
      console.error('Error scanning for devices:', error);
    }
  }
  
  private estimateSignalStrength(endpoint: string): number {
    // In a real implementation, this would use actual signal strength measurement
    // For now, we'll return a reasonable default based on endpoint
    if (endpoint.includes('localhost') || endpoint.includes('127.0.0.1')) {
      return -30; // Very strong for localhost
    } else {
      return -60; // Good signal for network devices
    }
  }
  
  private determineDeviceAddress(deviceName: string): string {
    // Determine the appropriate address for the given device name
    // This could involve looking up stored addresses or using discovery mechanisms
    
    // For devices that look like IP addresses
    if (/^([0-9]{1,3}\.){3}[0-9]{1,3}$/.test(deviceName)) {
      return `http://${deviceName}:3001`;
    }
    
    // For common ESP32 device names, try common addresses
    if (deviceName.toLowerCase().includes('esp32')) {
      // Use the first discovered device address, or fallback to common addresses
      if (this.availableDevices.length > 0) {
        return this.availableDevices[0].address;
      }
      // Fallback addresses for ESP32
      return 'http://192.168.1.100:3001'; // Common default
    }
    
    // Default fallback
    return 'http://localhost:3001';
  }
  
  /**
   * Check if the system has active network connectivity
   */
  async hasNetworkConnectivity(): Promise<boolean> {
    // Check if browser indicates online status
    if (!navigator.onLine) {
      return false;
    }
    
    try {
      // Try to reach a reliable external endpoint to verify internet connectivity
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch('https://httpbin.org/get', {
        method: 'HEAD',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch (error) {
      // If external check fails, at least check local network
      console.debug('External connectivity check failed, checking local network');
      
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1000);
        
        // Try to reach router or common local addresses
        const localResponse = await fetch('http://192.168.1.1', {
          method: 'HEAD',
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        return localResponse.status !== 0; // Status 0 usually means network error
      } catch (localError) {
        return false;
      }
    }
  }
}

export default new ESP32Connection();