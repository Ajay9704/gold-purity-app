# Gold Purity Testing System - Integration Guide

## Current Architecture

The system is currently implemented with the following components:

1. **ESP32 Connectivity Layer** - Handles communication with the ESP32 device via WiFi/Bluetooth
2. **Sensor Data Processing** - Receives and displays real-time sensor data from galvanic, thermal, and vibrational sensors
3. **Placeholder ML Processing** - A mock ML processor that can be easily replaced with actual ML models
4. **Dual Display System** - Results displayed on both web interface and ESP32-attached display

## Production-Ready Features

- Real-time sensor data visualization with charts
- Stable ESP32 connection management
- Dual display functionality (web + ESP32)
- Responsive UI suitable for field deployment
- Proper error handling and connection management
- Clean, professional interface design

## Future ML Integration

The system is designed to seamlessly integrate ML models when ready. The `MLProcessor.tsx` component serves as a placeholder that demonstrates the integration pattern:

### Current Placeholder Implementation
```typescript
// In MLProcessor.tsx
setTimeout(() => {
  // For now, just pass through the data - in the future, this will contain actual ML processing
  const processedResult: ProcessingResult = {
    galvanic: sensorData.galvanic,
    thermal: sensorData.thermal,
    vibrational: sensorData.vibrational,
    timestamp: Date.now()
  };
  
  onResult(processedResult);
  setStatusMessage('Processing complete');
  setIsProcessing(false);
}, 500); // Simulated processing time
```

### Future ML Integration Steps

1. **Replace the placeholder logic** in `MLProcessor.tsx` with actual TensorFlow.js model loading and inference:

```typescript
// Load your pre-trained model
const model = await tf.loadLayersModel('localstorage://gold-purity-model');

// Prepare the input tensor
const inputTensor = tf.tensor2d([[sensorData.galvanic, sensorData.thermal, sensorData.vibrational]]);

// Perform inference
const prediction = model.predict(inputTensor) as tf.Tensor;
const result = prediction.dataSync()[0];

// Process and return the result
const processedResult: ProcessingResult = {
  purity: result * 100,  // Convert to percentage
  karat: (result * 24),  // Convert to karat
  confidence: 95,        // From model confidence
  status: result > 0.75 ? 'PASS' : 'FAIL'
};

onResult(processedResult);
```

2. **Update the ResultsDisplay component** to show the processed ML results (purity %, karat rating, confidence, pass/fail status)

3. **Modify the ESP32 result transmission** to send the processed ML results instead of raw sensor data

## Deployment Instructions

### For Production Deployment

1. **Build the application**:
```bash
npm run build
```

2. **Serve the build folder** using a web server (Apache, Nginx, etc.)

3. **Configure ESP32 firmware** to connect to your deployed application endpoint

4. **Ensure CORS policies** allow communication between ESP32 and your web server

### For Development Testing

1. **Start the development server**:
```bash
npm run dev
```

2. **Access the application** at the provided URL (typically http://localhost:5173)

3. **Connect your ESP32 device** to the same network as the development machine

## API and Data Flow

### Data Flow
1. ESP32 collects sensor data from galvanic, thermal, vibrational sensors
2. Data transmitted to web app via WiFi/Bluetooth
3. Data passed to MLProcessor component (currently placeholder)
4. Processed results sent to ResultsDisplay component
5. Results transmitted back to ESP32 for local display
6. Results shown on web interface

### Data Format
- **Sensor Data Input**:
```json
{
  "galvanic": 0.78,
  "thermal": 42.3,
  "vibrational": 0.92,
  "timestamp": 1678886400000
}
```

- **Processed Result Output** (future ML integration):
```json
{
  "purity": 22.1,
  "karat": 22.1,
  "confidence": 94.5,
  "status": "PASS"
}
```

## Error Handling and Monitoring

The system includes proper error handling for:
- ESP32 connection failures
- Data transmission issues
- Invalid sensor data
- UI rendering errors

## Security Considerations

- Validate all sensor data received from ESP32
- Implement proper authentication if needed for production
- Secure the communication channel between ESP32 and web app
- Sanitize all data before display

## Performance Optimization

The application is optimized for:
- Real-time data processing
- Minimal latency in sensor data display
- Efficient rendering of charts and UI elements
- Stable long-running operation