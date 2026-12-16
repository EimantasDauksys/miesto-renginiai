import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import multer from 'multer';

export const UPLOAD_DIR = path.join(import.meta.dirname, '../../uploads');
export const MAX_SIZE_MB = 5;

// Leidžiami nuotraukų tipai ir failo galūnė, su kuria išsaugom
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

// Priima vieną failą iš formos lauko "photo". Netinkamo tipo failas ignoruojamas (req.file lieka tuščias).
export const uploadPhoto = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype in TYPES),
}).single('photo');

// Įrašo nuotrauką į uploads aplanką ir grąžina jos vardą.
// Vardas sugeneruojamas atsitiktinis, kad dvi nuotraukos tuo pačiu vardu neperrašytų viena kitos.
export async function savePhoto(file) {
  const name = `${randomUUID()}.${TYPES[file.mimetype]}`;
  await writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return name;
}
