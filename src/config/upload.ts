import fs from 'fs';
import path from 'path';
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import { CONFIG } from './env';

const UPLOAD_ROOT = CONFIG.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
const BENS_DIR = path.join(UPLOAD_ROOT, 'bens');
const CATEGORIAS_DIR = path.join(UPLOAD_ROOT, 'categorias');

// Garante que as pastas existam
for (const dir of [UPLOAD_ROOT, BENS_DIR, CATEGORIAS_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    if (/\/categorias\//.test(req.path)) cb(null, CATEGORIAS_DIR);
    else cb(null, BENS_DIR);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const codBem = (req.params as any)?.cod_bem;
    const codCategoria = (req.params as any)?.cod_categoria;
    const numeroPatrimonio = (req.body as any)?.numero_patrimonio?.toString?.() || '';
    let base: string;
    if (codCategoria) base = `cat-${codCategoria}`;
    else if (codBem) base = `bem-${codBem}`;
    else base = numeroPatrimonio ? `patr-${numeroPatrimonio}` : 'upload';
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
    fileSize: 5 * 1024 * 1024 
  },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Formato de arquivo inválido. Use JPEG, PNG ou WEBP.'));
  }
});

export const uploadCategorias = multer({
  storage,
  limits: {
    files: 10,
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Formato de arquivo inválido. Use JPEG, PNG ou WEBP.'));
  }
});

// Paths kept internal; static serving is configured in index.ts
