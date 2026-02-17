// Environment configuration for InvestaGo Mobile
// Update API_BASE_URL to match your Laravel backend address

const ENV = {
  // ⚠️ IMPORTANT: Update this URL based on how you're running the app:
  //   - Android emulator: http://10.0.2.2:8000/api
  //   - iOS simulator:    http://localhost:8000/api
  //   - Physical device:  http://<YOUR_PC_IP>:8000/api  (e.g. http://192.168.1.5:8000/api)
  API_BASE_URL: __DEV__
    ? 'http://192.168.100.23:8000/api'
    : 'https://your-production-api.com/api',

  // App metadata
  APP_NAME: 'InvestaGo',
  APP_VERSION: '1.0.0',

  // Timeouts (reduced to 5s so app doesn't hang when backend is offline)
  API_TIMEOUT: 5000,

  // Cache durations (ms)
  MARKET_CACHE_DURATION: 10 * 60 * 1000, // 10 minutes
  STOCK_CACHE_DURATION: 5 * 60 * 1000,   // 5 minutes
};

export default ENV;
