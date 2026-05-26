// Staging (Railway deployment)
const STAGING_BASE = 'https://web-production-6c397.up.railway.app/api';

// Local dev — change to this when running the backend locally:
//   Android Emulator → 'http://10.0.2.2:8000/api'
//   Real device (same WiFi) → 'http://192.168.X.X:8000/api'
//   iOS Simulator → 'http://localhost:8000/api'
export const API_BASE = STAGING_BASE;
export const CUSTOMER_API_BASE = `${API_BASE}/customer`;
export const WS_BASE = 'wss://web-production-6c397.up.railway.app/ws';
