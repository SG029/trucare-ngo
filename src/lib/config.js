// Runtime configuration.
// If the Firebase web config is present (VITE_FIREBASE_API_KEY etc.), the app talks to Firebase.
// Otherwise it runs in DEMO mode: all data lives in this browser's localStorage, with seeded sample users.

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const IS_DEMO =
  import.meta.env.VITE_DEMO_MODE === 'true' || !firebaseConfig.apiKey || !firebaseConfig.projectId;

export const HELPLINES = [
  { id: 'childline', name: 'Childline', number: '1098', desc: 'Free 24/7 support for children and teens across India.', icon: 'call' },
  { id: 'telemanas', name: 'Tele-MANAS', number: '14416', desc: '24/7 mental-health helpline in 20+ Indian languages.', icon: 'psychology' },
  { id: 'emergency', name: 'Emergency', number: '112', desc: 'Immediate police, ambulance, or emergency help.', icon: 'emergency' },
];

// Neutral site used by "Quick exit"
export const QUICK_EXIT_URL = 'https://www.google.com/search?q=weather+today';

// ---- Demo mode only ----
export const DEMO_PASSWORD = 'demo1234';
export const DEMO_ACCOUNTS = [
  { email: 'riya@demo.in', label: 'Teen', who: 'Riya · “Sunny Otter”', icon: 'face' },
  { email: 'ananya@demo.in', label: 'Counsellor', who: 'Ananya Sharma', icon: 'support_agent' },
  { email: 'kavita@demo.in', label: 'Safeguarding lead', who: 'Kavita Rao', icon: 'shield_person' },
  { email: 'admin@demo.in', label: 'NGO admin', who: 'Udaan NGO admin', icon: 'admin_panel_settings' },
];
export const DEMO_INVITE_CODE = 'PUN015';

