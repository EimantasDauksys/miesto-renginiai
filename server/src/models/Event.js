import mongoose from 'mongoose';

// Renginiai. "ref" - ryšys su kita kolekcija (kaip foreign key SQL bazėje).
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  description: { type: String, trim: true, maxlength: 2000, default: '' }, // neprivalomas
  price: { type: Number, min: 0, default: null }, // eurais: 0 - nemokamai, null - nenurodyta
  priceFrom: { type: Boolean, default: false }, // true - bilietų variantų keli, price yra pigiausio kaina
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  date: { type: Date, required: true }, // renginio data ir laikas
  place: { type: String, required: true, trim: true, maxlength: 150 },
  photo: { type: String, required: true }, // nuotraukos failo vardas aplanke uploads
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Naujas renginys laukia, kol administratorius patvirtins. Viešai rodomi tik "approved".
  status: { type: String, enum: ['pending', 'approved', 'blocked'], default: 'pending' },
  rating: { type: Number, default: 0 }, // žvaigždutės paspaudimų skaičius
  // Naršyklės, iš kurių jau įvertinta. select: false - šis sąrašas niekada nesiunčiamas į naršyklę.
  // shortcut: sąrašas laikomas pačiame renginyje, kai vertintojų bus šimtai tūkstančių - reikės atskiros kolekcijos.
  voters: { type: [String], select: false },
}, { timestamps: true });

// Viešoje srityje ieškoma pagal šiuos laukus, indeksas paiešką pagreitina
eventSchema.index({ status: 1, category: 1, date: 1 });

export default mongoose.model('Event', eventSchema);
