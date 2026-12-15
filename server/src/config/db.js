import dns from 'node:dns';
import mongoose from 'mongoose';

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('MongoDB connection failed: MONGO_URI environment variable is not set');
    process.exit(1);
  }

  // On some Windows setups Node's c-ares defaults to loopback 127.0.0.1, causing SRV lookup ECONNREFUSED
  if (
    mongoUri.startsWith('mongodb+srv://') &&
    dns.getServers().every((server) => server === '127.0.0.1' || server === '::1')
  ) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  try {
    const conn = await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 6000 });
    console.log(`MongoDB connected successfully (${conn.connection.host})`);
  } catch (primaryError) {
    // Some dual-stack ISPs (e.g. mobile CGNAT) fail IPv4 TLS on port 27017 with SSL alert 80 while IPv6 succeeds
    try {
      await mongoose.disconnect().catch(() => {});
      const conn = await mongoose.connect(mongoUri, {
        family: 6,
        serverSelectionTimeoutMS: 10000,
      });
      console.log(`MongoDB connected successfully over IPv6 (${conn.connection.host})`);
    } catch (fallbackError) {
      console.error('MongoDB connection failed:', primaryError.message);
      if (fallbackError.message !== primaryError.message) {
        console.error('MongoDB IPv6 fallback failed:', fallbackError.message);
      }
      process.exit(1);
    }
  }
};

export default connectDB;
