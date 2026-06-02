import React, { useState, useEffect } from 'react';
import { BaseHostTelemetry, StolenCapture, SyncMessage } from './types';
import { LaptopAgent } from './components/LaptopAgent';
import { PhoneController } from './components/PhoneController';
import { CloudServer } from './components/CloudServer';
import { startSiren, stopSiren } from './utils/sirenSynth';
import { Shield, Smartphone, Server, HelpCircle, Terminal, Laptop, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';

export default function App() {
  // Shared state connecting laptop client agent under sync broker to phone controller
  const [telemetry, setTelemetry] = useState<BaseHostTelemetry>({
    status: 'secured',
    sirenActive: false,
    webcamActive: false,
    longitude: 2.3522, // Paris coordinates by default
    latitude: 48.8566,
    batteryPercent: 88,
    chargerConnected: true,
    lidOpen: true,
    lastCheckIn: new Date().toLocaleTimeString(),
    customWarningText: "THIS NOTEBOOK IS DETECTED STOLEN. POLICE DISPATCH COORDS SECURED. INTERCEPT IN SEQUENCE.",
    ipAddress: "192.168.1.142",
    macAddress: "ED:4A:8F:22:98:CB",
    hostName: "Aegis-Spectre-X360",
    operatingSystem: "Windows 11 Pro Enterprise x64",
    gForceX: 0.02,
    gForceY: 9.81, // Earth gravity standard
    gForceZ: -0.05
  });

  const [logs, setLogs] = useState<SyncMessage[]>([
    {
      id: "LOG-INIT",
      timestamp: new Date().toLocaleTimeString(),
      sender: "cloud_server",
      message: "Aegis Cloud secure edge relay protocol listener initialized on port 3000.",
      type: "success"
    },
    {
      id: "LOG-LAP-CONN",
      timestamp: new Date().toLocaleTimeString(),
      sender: "laptop_agent",
      message: "Laptop protective daemon authenticated successfully. Established handshake tunneling socket.",
      type: "info"
    },
    {
      id: "LOG-APK-CONN",
      timestamp: new Date().toLocaleTimeString(),
      sender: "phone_apk",
      message: "Mobile APK Controller connected. Subscribed to real-time client status channels.",
      type: "success"
    }
  ]);

  const [captures, setCaptures] = useState<StolenCapture[]>([]);
  const [viewMode, setViewMode] = useState<'split' | 'laptop' | 'phone' | 'gateway'>('split');
  const [audibleAlertState, setAudibleAlertState] = useState(false);

  // Helper dispatcher to write beautiful decentralized logs
  const addLog = (msg: string, type: 'info' | 'warning' | 'success' | 'alert') => {
    const nextLog: SyncMessage = {
      id: `LOG-${Math.floor(Math.random() * 100000)}`,
      timestamp: new Date().toLocaleTimeString(),
      sender: msg.includes("REMOTE ACTION") ? 'phone_apk' : msg.includes("GATEWAY") ? 'cloud_server' : 'laptop_agent',
      message: msg,
      type: type
    };
    setLogs(prev => [...prev, nextLog]);
  };

  const handleTriggerAlarmSound = (active: boolean) => {
    setAudibleAlertState(active);
    if (active) {
      startSiren();
    } else {
      stopSiren();
    }
  };

  // Sync state variables to trigger sound synthesizer on remote telemetries changes
  useEffect(() => {
    if (telemetry.sirenActive) {
      startSiren();
    } else {
      stopSiren();
    }
    return () => {
      stopSiren();
    };
  }, [telemetry.sirenActive]);

  const handleClearLogs = () => {
    setLogs([
      {
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        sender: "cloud_server",
        message: "Cleared coordinator memory logs. Listening for new socket events.",
        type: "info"
      }
    ]);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col justify-between selection:bg-brand-primary/30 selection:text-white" id="rmm-anti-theft-root">
      
      {/* Top Professional HUD Control Banner */}
      <header className="bg-zinc-900 border-b border-zinc-800 py-3.5 px-6 flex items-center justify-between select-none shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-950 border border-red-500/30 flex items-center justify-center text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)] animate-pulse">
            <Shield className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold uppercase tracking-widest font-mono text-zinc-100">
                AEGIS SHIELD
              </h1>
              <span className="text-[9px] bg-red-500/20 text-red-400 font-mono font-bold px-2 py-0.5 rounded border border-red-500/20">
                MULTI-INTERFACE ANTI-THEFT
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 font-mono tracking-wider">
              PROTECTIVE HOST DECRIPTOR & REMOTE CONTROL APK SUITE
            </p>
          </div>
        </div>

        {/* Global state quick monitoring gauges */}
        <div className="hidden md:flex items-center gap-6 text-[10px] font-mono text-zinc-400">
          <div className="flex flex-col items-end">
            <span className="text-zinc-500 text-[8px] uppercase">Laptop Armed Status:</span>
            <span className={`font-semibold ${
              telemetry.status === 'stolen_lockdown' ? 'text-red-400 animate-pulse' :
              telemetry.status === 'armed' ? 'text-yellow-400' : 'text-green-400'
            }`}>
              {telemetry.status.toUpperCase()}
            </span>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-zinc-500 text-[8px] uppercase">Siren Sound Monitor:</span>
            <span className={`font-semibold uppercase ${telemetry.sirenActive ? 'text-red-400 animate-bounce' : 'text-zinc-400'}`}>
              {telemetry.sirenActive ? "🔉 EMITTING SIREN" : "🔇 Silent"}
            </span>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-zinc-500 text-[8px] uppercase">Synced Peers:</span>
            <span className="text-green-400 font-semibold uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping" />
              2 Connected
            </span>
          </div>
        </div>
      </header>

      {/* Multi-interface Layout View Selector Row */}
      <nav className="bg-zinc-950 px-6 py-2 border-b border-zinc-900 flex items-center justify-between text-xs font-mono select-none overflow-x-auto shrink-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-zinc-500 text-[9px] uppercase tracking-wider mr-1">Workspace Mode:</span>
          
          <button
            onClick={() => setViewMode('split')}
            className={`px-3 py-1 rounded cursor-pointer transition-all ${
              viewMode === 'split' ? 'bg-zinc-800 text-white font-bold border border-zinc-700' : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            Dual Interface Split
          </button>

          <button
            onClick={() => setViewMode('laptop')}
            className={`px-3 py-1 rounded cursor-pointer transition-all ${
              viewMode === 'laptop' ? 'bg-zinc-800 text-white font-bold border border-zinc-700' : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            💻 Laptop Agent Only
          </button>

          <button
            onClick={() => setViewMode('phone')}
            className={`px-3 py-1 rounded cursor-pointer transition-all ${
              viewMode === 'phone' ? 'bg-zinc-800 text-white font-bold border border-zinc-700' : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            📱 Mobile APK Only
          </button>

          <button
            onClick={() => setViewMode('gateway')}
            className={`px-3 py-1 rounded cursor-pointer transition-all ${
              viewMode === 'gateway' ? 'bg-zinc-800 text-white font-bold border border-zinc-700' : 'text-zinc-400 hover:bg-zinc-900'
            }`}
          >
            ☁️ Cloud Coordinator
          </button>
        </div>

        <div className="text-[10px] text-zinc-500 flex items-center gap-1.5 shrink-0">
          <span>Interaction Hint: Arm Laptop system sensors, then unplug charger or shake to trigger auto alarm!</span>
        </div>
      </nav>

      {/* Primary operational workspace viewport */}
      <main className="flex-1 bg-zinc-950 relative overflow-hidden flex flex-col md:flex-row items-stretch min-h-0">
        
        {/* ===================== VIEW OPTION 1: FULL SPLIT SCREEN INTERFACES (Default) ===================== */}
        {viewMode === 'split' && (
          <div className="flex-1 flex flex-col xl:flex-row items-stretch p-6 gap-6 min-h-0 overflow-y-auto no-scrollbar">
            
            {/* Left Box: Custom Laptop workstation shell */}
            <div className="flex-1 flex flex-col bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden relative shadow-lg min-h-[480px]">
              {/* Outer Laptop frame details */}
              <div className="bg-zinc-950 px-4 py-2 flex items-center justify-between border-b border-zinc-800 text-[10px] text-zinc-400 select-none">
                <span className="flex items-center gap-1 text-green-400 font-bold uppercase text-[9px]">
                  <Laptop className="w-3.5 h-3.5" />
                  Target Core Machine Terminal
                </span>
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                </div>
              </div>

              <div className="flex-1 overflow-hidden">
                <LaptopAgent
                  telemetry={telemetry}
                  setTelemetry={setTelemetry}
                  onTriggerAlarm={handleTriggerAlarmSound}
                  logs={logs}
                  onAddLog={addLog}
                />
              </div>
            </div>

            {/* Middle Box: Smartphone Phone Controller simulator */}
            <div className="shrink-0 flex items-center justify-center py-4 bg-zinc-950/20">
              <PhoneController
                telemetry={telemetry}
                setTelemetry={setTelemetry}
                onTriggerAlarm={handleTriggerAlarmSound}
                captures={captures}
                setCaptures={setCaptures}
                logs={logs}
                onAddLog={addLog}
              />
            </div>

            {/* Right Box: Live Gateway Relays database socket */}
            <div className="flex-1 xl:w-96 flex flex-col bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden shadow-lg min-h-[360px]">
              <div className="bg-zinc-950 px-4 py-2 border-b border-zinc-800 text-[10px] text-zinc-400 flex justify-between items-center select-none">
                <span className="flex items-center gap-1 text-indigo-400 font-bold uppercase text-[9px]">
                  <Server className="w-3.5 h-3.5" />
                  Realtime Cloud Gateway Mesh
                </span>
              </div>
              <div className="flex-1 overflow-hidden">
                <CloudServer
                  telemetry={telemetry}
                  logs={logs}
                  onClearLogs={handleClearLogs}
                />
              </div>
            </div>
            
          </div>
        )}

        {/* ===================== VIEW OPTION 2: LAPTOP VIEWPORT FOCUS ===================== */}
        {viewMode === 'laptop' && (
          <div className="flex-1 flex flex-col p-6 items-stretch justify-center max-w-4xl mx-auto h-full w-full">
            <div className="flex-1 flex flex-col bg-zinc-905 rounded-2xl border border-zinc-800 overflow-hidden relative shadow-2xl h-full">
              <div className="bg-zinc-950 px-4 py-2 flex items-center justify-between border-b border-zinc-850 text-xs text-zinc-400 select-none">
                <span className="font-bold flex items-center gap-1 text-green-400 text-[10px] tracking-wider uppercase">💻 Protected Target Notebook Screen State</span>
              </div>
              <LaptopAgent
                telemetry={telemetry}
                setTelemetry={setTelemetry}
                onTriggerAlarm={handleTriggerAlarmSound}
                logs={logs}
                onAddLog={addLog}
              />
            </div>
          </div>
        )}

        {/* ===================== VIEW OPTION 3: PHONE APK FOCUS ===================== */}
        {viewMode === 'phone' && (
          <div className="flex-1 flex items-center justify-center p-6 h-full w-full">
            <PhoneController
              telemetry={telemetry}
              setTelemetry={setTelemetry}
              onTriggerAlarm={handleTriggerAlarmSound}
              captures={captures}
              setCaptures={setCaptures}
              logs={logs}
              onAddLog={addLog}
            />
          </div>
        )}

        {/* ===================== VIEW OPTION 4: CLOUD GATEWAY COORDINATOR ===================== */}
        {viewMode === 'gateway' && (
          <div className="flex-1 flex flex-col p-6 max-w-4xl mx-auto h-full w-full">
            <div className="flex-1 flex flex-col bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden relative shadow-2xl">
              <div className="bg-zinc-950 px-4 py-2 flex items-center justify-between border-b border-zinc-850 text-xs text-zinc-400 select-none">
                <span className="font-bold flex items-center gap-1 text-indigo-400 text-[10px] tracking-wider uppercase">☁️ Secure Sockets Exchange Routing Center</span>
              </div>
              <CloudServer
                telemetry={telemetry}
                logs={logs}
                onClearLogs={handleClearLogs}
              />
            </div>
          </div>
        )}

      </main>

      {/* Simple, Professional, Clean System Footer */}
      <footer className="bg-zinc-900 border-t border-zinc-800 px-6 py-2.5 text-center text-[10px] text-zinc-500 font-mono flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 select-none">
        <span className="flex items-center gap-1.5 text-zinc-400/80">
          <CheckCircle2 className="w-3.5 h-3.5 text-green-400 shrink-0" />
          Secure Websocket Sandbox Running on Ingress Router Port 3000
        </span>
        <span>Aegis Anti-Theft Client System © 2026. All operations simulated. Bypass code is 1234.</span>
      </footer>
    </div>
  );
}
