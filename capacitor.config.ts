import type { CapacitorConfig } from '@capacitor/cli';

const paper = '#fdfdf8';

const config: CapacitorConfig = {
  appId: 'com.majidkabir.stepstephik',
  appName: 'Step, step, Hik',
  webDir: 'dist',
  backgroundColor: paper, // behind the web view, so there is no white frame before the first drawing
  zoomEnabled: false,
  loggingBehavior: 'debug',
  ios: { contentInset: 'never', scrollEnabled: false, allowsLinkPreview: false },
  android: { allowMixedContent: false },
  plugins: {
    SystemBars: { hidden: true, animation: 'NONE', insetsHandling: 'native', initialViewportFitValueHint: 'cover' },
    // Part of Capacitor, never used here. The game does not talk to anybody.
    CapacitorHttp: { disabled: true },
    CapacitorCookies: { disabled: true },
  },
};

export default config;
