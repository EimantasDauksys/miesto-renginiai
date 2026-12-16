import mongoose from 'mongoose';

// Prisijungia prie MongoDB. Adresas laikomas .env faile, ne kode.
export function connectDb() {
  return mongoose.connect(process.env.MONGO_URL);
}
