# ESP32 Implementation Guide

This document outlines the implementation details for the ESP32 device that works with the gold purity testing application.

## Hardware Requirements

- ESP32 microcontroller board
- Galvanic sensor (for measuring galvanic potential difference)
- Thermal sensor (temperature measurement)
- Vibrational sensor (accelerometer for Q-factor calculation)
- LCD display for local results
- Power supply (battery or USB)

## Software Requirements

- Arduino IDE or PlatformIO
- ESP32 board support package
- Required libraries:
  - WiFi.h (for WiFi connectivity)
  - BluetoothSerial.h (for Bluetooth connectivity)
  - Wire.h (for I2C communication with sensors)
  - LiquidCrystal_I2C.h (for LCD display)

## Sensor Connections

### Galvanic Sensor
- Connect to an analog pin via an INA333 instrumentation amplifier
- Measures galvanic potential difference between reference probe and sample surface

### Thermal Sensor
- Connect to an analog pin (e.g., via thermistor module)
- Measures temperature changes for thermal diffusivity analysis

### Vibrational Sensor
- Connect via I2C (SDA/SCL pins)
- ADXL345 accelerometer to record vibration decay

## Communication Protocol

The ESP32 communicates with the web application using either:

### WiFi
- Connect to the same network as the web app
- Use WebSocket or HTTP POST requests to send sensor data
- Receive results via WebSocket or HTTP GET responses

### Bluetooth
- Pair with the device running the web application
- Send sensor data via serial communication
- Receive results via serial communication

## Data Format

### Sensor Data Sent to Web App
```json
{
  "galvanic": 0.78,
  "thermal": 42.3,
  "vibrational": 0.92,
  "timestamp": "2023-01-01T10:00:00.000Z"
}
```

### Results Received from Web App
```json
{
  "purity": 22.1,
  "karat": 22.1,
  "confidence": 94.5,
  "status": "PASS"
}
```

## Implementation Steps

1. Initialize all sensors and establish connection to web app
2. Continuously read sensor data
3. Send sensor data to web app for processing
4. Receive processed results from web app
5. Display results on local LCD screen
6. Log results for historical tracking

## Code Structure

```cpp
#include <WiFi.h>
#include <BluetoothSerial.h>
#include <Wire.h>
#include <ADXL345.h>  // Vibrational sensor
#include <LiquidCrystal_I2C.h>  // LCD display

// Initialize components
ADXL345 adxl345;
LiquidCrystal_I2C lcd(0x27, 16, 2);

void setup() {
  Serial.begin(115200);
  initializeSensors();
  connectToWebApp();
  initializeLCD();
}

void loop() {
  // Read sensor data
  float galvanic = readGalvanicSensor();
  float thermal = readThermalSensor();
  float vibrational = readVibrationalSensor();
  
  // Send to web app
  sendSensorData(galvanic, thermal, vibrational);
  
  // Check for results from web app
  if (Serial.available()) {
    String resultStr = Serial.readStringUntil('\n');
    displayResultsOnLCD(resultStr);
  }
  
  delay(2000);  // Wait 2 seconds before next reading
}
```

## Testing the System

1. Upload the ESP32 code to your microcontroller
2. Start the web application
3. Connect the ESP32 to the web app via WiFi or Bluetooth
4. Place a gold sample near the sensors
5. Observe real-time data transmission and results display

## Troubleshooting

- Ensure all sensors are properly connected
- Verify WiFi credentials if using WiFi connection
- Check Bluetooth pairing if using Bluetooth connection
- Confirm that the web application is running and accessible
- Validate that the correct data format is being sent/received