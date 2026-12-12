// Isi dengan konfigurasi aplikasi Firebase milikmu.
// Nilai di file frontend bukan private key. Jangan pernah menaruh Firebase Admin SDK di sini.
export const firebaseConfig = {
  apiKey: "GANTI_DENGAN_API_KEY",
  authDomain: "PROJECT_ID.firebaseapp.com",
  databaseURL: "https://PROJECT_ID-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "PROJECT_ID",
  storageBucket: "PROJECT_ID.appspot.com",
  messagingSenderId: "GANTI_MESSAGING_SENDER_ID",
  appId: "GANTI_APP_ID"
};

export const firebaseReady = !Object.values(firebaseConfig).some(v =>
  String(v).includes("GANTI") || String(v).includes("PROJECT_ID")
);
