import React, { useState } from 'react';
import { BaseHostTelemetry, StolenCapture, SyncMessage } from '../types';
import { Smartphone, Shield, ShieldCheck, MapPin, Eye, Camera, Network, Volume2, ShieldAlert, Trash2, Sliders, Smartphone as PhoneIcon } from 'lucide-react';

interface PhoneControllerProps {
  telemetry: BaseHostTelemetry;
  setTelemetry: React.Dispatch<React.SetStateAction<BaseHostTelemetry>>;
  onTriggerAlarm: (active: boolean) => void;
  captures: StolenCapture[];
  setCaptures: React.Dispatch<React.SetStateAction<StolenCapture[]>>;
  logs: SyncMessage[];
  onAddLog: (msg: string, type: 'info' | 'warning' | 'success' | 'alert') => void;
}

export const PhoneController: React.FC<PhoneControllerProps> = ({
  telemetry,
  setTelemetry,
  onTriggerAlarm,
  captures,
  setCaptures,
  logs,
  onAddLog
}) => {
  const [warningInput, setWarningInput] = useState(telemetry.customWarningText);
  const [wipePassword, setWipePassword] = useState('');
  const [wipeConfirmVisible, setWipeConfirmVisible] = useState(false);
  const [wipingState, setWipingState] = useState<'idle' | 'counting' | 'completed'>('idle');
  const [wipeCountdown, setWipeCountdown] = useState(5);

  // Trigger remote siren toggle
  const toggleSirenRemote = () => {
    const nextState = !telemetry.sirenActive;
    setTelemetry(prev => ({ ...prev, sirenActive: nextState }));
    
    if (nextState) {
      onAddLog("📱 REMOTE ACTION: Siren alarm system triggered from APK Controller.", "alert");
      onTriggerAlarm(true);
    } else {
      onAddLog("📱 REMOTE ACTION: Siren alarm silenced remotely from APK Controller.", "success");
      onTriggerAlarm(false);
    }
  };

  // Trigger remote total lock
  const toggleLockRemote = () => {
    const nextState = telemetry.status === 'stolen_lockdown' ? 'secured' : 'stolen_lockdown';
    
    setTelemetry(prev => ({
      ...prev,
      status: nextState,
      // If locking, auto trigger camera and siren to get thief attention
      sirenActive: nextState === 'stolen_lockdown' ? true : prev.sirenActive,
      webcamActive: nextState === 'stolen_lockdown' ? true : prev.webcamActive
    }));

    if (nextState === 'stolen_lockdown') {
      onAddLog("📱 REMOTE ACTION: Imposed Level 10 SECURITY LOCKDOWN constraint on host computer.", "alert");
      onTriggerAlarm(true);
    } else {
      onAddLog("📱 REMOTE ACTION: Cleared security lockdown constraint from APK Controller.", "success");
      onTriggerAlarm(false);
    }
  };

  // Dynamic warning feedback sync to the laptop
  const pushWarningMessage = (e: React.FormEvent) => {
    e.preventDefault();
    setTelemetry(prev => ({ ...prev, customWarningText: warningInput }));
    onAddLog(`📱 REMOTE ACTION: Dynamic block banner text updated: "${warningInput}"`, "info");
  };

  // Simulated Web-Cam image capture requester
  const captureRemoteSnapshot = () => {
    onAddLog("📱 REMOTE ACTION: Requesting real-time camera snapshot from host...", "info");
    
    setTimeout(() => {
      const newCapture: StolenCapture = {
        id: `CAP-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toLocaleTimeString(),
        photoUrl: '', // Will treat empty as drawing retro avatar
        ipAddress: telemetry.ipAddress,
        approximateLocation: `LAT: ${telemetry.latitude.toFixed(4)}, LNG: ${telemetry.longitude.toFixed(4)}`,
        isSimulated: true,
        details: telemetry.lidOpen ? '⚠️ Front face detected (approx confidence score: 94.8%)' : '❌ Capture failed: Notebook physical lid closed.'
      };

      setCaptures(prev => [newCapture, ...prev]);
      onAddLog(`📸 EVIDENCE ACQUIRED: Device camera snapshot saved - [Host ID: ${telemetry.hostName}]`, "success");
    }, 700);
  };

  // Remote wipe self destruct countdown simulation
  const startRemoteWipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (wipePassword.toLowerCase() === 'wipe' || wipePassword === '1234') {
      setWipeConfirmVisible(false);
      setWipingState('counting');
      setWipeCountdown(5);
      onAddLog("🚨 CRITICAL DETONATION COMING: REMOTE FIRMWARE ENCRYPTION ROUTINES COMMENCING IN 5 SECONDS!", "alert");
      
      const interval = setInterval(() => {
        setWipeCountdown(c => {
          if (c <= 1) {
            clearInterval(interval);
            setWipingState('completed');
            onAddLog("💀 WIPE COMPLETE: Host notebook hard drives wiped out successfully. Secure shred algorithms executed.", "alert");
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    } else {
      alert("Invalid verification password. Type 'wipe' to proceed.");
    }
  };

  // Radar simulator relative coordinate adjustments
  const handleGeoChange = (type: 'lat' | 'lng', val: number) => {
    setTelemetry(prev => ({
      ...prev,
      latitude: type === 'lat' ? val : prev.latitude,
      longitude: type === 'lng' ? val : prev.longitude
    }));
  };

  return (
    <div className="w-[360px] h-[720px] bg-zinc-950 border-[12px] border-zinc-800 rounded-[44px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] relative overflow-hidden flex flex-col p-1.5 ring-4 ring-zinc-900 select-none" id="phone-apk-container">
      {/* Outer sensor notch & speaker overlay styling */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 w-32 h-6 bg-zinc-950 rounded-full z-40 flex items-center justify-around px-4">
        <div className="w-12 h-1 bg-zinc-800 rounded-full" />
        <div className="w-3.5 h-3.5 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center">
          <div className="w-1.5 h-1.5 bg-blue-900/60 rounded-full" />
        </div>
      </div>

      {/* Internal Phone Operating Canvas Screen */}
      <div className="flex-1 bg-zinc-900 rounded-[34px] overflow-hidden flex flex-col pt-6 font-mono relative">
        
        {/* APK Application top bar status */}
        <div className="bg-zinc-950/70 py-2.5 px-6 border-b border-zinc-800/80 flex items-center justify-between text-[10px] text-zinc-400 font-sans tracking-wide">
          <span className="font-bold flex items-center gap-1">
            <Network className="w-3.5 h-3.5 text-green-400" />
            AEGIS APK v1.4
          </span>
          <div className="flex items-center gap-2">
            <span>PING: 24ms</span>
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          </div>
        </div>

        {/* ===================== WIPING PROCESS DETONATOR BANNER ===================== */}
        {wipingState !== 'idle' && (
          <div className="absolute inset-0 bg-black/95 z-50 flex flex-col items-center justify-center text-center p-6">
            {wipingState === 'counting' ? (
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-full border-4 border-red-500 flex items-center justify-center mx-auto text-xl font-bold animate-ping text-red-500">
                  {wipeCountdown}
                </div>
                <h3 className="text-red-400 font-black tracking-widest text-sm">WIPING IN PROGRESS</h3>
                <p className="text-[10px] text-zinc-400">
                  Pushing instant low-level SSD block encryption overwrite commands to {telemetry.hostName}.
                </p>
                <div className="w-32 bg-zinc-800 h-1 rounded-full mx-auto overflow-hidden">
                  <div className="bg-red-500 h-full animate-pulse" style={{ width: `${(wipeCountdown / 5) * 100}%` }} />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-full bg-green-950 border border-green-500 flex items-center justify-center mx-auto text-green-400 font-bold text-xl">
                  ✓
                </div>
                <h3 className="text-green-400 font-bold text-sm uppercase">HOST CRUSHED</h3>
                <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                  Encryption lockdown finalized. Filesystem metadata headers zeroed. Hard drive state locked from booting.
                </p>
                <button
                  type="button"
                  onClick={() => setWipingState('idle')}
                  className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[10px] uppercase font-bold rounded cursor-pointer"
                >
                  Exit Detonator
                </button>
              </div>
            )}
          </div>
        )}

        {/* Outer scrolling APK control deck */}
        <div className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 space-y-4 text-xs select-none">
          
          {/* Linked Client status overview card */}
          <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider">SECURED COMPANION STATUS</span>
              <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase flex items-center gap-1 ${
                telemetry.status === 'stolen_lockdown'
                  ? 'bg-red-950 border border-red-500/50 text-red-400 animate-pulse'
                  : telemetry.status === 'armed'
                    ? 'bg-yellow-950 border border-yellow-500/50 text-yellow-300'
                    : 'bg-green-950 border border-green-500/20 text-green-400'
              }`}>
                {telemetry.status.replace('_', ' ')}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400">
                <Smartphone className="w-5 h-5 text-blue-400" />
              </div>
              <div className="flex-1">
                <h4 className="text-[11px] font-bold text-zinc-200 uppercase">{telemetry.hostName}</h4>
                <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-0.5">
                  <span className="flex items-center gap-1 text-[9px]">
                    🔋 Client Battery: {Math.round(telemetry.batteryPercent)}%
                  </span>
                  <span>{telemetry.chargerConnected ? '🔌 A/C ON' : '⚠️ ON BATTERY'}</span>
                </div>
              </div>
            </div>
            
            {/* Connection Health bar block */}
            <div className="border-t border-zinc-800 pt-2 flex items-center justify-between text-[9px] text-zinc-500">
              <span>GPS Precision: Ranging 3-8m</span>
              <span>LID STATUS: {telemetry.lidOpen ? 'OPEN' : 'CLOSED'}</span>
            </div>
          </div>

          {/* Core Remote Commands button dock */}
          <div className="space-y-2">
            <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest pl-1">WARPING COMMAND PIPES</span>
            
            <div className="grid grid-cols-2 gap-2">
              {/* Force Lock toggle button */}
              <button
                type="button"
                onClick={toggleLockRemote}
                className={`py-3 px-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all text-[11px] font-bold cursor-pointer ${
                  telemetry.status === 'stolen_lockdown'
                    ? 'bg-red-500/20 border-red-500 text-red-400'
                    : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-800 text-zinc-200'
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
                <span>{telemetry.status === 'stolen_lockdown' ? 'RELEASE DECK' : 'REMOTE LOCKDOWN'}</span>
              </button>

              {/* Siren Alarm toggle button */}
              <button
                type="button"
                onClick={toggleSirenRemote}
                className={`py-3 px-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all text-[11px] font-bold cursor-pointer ${
                  telemetry.sirenActive
                    ? 'bg-yellow-500/20 border-yellow-500 text-yellow-300'
                    : 'bg-zinc-950 hover:bg-zinc-900 border-zinc-800 text-zinc-200'
                }`}
              >
                <Volume2 className={`w-5 h-5 ${telemetry.sirenActive ? 'animate-bounce' : ''}`} />
                <span>{telemetry.sirenActive ? 'SILENCE ALARM' : 'PANIC SIREN'}</span>
              </button>
            </div>

            {/* Minor command lists */}
            <div className="grid grid-cols-2 gap-2">
              {/* Photo snap requester */}
              <button
                type="button"
                onClick={captureRemoteSnapshot}
                className="py-2.5 px-2 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold cursor-pointer flex items-center justify-center gap-1.5 text-[10px]"
              >
                <Camera className="w-3.5 h-3.5 text-blue-400" />
                <span>SNAP PHOTO</span>
              </button>

              {/* Data wipe displayer */}
              <button
                type="button"
                onClick={() => setWipeConfirmVisible(true)}
                className="py-2.5 px-2 rounded-xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-red-400 hover:text-red-300 font-semibold cursor-pointer flex items-center justify-center gap-1.5 text-[10px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>REMOTE WIPE</span>
              </button>
            </div>
          </div>

          {/* Wipe Confirmation Modal block in APK view */}
          {wipeConfirmVisible && (
            <div className="bg-red-950/90 border border-red-500 p-3 rounded-xl space-y-2 mt-2 animate-fade-in">
              <span className="text-[10px] font-bold text-red-100 flex items-center gap-1">
                ⚠️ CONFIRM HARD ENCRYPTION DETONATION
              </span>
              <p className="text-[9px] text-red-200/80 font-sans">
                Wiping is irreversible. This completely scrambles and reformats the target laptop client storage!
              </p>
              <form onSubmit={startRemoteWipe} className="space-y-2">
                <input
                  type="text"
                  value={wipePassword}
                  onChange={(e) => setWipePassword(e.target.value)}
                  placeholder="Type 'wipe' to authorize"
                  className="w-full bg-zinc-950 border border-red-500/40 text-[10px] text-white p-1 ml-0 rounded outline-none"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-red-600 hover:bg-red-500 text-white rounded text-[9px] py-1 font-bold cursor-pointer font-sans"
                  >
                    WIPE IMMEDIATELY
                  </button>
                  <button
                    type="button"
                    onClick={() => setWipeConfirmVisible(false)}
                    className="px-2 bg-zinc-800 rounded text-zinc-300 text-[9px] py-1 font-semibold cursor-pointer font-sans"
                  >
                    CANCEL
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Threat Warning Message settings form */}
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
            <span className="text-[9px] text-zinc-500 font-bold block uppercase pl-1">CRITICAL SCREEN WARNING BANNER</span>
            <form onSubmit={pushWarningMessage} className="space-y-2">
              <input
                type="text"
                value={warningInput}
                onChange={(e) => setWarningInput(e.target.value)}
                placeholder="Alert text sprayed on laptop interface..."
                className="w-full bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-200 p-2 rounded outline-none focus:border-zinc-700"
              />
              <button
                type="submit"
                className="w-full bg-zinc-800 hover:bg-zinc-700 font-bold text-zinc-200 rounded py-1.5 text-[9px] cursor-pointer"
              >
                UPDATE WARNING DECK
              </button>
            </form>
          </div>

          {/* Simulated Interactive Radar GPS Panel */}
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[9px] text-zinc-500 font-bold block uppercase pl-1">TRACKER RADAR TELEMETRY</span>
              <span className="text-[8px] text-green-400 font-mono">LOCK: LAT:{telemetry.latitude.toFixed(2)} / LNG:{telemetry.longitude.toFixed(2)}</span>
            </div>

            {/* Simple tactical micro-radar canvas */}
            <div className="h-28 bg-zinc-900 rounded border border-zinc-800 flex items-center justify-center relative overflow-hidden">
              {/* Radar rings */}
              <div className="absolute w-24 h-24 border border-green-500/20 rounded-full" />
              <div className="absolute w-16 h-16 border border-green-500/25 rounded-full" />
              <div className="absolute w-8 h-8 border border-green-500/30 rounded-full" />
              {/* Radar line scan element */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-green-500/5 to-transparent rotate-sweep origin-center animate-spin" style={{ animationDuration: '3.5s' }} />
              
              {/* Target notebook location marker */}
              <div className="absolute bg-green-500 w-2.5 h-2.5 rounded-full shadow-[0_0_10px_rgba(34,197,94,0.8)] animate-pulse" style={{
                top: `${((telemetry.latitude - 48.0) * 10) + 50}%`,
                left: `${((telemetry.longitude - 2.0) * 10) + 50}%`
              }}>
                <span className="absolute -top-4 -right-10 bg-black/80 px-1 rounded border border-green-500/30 font-mono text-[6px] text-green-400 whitespace-nowrap">
                  🎯 NOTEBOOK_CLIENT ({telemetry.batteryPercent.toFixed(0)}%)
                </span>
              </div>
            </div>

            {/* Controls to adjust longitude and latitude (simulating notebook movement) */}
            <div className="grid grid-cols-2 gap-2 text-[8px] font-mono text-zinc-400">
              <div>
                <span className="block mb-1">LATITUDE ACCURACY:</span>
                <input
                  type="range"
                  min="48.0"
                  max="49.0"
                  step="0.01"
                  value={telemetry.latitude}
                  onChange={(e) => handleGeoChange('lat', parseFloat(e.target.value))}
                  className="w-full accent-green-500 cursor-ew-resize"
                />
              </div>
              <div>
                <span className="block mb-1">LONGITUDE COORDS:</span>
                <input
                  type="range"
                  min="2.0"
                  max="3.0"
                  step="0.01"
                  value={telemetry.longitude}
                  onChange={(e) => handleGeoChange('lng', parseFloat(e.target.value))}
                  className="w-full accent-green-500 cursor-ew-resize"
                />
              </div>
            </div>
          </div>

          {/* Evidence Vault Photo Captured database view inside Phone APK */}
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
            <span className="text-[9px] text-zinc-500 font-bold block uppercase pl-1">EVIDENCE CAPTURE VAULT</span>
            
            {captures.length === 0 ? (
              <div className="text-center p-3 text-[9px] text-zinc-600 italic">
                No automatic or remote snapshots in bank.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
                {captures.map(snap => (
                  <div key={snap.id} className="bg-zinc-900 border border-zinc-800/80 p-2 rounded flex gap-2 items-center">
                    <div className="w-8 h-8 rounded bg-zinc-950 border border-zinc-800 flex items-center justify-center text-red-400 font-bold text-[9px] relative">
                      <Camera className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    
                    <div className="flex-1 text-[8px] font-mono leading-tight">
                      <div className="flex justify-between font-bold text-zinc-300">
                        <span>{snap.id}</span>
                        <span>{snap.timestamp}</span>
                      </div>
                      <p className="text-zinc-500 text-[7px] mt-0.5">{snap.approximateLocation}</p>
                      <span className="text-emerald-400 font-sans block mt-0.5 text-[8px]">{snap.details}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Home dynamic touch bar overlay */}
        <div className="bg-zinc-950/70 py-1.5 flex justify-center border-t border-zinc-800/40">
          <div className="w-24 h-1 bg-zinc-700 rounded-full" />
        </div>
      </div>
    </div>
  );
};
