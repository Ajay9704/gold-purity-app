# Gold Purity Testing Application

This application connects to an ESP32 device to test gold purity using three methods: galvanic, thermal, and vibrational. The system collects sensor data and displays results on both the web interface and the ESP32-attached display. ML model integration is planned for future implementation.

## Features

- **Three-Method Testing**: Galvanic, Thermal, and Vibrational analysis
- **ESP32 Connectivity**: Connect via WiFi or Bluetooth
- **Real-time Data Visualization**: Charts and live sensor readings
- **Placeholder ML Processing**: Ready for future ML model integration
- **Dual Display**: Results shown on both web interface and ESP32 display
- **Production-Ready**: Stable architecture ready for deployment

## Architecture

The system consists of:

1. **ESP32 Device**: Collects sensor data from galvanic, thermal, and vibrational sensors
2. **Web Application**: Processes sensor data and displays results
3. **Communication Layer**: WiFi/Bluetooth connection between ESP32 and web app
4. **Display System**: Results shown on both web interface and ESP32-attached display
5. **ML Processing Pipeline**: Placeholder ready for ML model integration

## Current State

- ✅ ESP32 connectivity and data reception
- ✅ Real-time sensor data visualization
- ✅ Dual display functionality
- ✅ Professional UI/UX
- ✅ Production-ready architecture
- 🔄 ML model integration (planned)

## Installation

1. Clone the repository
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

## Usage

1. Open the application in your browser (usually at http://localhost:5173)
2. Connect to your ESP32 device using the connection panel
3. The system will automatically start receiving sensor data
4. View real-time sensor readings and processed results

## Future ML Integration

The system is designed with a placeholder ML processor that can be easily replaced with actual ML models. See `INTEGRATION_GUIDE.md` for detailed instructions on how to integrate your pre-trained models.

## ESP32 Simulation

The `public/esp32-simulation.py` file contains a Python script that simulates the ESP32 device behavior for testing purposes.

## Technology Stack

- React.js with TypeScript
- TensorFlow.js for future ML model processing
- Socket.io for real-time communication
- Chart.js for data visualization
- Vite for build tooling

## Deployment

For production deployment:

1. Build the application: `npm run build`
2. Serve the `dist` folder using a web server
3. Configure ESP32 firmware to connect to your deployed application