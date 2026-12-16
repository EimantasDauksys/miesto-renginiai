import mongoose from 'mongoose';

// Renginių kategorijos (pvz. Koncertas, Sportas). Jas įveda administratorius.
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 50 },
});

export default mongoose.model('Category', categorySchema);
