'use client';

import { useState, useEffect } from 'react';
import SpeedometerClassic from '@/components/SpeedometerClassic';
import SpeedometerCurrent from '@/components/SpeedometerCurrent';
import SpeedometerModern from '@/components/SpeedometerModern';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DummySpeedGenerator, requestPort, connectToPort, disconnectPort, readFromPort } from '@/lib/usbSerial';

export default function Home() {
  const [speed, setSpeed] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const [port, setPort] = useState(null);
  const [dummyGenerator, setDummyGenerator] = useState(null);
  const [connectionMode, setConnectionMode] = useState('dummy'); // 'dummy' or 'usb'
  const [isWebSerialSupported, setIsWebSerialSupported] = useState(false);
  const [style, setStyle] = useState('current'); // 'classic', 'current', 'modern'

  useEffect(() => {
    // Check if Web Serial API is supported
    setIsWebSerialSupported('serial' in navigator);
  }, []);

  const handleConnectDummy = () => {
    if (isConnected) {
      // Disconnect
      if (dummyGenerator) {
        dummyGenerator.stop();
        setDummyGenerator(null);
      }
      setIsConnected(false);
      setSpeed(0);
    } else {
      // Connect to dummy data
      const generator = new DummySpeedGenerator();
      generator.start((newSpeed) => {
        setSpeed(newSpeed);
      });
      setDummyGenerator(generator);
      setIsConnected(true);
    }
  };

  const handleConnectUSB = async () => {
    if (isConnected) {
      // Disconnect
      if (port) {
        await disconnectPort(port);
        setPort(null);
      }
      setIsConnected(false);
      setSpeed(0);
    } else {
      // Connect to USB port
      const selectedPort = await requestPort();
      if (selectedPort) {
        const connected = await connectToPort(selectedPort);
        if (connected) {
          setPort(selectedPort);
          setIsConnected(true);

          // Start reading data
          readFromPort(selectedPort, (data) => {
            // Parse the speed data from the serial port
            // Assuming the data format is a simple number
            const parsedSpeed = parseFloat(data.trim());
            if (!isNaN(parsedSpeed)) {
              setSpeed(parsedSpeed);
            }
          });
        }
      }
    }
  };

  const handleConnect = () => {
    if (connectionMode === 'dummy') {
      handleConnectDummy();
    } else {
      handleConnectUSB();
    }
  };

  // Render the selected speedometer style
  const renderSpeedometer = () => {
    switch (style) {
      case 'classic':
        return <SpeedometerClassic speed={speed} />;
      case 'modern':
        return <SpeedometerModern speed={speed} />;
      default:
        return <SpeedometerCurrent speed={speed} />;
    }
  };

  return (
    <div className="min-h-screen bg-black p-4 sm:p-6 lg:p-8 flex items-center justify-center">
      <div className="max-w-4xl w-full mx-auto">
        {/* Header */}
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-center mb-4 sm:mb-6 font-[var(--font-orbitron)] text-white">
          SPEEDOMETER
        </h1>

        <Card className="bg-slate-950/90 border-slate-800 backdrop-blur-sm shadow-2xl">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-white font-[var(--font-orbitron)] text-lg sm:text-xl">SPEED MONITOR</CardTitle>
            <CardDescription className="text-slate-500 font-[var(--font-orbitron)] text-xs">
              Real-time monitoring • USB Serial (115200 baud)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            {/* Connection Controls */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 items-center justify-center flex-wrap">
              <Select value={connectionMode} onValueChange={setConnectionMode} disabled={isConnected}>
                <SelectTrigger className="w-full sm:w-[160px] lg:w-[180px] bg-slate-900 border-slate-700 text-white font-[var(--font-orbitron)] text-xs sm:text-sm h-9">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="dummy" className="text-white font-[var(--font-orbitron)] text-xs sm:text-sm">Dummy Data</SelectItem>
                  <SelectItem
                    value="usb"
                    className="text-white font-[var(--font-orbitron)] text-xs sm:text-sm"
                    disabled={!isWebSerialSupported}
                  >
                    USB Serial {!isWebSerialSupported && '(N/A)'}
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger className="w-full sm:w-[160px] lg:w-[180px] bg-slate-900 border-slate-700 text-white font-[var(--font-orbitron)] text-xs sm:text-sm h-9">
                  <SelectValue placeholder="Select style" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700">
                  <SelectItem value="classic" className="text-white font-[var(--font-orbitron)] text-xs sm:text-sm">Classic</SelectItem>
                  <SelectItem value="current" className="text-white font-[var(--font-orbitron)] text-xs sm:text-sm">Current</SelectItem>
                  <SelectItem value="modern" className="text-white font-[var(--font-orbitron)] text-xs sm:text-sm">Modern</SelectItem>
                </SelectContent>
              </Select>

              <Button
                onClick={handleConnect}
                variant={isConnected ? "destructive" : "default"}
                className="w-full sm:w-[160px] lg:w-[180px] h-9 transition-all duration-300 transform hover:scale-105 active:scale-95 font-[var(--font-orbitron)] font-bold text-xs sm:text-sm"
              >
                {isConnected ? 'DISCONNECT' : 'CONNECT'}
              </Button>
            </div>

            {/* Connection Status */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-2">
                <div className={`w-2 h-2 rounded-full transition-all duration-300 ${isConnected ? 'bg-green-500 animate-pulse shadow-lg shadow-green-500/50' : 'bg-red-500'}`} />
                <span className="text-white font-medium transition-all duration-300 font-[var(--font-orbitron)] text-sm">
                  {isConnected ? 'CONNECTED' : 'DISCONNECTED'}
                </span>
              </div>
              <div className={`overflow-hidden transition-all duration-300 ${isConnected ? 'max-h-10 opacity-100' : 'max-h-0 opacity-0'}`}>
                <p className="text-slate-600 text-xs mt-1 font-[var(--font-orbitron)]">
                  {connectionMode === 'dummy' ? 'DUMMY DATA' : 'USB SERIAL'}
                </p>
              </div>
            </div>

            {/* Speedometer */}
            <div className="bg-black rounded-lg p-3 sm:p-4 lg:p-6 border border-slate-800">
              {renderSpeedometer()}
            </div>

            {/* Info */}
            {!isWebSerialSupported && (
              <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-3 sm:p-4">
                <p className="text-yellow-200 text-xs sm:text-sm text-center">
                  ⚠️ Web Serial API is not supported in this browser. Please use Chrome, Edge, or Opera to connect to USB devices.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
