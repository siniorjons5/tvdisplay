export type Language = 'fa' | 'en';

export type StudioTab = 'simulator' | 'code' | 'architecture' | 'build';

export type HostState =
  | 'Idle'
  | 'Connected'
  | 'Fullscreen'
  | 'Cleared'
  | 'Disconnected';

export type PreviewContentType =
  | 'Welcome'
  | 'Text'
  | 'Image'
  | 'Html'
  | 'Dashboard'
  | 'Custom'
  | 'Blank';

export interface SimulatedMonitor {
  deviceName: string;
  friendlyName: string;
  adapterName: string;
  isPrimary: boolean;
  isConnected: boolean;
  left: number;
  top: number;
  width: number;
  height: number;
  refreshRateHz: number;
  dpiScale: number;
  connectionType: string;
}

export const TV_SAMPLE_IMAGE_URL = '/src/assets/images/tv_sample_artwork_1798561757295.jpg';

export const INITIAL_MONITORS: SimulatedMonitor[] = [
  {
    deviceName: '\\\\.\\DISPLAY1',
    friendlyName: 'Dell UltraSharp U2723QE',
    adapterName: 'NVIDIA GeForce RTX 4060',
    isPrimary: true,
    isConnected: true,
    left: 0,
    top: 0,
    width: 2560,
    height: 1440,
    refreshRateHz: 60,
    dpiScale: 125,
    connectionType: 'DisplayPort',
  },
  {
    deviceName: '\\\\.\\DISPLAY2',
    friendlyName: 'Samsung 55" 4K Smart TV',
    adapterName: 'NVIDIA GeForce RTX 4060',
    isPrimary: false,
    isConnected: true,
    left: 2560,
    top: 0,
    width: 3840,
    height: 2160,
    refreshRateHz: 60,
    dpiScale: 150,
    connectionType: 'HDMI 2.1',
  },
  {
    deviceName: '\\\\.\\DISPLAY3',
    friendlyName: 'LG OLED C3 Secondary',
    adapterName: 'NVIDIA GeForce RTX 4060',
    isPrimary: false,
    isConnected: false,
    left: 6400,
    top: 0,
    width: 1920,
    height: 1080,
    refreshRateHz: 120,
    dpiScale: 100,
    connectionType: 'HDMI',
  },
];
