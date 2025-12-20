// debug.js
console.log('🔍 Debugging server issues...\n');

// Test basic imports
try {
  console.log('1. Testing config...');
  const config = require('./config/index.js');
  console.log('✅ Config loaded successfully');
  console.log('   Type:', typeof config);
  console.log('   Has app property:', !!config.app);
} catch (error) {
  console.log('❌ Config error:', error.message);
}

console.log('\n2. Testing route imports...');
const routes = [
  { name: 'auth', path: './routes/auth.js' },
  { name: 'prescription', path: './routes/prescription.js' },
  { name: 'medication', path: './routes/medication.js' },
  { name: 'ai', path: './routes/ai.js' },
  { name: 'reminders', path: './routes/reminders.js' }
];

routes.forEach(route => {
  try {
    const module = require(route.path);
    console.log(`   ${route.name}:`, typeof module);
    
    // Check if it's a router
    if (module && typeof module === 'object') {
      console.log(`     Constructor: ${module.constructor?.name}`);
      console.log(`     Is Router: ${module.constructor?.name === 'Router' ? 'Yes' : 'No'}`);
      
      // Check common router methods
      const methods = ['get', 'post', 'put', 'delete', 'use'];
      methods.forEach(method => {
        if (typeof module[method] === 'function') {
          console.log(`     Has ${method} method: ✅`);
        }
      });
    }
  } catch (error) {
    console.log(`   ${route.name}: ❌ ${error.message}`);
  }
});

console.log('\n3. Checking middleware functions...');
try {
  const logger = require('./utils/logger');
  console.log('   logger.requestLogger type:', typeof logger.requestLogger);
  console.log('   Is function:', typeof logger.requestLogger === 'function');
} catch (error) {
  console.log('   Logger error:', error.message);
}