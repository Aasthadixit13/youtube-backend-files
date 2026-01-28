
import mongoose from 'mongoose';
import dns from 'dns';

const connectDB = async () => {
  try {
    // Check if MONGO_URI is set
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }

    const mongoUri = process.env.MONGO_URI;
    const isSrvConnection = mongoUri.startsWith('mongodb+srv://');

    // Connection options to handle DNS and network issues
    const options = {
      serverSelectionTimeoutMS: 15000, // 15 seconds timeout for server selection
      socketTimeoutMS: 45000, // 45 seconds timeout for socket operations
      connectTimeoutMS: 15000, // 15 seconds timeout for initial connection
      retryWrites: true,
      retryReads: true,
    };

    // If using SRV, try to resolve DNS first to provide better error messages
    if (isSrvConnection) {
      try {
        const hostnameMatch = mongoUri.match(/mongodb\+srv:\/\/[^@]+@([^/]+)/);
        if (hostnameMatch) {
          const srvHostname = `_mongodb._tcp.${hostnameMatch[1]}`;
          console.log(`🔍 Attempting to resolve SRV record: ${srvHostname}`);
          
          // Try DNS resolution (this will help diagnose the issue)
          await dns.promises.resolveSrv(srvHostname);
          console.log('✅ DNS SRV record resolved successfully');
        }
      } catch (dnsError) {
        console.warn('⚠️ DNS SRV resolution failed, but continuing with connection attempt...');
        console.warn('   This might indicate DNS or network issues.');
      }
    }

    await mongoose.connect(mongoUri, options);
    console.log('✅ MongoDB Connected Successfully');
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected');
    });

  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    
    // Provide detailed troubleshooting based on error type
    if (err.message.includes('querySrv') || err.code === 'ECONNREFUSED' || err.syscall === 'querySrv') {
      console.error('\n🔧 DNS Resolution Error Detected');
      console.error('This error typically occurs due to:');
      console.error('  1. DNS server issues (common on Windows/corporate networks)');
      console.error('  2. MongoDB Atlas cluster is paused');
      console.error('  3. Network firewall blocking DNS queries');
      console.error('\n💡 Solutions to try:');
      console.error('  1. Flush DNS cache:');
      console.error('     Run in PowerShell (as Admin): ipconfig /flushdns');
      console.error('  2. Check MongoDB Atlas:');
      console.error('     - Log into https://cloud.mongodb.com');
      console.error('     - Verify cluster is running (not paused)');
      console.error('     - Check Network Access → IP Whitelist');
      console.error('     - Add 0.0.0.0/0 for testing (or your current IP)');
      console.error('  3. Use Direct Connection String:');
      console.error('     - In MongoDB Atlas → Connect → Connect your application');
      console.error('     - Click "Choose a connection method"');
      console.error('     - Select "Standard connection string" (not SRV)');
      console.error('     - Copy the connection string and update MONGO_URI');
      console.error('  4. Try different DNS server:');
      console.error('     - Change to Google DNS (8.8.8.8) or Cloudflare (1.1.1.1)');
      console.error('  5. Check internet connectivity:');
      console.error('     - Ensure you can access https://cloud.mongodb.com');
    } else if (err.message.includes('authentication failed')) {
      console.error('\n🔐 Authentication Error');
      console.error('Check your MongoDB Atlas username and password in MONGO_URI');
    } else if (err.message.includes('timeout')) {
      console.error('\n⏱️ Connection Timeout');
      console.error('Check your network connection and MongoDB Atlas cluster status');
    }
    
    console.error('\nFull error details:', err);
    
    // In development, you might want to continue without DB
    // But for production, we should exit
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    } else {
      console.warn('\n⚠️ Continuing without database connection (development mode)');
      console.warn('⚠️ Some features may not work until database is connected');
    }
  }
};

export default connectDB;