import React, { useRef, useEffect, useState } from 'react';
import { BaseHostTelemetry, SyncMessage } from '../types';
import { Laptop, Cpu, Shield, ShieldCheck, ShieldAlert, Eye, Camera, RefreshCw, Key, Zap, Power, Radio, HelpCircle } from 'lucide-react';

interface LaptopAgentProps {
  telemetry: BaseHostTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<BaseHostTelemetry>>;
  onTriggerAlarm: (active: boolean) => void;
  logs: SyncMessage[];
  onAddLog: (msg: string, type: 'info' | 'warning' | 'success' | 'alert') => void;
}

export const LaptopAgent: React.FC<LaptopAgentProps> = ({
  telemetry,
  setTelemetry,
  onTriggerAlarm,
  logs,
  onAddLog
}) => {
  const [unlockCode, setUnlockCode] = useState('');
  const [unlockError, setUnlockError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [showTelemetryDetails, setShowTelemetryDetails] = useState(false);

  // Attempt local hardware camera request
  useEffect(() => {
    let currentStream: MediaStream | null = null;
    
    if (telemetry.webcamActive) {
      navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            currentStream = stream;
            setStreamActive(true);
          }
        })
        .catch((err) => {
          console.warn("Camera hardware inaccessible or permission block: ", err);
          setStreamActive(false);
        });
    } else {
      setStreamActive(false);
    }

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [telemetry.webcamActive]);

  // Simulate gentle physical vibration when armed (simulating normal laptop sitting)
  useEffect(() => {
    const vibrationInterval = setInterval(() => {
      if (telemetry.status === 'armed') {
        const jitter = () => (Math.random() - 0.5) * 0.08;
        setTelemetry(prev => ({
          ...prev,
          gForceX: parseFloat((jitter()).toFixed(3)),
          gForceY: parseFloat((9.81 + jitter()).toFixed(3)), // 9.81 m/s² due to gravity
          gForceZ: parseFloat((jitter()).toFixed(3)),
          batteryPercent: Math.max(0, prev.chargerConnected ? Math.min(100, prev.batteryPercent + 0.1) : prev.batteryPercent - 0.05)
        }));
      }
    }, 2000);

    return () => clearInterval(vibrationInterval);
  }, [telemetry.status, setTelemetry]);

  // Handle shake event trigger (simulates thief picking up the laptop!)
  const triggerSuddenMovement = () => {
    // Generate massive G-Force Spike vectors
    setTelemetry(prev => ({
      ...prev,
      gForceX: parseFloat((4.82 + (Math.random() - 0.5) * 2).toFixed(2)),
      gForceY: parseFloat((15.4 + (Math.random() - 0.5) * 5).toFixed(2)),
      gForceZ: parseFloat((-9.12 + (Math.random() - 0.5) * 3).toFixed(2))
    }));

    onAddLog("⚠️ Acceleration anomaly detected! Dynamic 3-Axis gravity vector shift registered.", "warning");

    // If armed, trigger the alarming lockdown because it is physically moved!
    if (telemetry.status === 'armed') {
      onAddLog("🚨 LOCKDOWN PROTOCOL INITIATED: Unauthorized physical displacement while armed!", "alert");
      setTelemetry(prev => ({
        ...prev,
        status: 'stolen_lockdown',
        sirenActive: true,
        webcamActive: true
      }));
      onTriggerAlarm(true);
    }
  };

  // Unplug charger simulation
  const toggleCharger = () => {
    const nextState = !telemetry.chargerConnected;
    setTelemetry(prev => ({ ...prev, chargerConnected: nextState }));
    
    if (!nextState) {
      onAddLog("🔌 External A/C charger power source disconnected.", "warning");
      // If armed, unplugging triggers lockdown immediately!
      if (telemetry.status === 'armed') {
        onAddLog("🚨 LOCKDOWN PROTOCOL INITIATED: A/C power cable severed while armed!", "alert");
        setTelemetry(prev => ({
          ...prev,
          status: 'stolen_lockdown',
          sirenActive: true,
          webcamActive: true
        }));
        onTriggerAlarm(true);
      }
    } else {
      onAddLog("🔌 External A/C charger power source standard connection established.", "success");
    }
  };

  // Close notebook lid state
  const toggleLid = () => {
    const nextState = !telemetry.lidOpen;
    setTelemetry(prev => ({ ...prev, lidOpen: nextState }));
    onAddLog(`💻 Laptop hardware lid position manually set to: ${nextState ? 'OPENED (100%)' : 'CLOSED (PANEL SHUTDOWN)'}`, "info");
    
    if (!nextState && telemetry.status === 'armed') {
      onAddLog("🚨 LOCKDOWN PROTOCOL INITIATED: Enforcing secure closure lockdown rules.", "alert");
      setTelemetry(prev => ({ ...prev, status: 'stolen_lockdown' }));
    }
  };

  // Admin lock clearance bypass submission
  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockCode === '1234' || unlockCode.toLowerCase() === 'admin') {
      onAddLog("🔓 Security clearance token accepted. Locking system restored to secured state.", "success");
      setTelemetry(prev => ({
        ...prev,
        status: 'secured',
        sirenActive: false,
        webcamActive: false,
        gForceX: 0.01,
        gForceY: 9.81,
        gForceZ: -0.02
      }));
      onTriggerAlarm(false);
      setUnlockCode('');
      setUnlockError(false);
    } else {
      onAddLog(`❌ Rejected security bypass token mismatch: [${unlockCode}]. Logging failed attempt.`, "warning");
      setUnlockError(true);
      // Brief visual flicker
      setTimeout(() => setUnlockError(false), 800);
    }
  };

  // Arm machine security status toggler
  const armClientMachine = () => {
    if (telemetry.status === 'secured') {
      setTelemetry(prev => ({ ...prev, status: 'armed' }));
      onAddLog("🔒 SYSTEM ARMED: Active anti-tamper sensors (g-force, charger unplug, lid closure) are alive.", "success");
    } else if (telemetry.status === 'armed') {
      setTelemetry(prev => ({ ...prev, status: 'secured' }));
      onAddLog("🔓 SYSTEM DISARMED: Anti-tamper sensors entered passive bypass state.", "info");
    }
  };

  return (
    <div className="flex-1 bg-brand-lowest text-brand-on-surface p-6 font-mono relative overflow-hidden flex flex-col justify-between h-full no-scrollbar select-none" id="notebook-agent-daemon-face">
      
      {/* ============================== INTERCEPT LOCKDOWN FULLSCREEN INTERFACE ============================== */}
      {telemetry.status === 'stolen_lockdown' && (
        <div className="absolute inset-0 bg-red-950/95 z-50 flex flex-col items-center justify-center p-8 text-center animate-pulse duration-1000 overflow-hidden select-text">
          {/* Cyberpunk matrix static lines */}
          <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
          
          <div className="max-w-2xl bg-black/80 border-2 border-red-500 rounded-xl p-8 shadow-[0_0_50px_rgba(239,68,68,0.4)] relative space-y-6">
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center animate-bounce">
                <ShieldAlert className="w-9 h-9 text-red-500" />
              </div>
              <h2 className="text-xl font-black text-red-400 tracking-wider font-mono">
                🚨 INTRUDER INCIDENT RECOVERY ACTIVATED 🚨
              </h2>
              <span className="text-[10px] bg-red-500 text-white font-bold px-3 py-1 rounded">
                SECURE HARDWARE LOCKDOWN - LEVEL 10
              </span>
            </div>

            {/* Custom threat warning panel from the owner's phone app */}
            <div className="bg-red-950/40 p-4 border border-red-500/30 rounded text-red-200 text-xs text-left space-y-2 max-h-36 overflow-y-auto font-sans leading-relaxed">
              <strong className="block font-mono text-[10px] text-red-400">MESSAGE FROM REGISTERED OWNER:</strong>
              <p className="italic font-medium text-red-100">
                "{telemetry.customWarningText || "This computer was reported stolen. Handheld coordinates are backed up. Leave the notebook immediately!"}"
              </p>
            </div>

            {/* Simulated Live Camera Face Mapping Tracker */}
            <div className="flex justify-center flex-col items-center">
              <span className="text-[9px] text-red-400 font-bold mb-1.5 uppercase flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                Evidence Capture: Capturing Web-Cam Snapshot stream
              </span>
              <div className="w-48 h-36 bg-zinc-900 border-2 border-red-500 rounded relative overflow-hidden">
                {streamActive ? (
                  <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover grayscale opacity-90" />
                ) : (
                  <div className="w-full h-full flex flex-col justify-center items-center bg-black/60 relative">
                    {/* Retro target grid */}
                    <div className="absolute inset-x-0 top-1/2 h-0.5 bg-red-500/50 animate-pulse" />
                    <div className="absolute inset-y-0 left-1/2 w-0.5 bg-red-500/50 animate-pulse" />
                    <Camera className="w-10 h-10 text-red-500/40 animate-pulse" />
                    <span className="text-[8px] text-red-400/80 mt-1 uppercase font-semibold">FACIAL MAP LOCK_ACTIVE</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-red-500/5 pointer-events-none border border-red-500/30" />
              </div>
            </div>

            {/* Bypass Unlock Box */}
            <form onSubmit={handleUnlockSubmit} className="space-y-4">
              <div className="max-w-xs mx-auto">
                <label className="text-[10px] text-red-400 font-bold block mb-1 uppercase tracking-wider">
                  ENTER SECURE DECOMMISSION KEY:
                </label>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={unlockCode}
                    onChange={(e) => setUnlockCode(e.target.value)}
                    placeholder="Enter bypass password (e.g. 1234)"
                    className={`flex-1 bg-red-950/40 border text-center text-red-200 text-xs font-mono rounded py-2 outline-none focus:border-red-400 ${
                      unlockError ? 'border-red-500 animate-shake bg-red-900' : 'border-red-500/40'
                    }`}
                  />
                  <button
                    type="submit"
                    className="p-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded transition-all cursor-pointer font-sans"
                  >
                    UNLOCK
                  </button>
                </div>
                <span className="text-[9px] text-white/50 block mt-1">Hint: Type code <strong className="text-white select-all">1234</strong> or <strong className="text-white select-all">admin</strong> to authorize restoration.</span>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================== END LOCKDOWN OVERLAY ============================== */}

      {/* Laptop Agent Header */}
      <div className="space-y-2 border-b border-brand-outline-variant/30 pb-4 select-none">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-brand-surface border border-brand-outline-variant/30 flex items-center justify-center text-brand-primary-container">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xs font-bold text-brand-on-surface uppercase tracking-widest font-mono">
                LAPTOP_AGENT_CLIENT
              </h1>
              <p className="text-[9px] text-brand-on-surface-variant/70 font-mono tracking-wider">
                AEGIS NOTEBOOK BACKGROUND TAMPER DAEMON
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[9px] text-brand-on-surface-variant uppercase">TUNNEL SOCKET:</span>
            <span className="px-2 py-0.5 bg-brand-low rounded text-[9px] font-bold text-green-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
              ONLINE_ESTABLISHED
            </span>
          </div>
        </div>
      </div>

      {/* Active host telemetry client pane */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-4 flex-1">
        
        {/* Left half sensors / physical simulator buttons */}
        <div className="space-y-4">
          <div className="bg-brand-low/40 border border-brand-outline-variant/30 rounded p-4 space-y-3">
            <div className="flex justify-between items-center border-b border-brand-outline-variant/20 pb-2 mb-1">
              <span className="text-[10px] text-brand-primary-container font-semibold uppercase flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                Physical Sensor Rig
              </span>
              <span className="text-[8px] bg-brand-surface px-1.5 py-0.5 rounded text-brand-on-surface-variant font-bold">LIVE TELEMETRY</span>
            </div>

            {/* Charger switch */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-brand-on-surface-variant font-sans flex items-center gap-1.5">
                <Power className="w-3.5 h-3.5 text-brand-secondary" />
                Charger Connection Status:
              </span>
              <button
                onClick={toggleCharger}
                className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded border transition-all cursor-pointer ${
                  telemetry.chargerConnected
                    ? 'bg-green-500/10 border-green-500/30 text-green-400'
                    : 'bg-red-500/10 border-red-500/30 text-red-400 animate-pulse'
                }`}
              >
                {telemetry.chargerConnected ? '🔌 CONNECTED' : '⚠️ DISCONNECTED'}
              </button>
            </div>

            {/* Lid open state */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-brand-on-surface-variant font-sans flex items-center gap-1.5">
                <Laptop className="w-3.5 h-3.5 text-brand-secondary" />
                Lid Display Sensor:
              </span>
              <button
                onClick={toggleLid}
                className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded border transition-all cursor-pointer ${
                  telemetry.lidOpen
                    ? 'bg-brand-primary-container/10 border-brand-primary-container/20 text-brand-primary-container'
                    : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500'
                }`}
              >
                {telemetry.lidOpen ? '💻 OPENED (100%)' : '🔒 LID_CLOSED'}
              </button>
            </div>

            {/* Battery Level gauge */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-brand-on-surface-variant font-sans">
                <span>Core Battery Reserve:</span>
                <span className="flex items-center gap-1">
                  <Zap className={`w-3 h-3 ${telemetry.chargerConnected ? 'text-green-400 animate-bounce' : 'text-yellow-500'}`} />
                  {Math.round(telemetry.batteryPercent)}%
                </span>
              </div>
              <div className="w-full bg-brand-surface h-1.5 rounded overflow-hidden border border-brand-outline-variant/10">
                <div
                  className={`h-full rounded progress-duration transition-all duration-300 ${
                    telemetry.batteryPercent < 20
                      ? 'bg-red-500 animate-pulse'
                      : telemetry.chargerConnected ? 'bg-green-400' : 'bg-brand-primary-container'
                  }`}
                  style={{ width: `${telemetry.batteryPercent}%` }}
                />
              </div>
            </div>

            {/* Accelerometer vectors tracker */}
            <div className="space-y-1 bg-brand-lowest p-2.5 rounded border border-brand-outline-variant/10">
              <div className="flex justify-between text-[10px] text-brand-on-surface-variant mb-1">
                <span>3-Axis Inertial Accelerometer (G-force / Tamper)</span>
                <span className="text-[8px] text-brand-secondary font-bold font-mono">X / Y / Z VECTOR</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                <div className="bg-brand-low border border-brand-outline-variant/20 py-1.5 rounded">
                  <span className="text-brand-on-surface-variant/60 block text-[8px]">X-AXIS</span>
                  <strong className={Math.abs(telemetry.gForceX) > 1 ? 'text-red-400' : 'text-brand-on-surface'}>{telemetry.gForceX}m/s²</strong>
                </div>
                <div className="bg-brand-low border border-brand-outline-variant/20 py-1.5 rounded">
                  <span className="text-brand-on-surface-variant/60 block text-[8px]">Y-AXIS (GRAV)</span>
                  <strong className={Math.abs(telemetry.gForceY - 9.81) > 2 ? 'text-red-400' : 'text-brand-on-surface'}>{telemetry.gForceY}m/s²</strong>
                </div>
                <div className="bg-brand-low border border-brand-outline-variant/20 py-1.5 rounded">
                  <span className="text-brand-on-surface-variant/60 block text-[8px]">Z-AXIS</span>
                  <strong className={Math.abs(telemetry.gForceZ) > 1 ? 'text-red-400' : 'text-brand-on-surface'}>{telemetry.gForceZ}m/s²</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Tamper and Arming Controls panel */}
          <div className="bg-brand-low/40 border border-brand-outline-variant/30 rounded p-4 space-y-4">
            <div className="flex justify-between items-center text-xs">
              <div>
                <span className="font-semibold block uppercase">Tamper Prevention:</span>
                <span className="text-[10px] text-brand-on-surface-variant/70 font-sans block mt-0.5">
                  Secure local lock on g-forces
                </span>
              </div>

              <button
                onClick={armClientMachine}
                className={`py-1.5 px-4 rounded text-xs font-semibold tracking-wider transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  telemetry.status === 'armed'
                    ? 'bg-yellow-500 text-black hover:bg-yellow-400'
                    : 'bg-brand-primary-container text-brand-on-primary-container hover:bg-brand-primary-container/80'
                }`}
                id="btn-tamper-secure"
              >
                {telemetry.status === 'armed' ? <ShieldAlert className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
                <span>{telemetry.status === 'armed' ? 'ARMED_LIVE' : 'ARM_MONITOR'}</span>
              </button>
            </div>

            {/* Trigger movement button */}
            <div className="border-t border-brand-outline-variant/10 pt-3 flex gap-2">
              <button
                onClick={triggerSuddenMovement}
                className="flex-1 bg-brand-surface hover:bg-brand-container border border-brand-outline-variant/40 hover:border-brand-primary-container/40 rounded py-1.5 text-xs font-semibold text-brand-on-surface hover:text-brand-primary-container transition-all cursor-pointer flex items-center justify-center gap-1.5"
                title="Simulate thief picking up or running away with notebook"
              >
                <Radio className="w-3.5 h-3.5 animate-pulse text-brand-primary-container" />
                <span>SIMULATE SHAKE LOGS</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right half: Live Webcam & Console outbound Logs */}
        <div className="space-y-4 flex flex-col justify-between">
          
          {/* Simulated camera feed when armed / normal */}
          <div className="bg-brand-low/40 border border-brand-outline-variant/30 rounded p-4 flex flex-col justify-between">
            <span className="text-[10px] text-brand-on-surface-variant font-bold uppercase mb-2 block flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5 text-brand-primary-container" />
              WEBCAM_MONITORING: {telemetry.webcamActive ? 'ESTABLISHED FEED' : 'STANDBY'}
            </span>
            
            <div className="w-full h-44 bg-brand-lowest rounded border border-brand-outline-variant/20 relative overflow-hidden flex items-center justify-center">
              {telemetry.webcamActive && streamActive ? (
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-4">
                  <Camera className="w-8 h-8 text-brand-on-surface-variant/30 mx-auto mb-2" />
                  <p className="text-[10px] text-brand-on-surface-variant/50 font-sans">
                    Camera is sitting in standby. Remote photo requests or trip-switch locks triggers real-time stream.
                  </p>
                </div>
              )}
              {/* Scanlines overlays */}
              <div className="absolute inset-0 bg-brand-primary-container/2 pointer-events-none border border-brand-outline-variant/10" />
            </div>
          </div>

          {/* Secure local check in details */}
          <div className="bg-brand-low/40 border border-brand-outline-variant/30 rounded p-4 font-mono text-[10px] space-y-1.5">
            <span className="text-brand-on-surface-variant/60 font-semibold block uppercase">LOCAL REASONING:</span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <div>OS: <span className="text-brand-on-surface">{telemetry.operatingSystem}</span></div>
              <div>Host ID: <span className="text-brand-on-surface">{telemetry.hostName}</span></div>
              <div>MAC: <span className="text-brand-on-surface select-all">{telemetry.macAddress}</span></div>
              <div>Piped IP: <span className="text-brand-on-surface select-all">{telemetry.ipAddress}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Outbound connection feed log console */}
      <div className="bg-brand-lowest border border-brand-outline-variant/40 rounded p-3 h-28 overflow-y-auto no-scrollbar font-mono text-[10px] leading-relaxed select-text flex flex-col justify-between">
        <div className="space-y-1">
          <span className="text-[8px] text-brand-on-surface-variant/50 font-bold block select-none mb-1 uppercase tracking-widest border-b border-brand-outline-variant/20 pb-1">
            DAEMON_SYNC_SOCKET_TRACE
          </span>
          <div className="max-h-16 overflow-y-auto no-scrollbar">
            {logs.slice(-5).map(log => (
              <div key={log.id} className="flex gap-2">
                <span className="text-brand-outline/40">[{log.timestamp}]</span>
                <span className={`font-semibold ${
                  log.type === 'alert' ? 'text-red-400' :
                  log.type === 'warning' ? 'text-yellow-400' :
                  log.type === 'success' ? 'text-green-400' :
                  'text-brand-primary-container'
                }`}>
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
