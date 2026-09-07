import dotenv from 'dotenv';
import fs from 'node:fs';

dotenv.config();

const isRunningInDocker = fs.existsSync('/.dockerenv');

if (process.env.NODE_ENV !== 'production' && !isRunningInDocker) {
  dotenv.config({ path: '.env.local', override: true });
}
