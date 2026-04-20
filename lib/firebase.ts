// ============================================================
// DataSync Portal Assíncrono — Firebase Configuration
// ============================================================

// Firebase config — replace with real credentials in production
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'datasync-demo',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'datasync-demo.appspot.com',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '000000000000',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '1:000000000000:web:0000000000000000',
};

/**
 * Check if we're running in mock/demo mode
 * (no real Firebase credentials)
 */
export const IS_MOCK_MODE = !process.env.NEXT_PUBLIC_FIREBASE_API_KEY || 
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY === 'demo-api-key';

/**
 * Log mock mode status
 */
if (typeof window !== 'undefined' && IS_MOCK_MODE) {
  console.log(
    '%c🔧 DataSync Portal Assíncrono — Modo Demo Ativo',
    'color: #00ff88; font-weight: bold; font-size: 14px;'
  );
  console.log(
    '%cOs dados exibidos são simulados. Para conectar ao Firebase real, defina as variáveis de ambiente.',
    'color: #a0a0a0;'
  );
}

export { firebaseConfig };
