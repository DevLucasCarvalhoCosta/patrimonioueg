import fs from 'fs';
import path from 'path';
import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';

const UPLOAD_ROOT = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
const BENS_DIR = path.join(UPLOAD_ROOT, 'bens');
const IMPORTACAO_DIR = path.join(UPLOAD_ROOT, 'importacao');

// Garante que as pastas existam
for (const dir of [UPLOAD_ROOT, BENS_DIR, IMPORTACAO_DIR]) {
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

export const bensPublicPath = '/uploads/bens';
export const bensDiskPath = BENS_DIR;

// Configuração de upload para PDFs de importação
const importacaoStorage = multer.diskStorage({
  destination: (_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, IMPORTACAO_DIR);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const timestamp = Date.now();
    const userId = (req.user as any)?.id_usuario || 'unknown';
    const ext = path.extname(file.originalname) || '.pdf';
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `importacao-${userId}-${timestamp}-${safeName}`);
  }
});

export const uploadImportacao = multer({
  storage: importacaoStorage,
  limits: {
    files: 1,
    // Increase to 50MB to support larger importação PDFs
    fileSize: 50 * 1024 * 1024
  },
  fileFilter: (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Formato de arquivo inválido. Use apenas PDF.'));
    }
  }
});

export const importacaoPublicPath = '/uploads/importacao';
export const importacaoDiskPath = IMPORTACAO_DIR;
