/**
 * USB Serial Communication Module
 * Handles communication with USB serial port at 115200 baud rate
 */

/**
 * Get available USB serial ports
 * @returns {Promise<Array>} List of available ports
 */
export async function getAvailablePorts() {
  // Check if Web Serial API is supported
  if (!('serial' in navigator)) {
    console.warn('Web Serial API not supported in this browser');
    return [];
  }

  try {
    // Get previously authorized ports
    const ports = await navigator.serial.getPorts();
    return ports;
  } catch (error) {
    console.error('Error getting ports:', error);
    return [];
  }
}

/**
 * Request access to a USB serial port
 * @returns {Promise<SerialPort|null>} Selected port or null
 */
export async function requestPort() {
  if (!('serial' in navigator)) {
    console.error('Web Serial API not supported');
    return null;
  }

  try {
    // Request user to select a port
    const port = await navigator.serial.requestPort();
    return port;
  } catch (error) {
    console.error('Error requesting port:', error);
    return null;
  }
}

/**
 * Connect to a USB serial port
 * @param {SerialPort} port - The port to connect to
 * @returns {Promise<boolean>} Success status
 */
export async function connectToPort(port) {
  if (!port) return false;

  try {
    // Open the port with 115200 baud rate
    await port.open({ baudRate: 115200 });
    return true;
  } catch (error) {
    console.error('Error opening port:', error);
    return false;
  }
}

/**
 * Read data from USB serial port
 * @param {SerialPort} port - The connected port
 * @param {Function} onData - Callback function to handle received data
 */
export async function readFromPort(port, onData) {
  if (!port || !port.readable) return;

  try {
    const reader = port.readable.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) {
        reader.releaseLock();
        break;
      }

      // Decode the data and pass to callback
      const text = decoder.decode(value);
      onData(text);
    }
  } catch (error) {
    console.error('Error reading from port:', error);
  }
}

/**
 * Disconnect from USB serial port
 * @param {SerialPort} port - The port to disconnect
 */
export async function disconnectPort(port) {
  if (!port) return;

  try {
    if (port.readable) {
      const reader = port.readable.getReader();
      await reader.cancel();
      reader.releaseLock();
    }
    await port.close();
  } catch (error) {
    console.error('Error closing port:', error);
  }
}

/**
 * Generate dummy speed data for testing
 * Simulates realistic speed changes with smooth acceleration/deceleration
 */
export class DummySpeedGenerator {
  constructor() {
    this.currentSpeed = 0;
    this.targetSpeed = 0;
    this.velocity = 0;
    this.interval = null;
    this.lastChangeTime = Date.now();
  }

  start(onSpeedUpdate) {
    this.interval = setInterval(() => {
      const now = Date.now();

      // Change target speed less frequently for slower, more realistic movement
      if (now - this.lastChangeTime > 5000 || Math.random() < 0.02) {
        // Create realistic speed patterns
        const patterns = [
          () => Math.random() * 60, // City driving (0-60)
          () => 60 + Math.random() * 60, // Highway (60-120)
          () => 120 + Math.random() * 80, // Fast driving (120-200)
          () => 0, // Stop
        ];

        this.targetSpeed = patterns[Math.floor(Math.random() * patterns.length)]();
        this.lastChangeTime = now;
      }

      // Physics-based acceleration for realistic movement (slower)
      const diff = this.targetSpeed - this.currentSpeed;
      const acceleration = diff * 0.02; // Reduced acceleration factor for slower changes
      this.velocity += acceleration;
      this.velocity *= 0.9; // Increased damping for smoother, slower deceleration

      this.currentSpeed += this.velocity;

      // Add subtle vibration/noise for realism
      const noise = (Math.random() - 0.5) * 1.5;
      const speed = Math.max(0, Math.min(200, this.currentSpeed + noise));

      onSpeedUpdate(speed);
    }, 100); // Update every 100ms for slower, smoother animation
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.currentSpeed = 0;
    this.targetSpeed = 0;
    this.velocity = 0;
  }
}

