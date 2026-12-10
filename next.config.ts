import type { NextConfig } from 'next';

const appUrlHost = (() => {
  try {
    return process.env.APP_URL ? new URL(process.env.APP_URL).hostname : null;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  output: 'standalone',
  allowedDevOrigins: [
    '**.usercontent.goog',
    '**.googleusercontent.com',
    '**.google.com',
    '**.run.app',
    '**.cloudworkstations.dev',
    '**.web.app',
    '**.firebaseapp.com',
    '**.appspot.com',
    '**.goog',
    '**.com',
    '**.app',
    '**.dev',
    '**.net',
    '**.io',
    '127.0.0.1',
    '0.0.0.0',
    ...(appUrlHost ? [appUrlHost] : []),
  ],
};

export default nextConfig;
