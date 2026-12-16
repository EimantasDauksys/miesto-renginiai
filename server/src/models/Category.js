import mongoose from 'mongoose';

// Renginių kategorijos (pvz. Koncertas, Sportas). Jas įveda administratorius.
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 50 },
});

// Pavadinimas unikalus. strength: 2 - neskiria didžiųjų ir mažųjų raidžių: "koncertas" ir "Koncertas" yra tas pats.
categorySchema.index({ name: 1 }, { name: 'name_unikalus', unique: true, collation: { locale: 'lt', strength: 2 } });

export default mongoose.model('Category', categorySchema);
