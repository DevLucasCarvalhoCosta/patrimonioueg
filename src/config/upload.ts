import fs from 'fs';
import path from 'path';
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import { CONFIG } from './env';

const UPLOAD_ROOT = CONFIG.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
const BENS_DIR = path.join(UPLOAD_ROOT, 'bens');

// Garante que as pastas existam
for (const dir of [UPLOAD_ROOT, BENS_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, BENS_DIR);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const codBem = req.params?.cod_bem;
    const numeroPatrimonio = (req.body?.numero_patrimonio || '').toString();
    const base = codBem ? `bem-${codBem}` : numeroPatrimonio ? `patr-${numeroPatrimonio}` : 'bem';
    const safeBase = base.replace(/[^a-zA-Z0-9-_]/g, '_');
    const timestamp = Date.now();
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `${safeBase}-${timestamp}${ext}`);
  }
});

export const uploadBens = multer({
  storage,
  limits: {
    files: 3,
    fileSize: 5 * 1024 * 1024 // 5MB por imagem
  },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Formato de arquivo inválido. Use JPEG, PNG ou WEBP.'));
  }
});

// Paths kept internal; static serving is configured in index.ts
