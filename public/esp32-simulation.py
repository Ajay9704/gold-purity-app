"""
ESP32 Simulation Script
This script simulates the ESP32 device that would collect sensor data and communicate with the web app.
In a real implementation, this would run on the actual ESP32 device.
"""

import json
import time
import random
from datetime import datetime

class ESP32Simulator:
    def __init__(self):
        self.is_connected = False
        self.is_running = False
        
    def connect_to_web_app(self):
        """Simulate connecting to the web application"""
        print("Attempting to connect to web application...")
        time.sleep(1)  # Simulate connection delay
        self.is_connected = True
        print("Connected to web application!")
        return True
    
    def disconnect(self):
        """Disconnect from the web application"""
        self.is_connected = False
        self.is_running = False
        print("Disconnected from web application")
    
    def read_galvanic_sensor(self):
        """Simulate reading galvanic sensor data"""
        # Simulate galvanic potential measurement (0-1.5V)
        return round(random.uniform(0.1, 1.5), 2)
    
    def read_thermal_sensor(self):
        """Simulate reading thermal sensor data"""
        # Simulate temperature reading (25-75°C)
        return round(random.uniform(25.0, 75.0), 2)
    
    def read_vibrational_sensor(self):
        """Simulate reading vibrational sensor data"""
        # Simulate vibrational measurement (0-1 normalized)
        return round(random.uniform(0.1, 1.0), 2)
    
    def collect_sensor_data(self):
        """Collect data from all sensors"""
        data = {
            "galvanic": self.read_galvanic_sensor(),
            "thermal": self.read_thermal_sensor(),
            "vibrational": self.read_vibrational_sensor(),
            "timestamp": datetime.now().isoformat()
        }
        return data
    
    def send_data_to_web_app(self, data):
        """Simulate sending data to the web application"""
        # In a real implementation, this would send data via WiFi/Bluetooth
        print(f"Sending sensor data to web app: {json.dumps(data)}")
    
    def display_results_on_lcd(self, results):
        """Simulate displaying results on an LCD screen attached to ESP32"""
        print(f"Displaying results on ESP32 LCD:")
        if 'purity' in results:
            # Old format with ML results
            print(f"  Purity: {results['purity']}%")
            print(f"  Karat:  {results['karat']}K")
            print(f"  Conf:   {results['confidence']}%")
            print(f"  Status: {results['status']}")
        else:
            # New format with raw sensor data
            print(f"  Galvanic: {results.get('galvanic', 'N/A')} V")
            print(f"  Thermal:  {results.get('thermal', 'N/A')} °C")
            print(f"  Vibra.:   {results.get('vibrational', 'N/A')}")
            print(f"  Status:   Complete")
    
    def start_data_collection(self):
        """Start collecting and sending sensor data"""
        if not self.is_connected:
            print("Error: Not connected to web application")
            return
            
        self.is_running = True
        print("Starting sensor data collection...")
        
        try:
            while self.is_running:
                # Collect data from all sensors
                sensor_data = self.collect_sensor_data()
                
                # Send data to web application for processing
                self.send_data_to_web_app(sensor_data)
                
                # Wait for 2 seconds before next reading
                time.sleep(2)
                
        except KeyboardInterrupt:
            print("\nStopping data collection...")
            self.is_running = False
    
    def receive_results_from_web_app(self, results):
        """Receive processed results from the web application"""
        print(f"Received results from web app: {json.dumps(results)}")
        # Display results on the attached LCD screen
        self.display_results_on_lcd(results)


# Example usage
if __name__ == "__main__":
    esp32 = ESP32Simulator()
    
    # Simulate the complete workflow
    print("=== Gold Purity Testing Device Simulation ===")
    
    # Connect to web app
    if esp32.connect_to_web_app():
        try:
            # Start collecting data (this would run continuously in real implementation)
            print("\nPress Ctrl+C to stop data collection")
            esp32.start_data_collection()
        except KeyboardInterrupt:
            print("\nShutting down simulator...")
        finally:
            esp32.disconnect()
    else:
        print("Failed to connect to web application")