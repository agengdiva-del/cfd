import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.arjawinangun.cfd',
  appName: 'CFD Arjawinangun',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#0E5A36',
    allowMixedContent: false,
  },
};

export default config;
