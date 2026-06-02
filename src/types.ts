export interface BaseHostTelemetry {
  status: 'secured' | 'armed' | 'stolen_lockdown';
  sirenActive: boolean;
  webcamActive: boolean;
  longitude: number;
  latitude: number;
  batteryPercent: number;
  chargerConnected: boolean;
  lidOpen: boolean;
  lastCheckIn: string;
  customWarningText: string;
  ipAddress: string;
  macAddress: string;
  hostName: string;
  operatingSystem: string;
  gForceX: number;
  gForceY: number;
  gForceZ: number;
}

export interface StolenCapture {
  id: string;
  timestamp: string;
  photoUrl: string;
  ipAddress: string;
  approximateLocation: string;
  isSimulated: boolean;
  details: string;
}

export interface SyncMessage {
  id: string;
  timestamp: string;
  sender: 'laptop_agent' | 'phone_apk' | 'cloud_server';
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
}
