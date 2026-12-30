import type { CapacitorConfig } from '@capacitor/cli';

const serverUrl = process.env.CAPACITOR_SERVER_URL?.trim();

const config: CapacitorConfig = {
  appId: 'com.exchangecoins.app',
  appName: 'Exchange Coins',
  webDir: 'dist',
  server: serverUrl
    ? {
        url: serverUrl,
        cleartext: false,
      }
    : {
        androidScheme: 'https',
      },
  android: {
    allowMixedContent: false,
    backgroundColor: '#ffffff',
  },
};

export default config;
