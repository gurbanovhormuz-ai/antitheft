import React from 'react';
import { BaseHostTelemetry, SyncMessage } from '../types';
import { Server, Cpu, Smartphone, Database, Power, AlertTriangle, ShieldAlert, Cpu as SocketIcon, RefreshCw } from 'lucide-react';

interface CloudServerProps {
  telemetry: BaseHostTelemetry;
  logs: SyncMessage[];
  onClearLogs: () => void;
}

export const CloudServer: React.FC<CloudServerProps> = ({
  telemetry,
  logs,
  onClearLogs
}) => {
  return (
    <div className="flex-1 bg-brand-lowest text-brand-on-surface p-6 font-mono overflow-y-auto no-scrollbar flex flex-col justify-between h-full select-none" id="cloud-server-coordinator-face">
      <div className="space-y-4">
        {/* Cloud coordination header */}
        <div className="border-b border-brand-outline-variant/30 pb-4 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-brand-surface border border-brand-outline-variant/30 flex items-center justify-center text-indigo-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xs font-bold text-brand-on-surface uppercase tracking-widest font-mono">
                AEGIS_CLOUD_COORDINATOR
              </h1>
              <p className="text-[9px] text-brand-on-surface-variant/70 font-mono tracking-wider">
                CENTRAL SECURE GATEWAY ROUTING BROKER
              </p>
            </div>
          </div>

          <button
            onClick={onClearLogs}
            className="px-3 py-1 bg-brand-low hover:bg-brand-surface border border-brand-outline-variant/30 hover:border-brand-primary-container/30 text-[9px] font-bold uppercase rounded text-brand-on-surface-variant hover:text-brand-primary-container transition-all cursor-pointer font-mono"
          >
            Clear Broker Sockets
          </button>
        </div>

        {/* 3-Way Socket Mesh Topology representation */}
        <div className="bg-brand-low/40 border border-brand-outline-variant/30 rounded-xl p-5 space-y-4">
          <span className="text-[10px] text-brand-primary-container font-semibold uppercase tracking-wider block">
            AEGIS DUAL-INTERFACE TUNNEL TOPOLOGY
          </span>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
            {/* 1. Phone interface node */}
            <div className="bg-brand-lowest p-3 rounded-lg border border-brand-outline-variant/20 flex flex-col items-center text-center space-y-2 relative z-10 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-blue-950 border border-blue-500/40 flex items-center justify-center text-blue-400 animate-pulse">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <strong className="text-xs text-brand-on-surface block uppercase">Phone Handset</strong>
                <span className="text-[8px] bg-blue-950/40 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/10 font-bold uppercase tracking-wider mt-1 inline-block">Simulated APK</span>
              </div>
              <div className="text-[8px] text-brand-on-surface-variant/70 text-left w-full space-y-0.5 border-t border-brand-outline-variant/10 pt-2 font-mono">
                <div>Socket ID: <strong className="text-brand-on-surface">apk_tunnel_09x</strong></div>
                <div>Ping: <strong className="text-emerald-400">24ms</strong></div>
                <div>Status: <strong className="text-emerald-400">ACTIVE</strong></div>
              </div>
            </div>

            {/* 2. Central Cloud Router node */}
            <div className="bg-brand-lowest p-3 rounded-lg border border-brand-outline-variant/20 flex flex-col items-center text-center space-y-2 relative z-10 shadow-md">
              <div className="w-10 h-10 rounded-full bg-indigo-950 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Server className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <strong className="text-xs text-brand-on-surface block uppercase">Aegis Server</strong>
                <span className="text-[8px] bg-indigo-950/40 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/10 font-bold uppercase tracking-wider mt-1 inline-block">Cloud Gateway</span>
              </div>
              <div className="text-[8px] text-brand-on-surface-variant/70 text-left w-full space-y-0.5 border-t border-brand-outline-variant/10 pt-2 font-mono">
                <div>Broker ID: <strong className="text-brand-on-surface">shd_edge_341</strong></div>
                <div>Relays: <strong className="text-indigo-400">2 Peers Sync</strong></div>
                <div>Signal: <strong className="text-emerald-400">SECURE</strong></div>
              </div>
            </div>

            {/* 3. Target Notebook client node */}
            <div className="bg-brand-lowest p-3 rounded-lg border border-brand-outline-variant/20 flex flex-col items-center text-center space-y-2 relative z-10 shadow-sm">
              <div className="w-10 h-10 rounded-full bg-emerald-950 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <Cpu className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <strong className="text-xs text-brand-on-surface block uppercase">Target Laptop</strong>
                <span className="text-[8px] bg-emerald-950/40 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/10 font-bold uppercase tracking-wider mt-1 inline-block">Daemon Client</span>
              </div>
              <div className="text-[8px] text-brand-on-surface-variant/70 text-left w-full space-y-0.5 border-t border-brand-outline-variant/10 pt-2 font-mono">
                <div>Client ID: <strong className="text-brand-on-surface">{telemetry.hostName}</strong></div>
                <div>Status: <strong className={`${telemetry.status === 'stolen_lockdown' ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>{telemetry.status.toUpperCase()}</strong></div>
                <div>Battery: <strong className="text-brand-on-surface">{Math.round(telemetry.batteryPercent)}%</strong></div>
              </div>
            </div>
            
            {/* Visual routing trace line backgrounds */}
            <div className="absolute top-1/2 left-[16%] right-[16%] h-0.5 bg-brand-outline-variant/10 -translate-y-1/2 hidden md:block" />
          </div>
        </div>

        {/* Sync message terminal feed */}
        <div className="bg-brand-low/40 border border-brand-outline-variant/30 rounded-xl p-4 flex-1 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex justify-between items-center pb-2 border-b border-brand-outline-variant/20">
              <span className="text-[10px] text-brand-primary-container font-semibold uppercase flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" />
                GATEWAY REAL-TIME SOCKET STREAMS
              </span>
              <span className="text-[8px] text-brand-on-surface-variant/60">LISTENING ON PORT 3000 CONTEXT</span>
            </div>

            <div className="h-64 overflow-y-auto no-scrollbar space-y-1.5 pr-2 select-text font-mono text-[10px]">
              {logs.map((log) => {
                const isSentByPhone = log.sender === 'phone_apk';
                const isSentByCloud = log.sender === 'cloud_server';
                const isAlert = log.type === 'alert' || log.type === 'warning';
                
                return (
                  <div key={log.id} className="p-2 bg-brand-lowest rounded border border-brand-outline-variant/10 flex items-start gap-2.5">
                    <span className="text-[9px] text-brand-on-surface-variant/40 pt-1 shrink-0">
                      [{log.timestamp}]
                    </span>
                    
                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center gap-1.5 select-none">
                        <span className={`text-[8px] font-bold uppercase rounded px-1.5 py-0.2 shrink-0 ${
                          isSentByPhone ? 'bg-blue-900/30 text-blue-400' :
                          isSentByCloud ? 'bg-indigo-900/30 text-indigo-400' :
                          'bg-emerald-900/30 text-emerald-400'
                        }`}>
                          {log.sender.replace('_', ' ')}
                        </span>
                        
                        <span className="text-[8px] text-brand-outline/40">socket-dispatch-pipe</span>
                      </div>
                      <p className={`text-[10px] leading-relaxed select-text font-medium ${isAlert ? 'text-red-400 animate-pulse' : 'text-brand-on-surface'}`}>
                        {log.message}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Warning message footer banner */}
      <div className="border-t border-brand-outline-variant/20 pt-4 mt-4 font-sans text-[10px] text-brand-on-surface-variant/60 leading-relaxed text-center flex items-center justify-center gap-1.5">
        <AlertTriangle className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
        <span>Demonstrating secure, real-time control relays protecting remote notebooks over virtual cloud gateways.</span>
      </div>
    </div>
  );
};
