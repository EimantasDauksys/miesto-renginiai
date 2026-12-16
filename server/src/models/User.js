import mongoose from 'mongoose';

// Vartotojai: paprasti (user) ir administratoriai (admin)
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true }, // tik užšifruotas slaptažodis, niekada atviras tekstas
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  blocked: { type: Boolean, default: false }, // true - administratorius užblokavo vartotoją
}, { timestamps: true });

export default mongoose.model('User', userSchema);
