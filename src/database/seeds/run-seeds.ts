import connectDB from '../../config/database';
import { seedProviders } from './01-providers.seed';

const runSeeds = async () => {
  await connectDB();

  try {
    await seedProviders();
    // Add more seeders here in order
    console.log('🌱 All seeds completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

runSeeds();
