import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

const envPath = path.join(process.cwd(), '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const mongoMatch = envContent.match(/MONGODB_URI=(.+)/);
const uri = mongoMatch[1].trim().replace(/^"|"$/g, '');

const Infographic = (await import('./models/Infographic.js')).default;

await mongoose.connect(uri);
const items = await Infographic.find({ status: 'published' }).sort({ createdAt: 1 });
console.log(`Renormalizing ${items.length} items...`);
for (let i = 0; i < items.length; i++) {
  await Infographic.findByIdAndUpdate(items[i]._id, { order: i + 1 });
  console.log(`  ${i + 1}. ${items[i].title}`);
}
await mongoose.disconnect();
console.log('Done');
