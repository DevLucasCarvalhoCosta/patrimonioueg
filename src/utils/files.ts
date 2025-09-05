import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { CONFIG } from '../config/env';

function getUploadRoot(): string {
  return CONFIG.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');
}

export function resolveUploadRelativeToDisk(relOrAbsolute: string): string | null {
  if (!relOrAbsolute) return null;
  const uploadRoot = getUploadRoot();
  let p = relOrAbsolute;
  // Stored paths are like '/uploads/bens/filename.jpg' -> map '/uploads' to uploadRoot
  if (p.startsWith('/uploads')) {
    p = path.join(uploadRoot, p.replace(/^\/uploads[\/\\]?/, ''));
  }
  const diskPath = path.resolve(p);
  // Safety: ensure final path is inside uploadRoot
  const inside = diskPath.startsWith(path.resolve(uploadRoot) + path.sep);
  if (!inside) return null;
  return diskPath;
}

export async function deleteFileIfExists(diskPath: string): Promise<boolean> {
  try {
    await fsp.unlink(diskPath);
    return true;
  } catch (e: any) {
    if (e && (e.code === 'ENOENT' || e.code === 'ENOTDIR')) return false;
    return false;
  }
}

export async function deleteUploadImageSafe(relOrAbsolute: string | undefined | null): Promise<boolean> {
  if (!relOrAbsolute) return false;
  const disk = resolveUploadRelativeToDisk(relOrAbsolute);
  if (!disk) return false;
  if (!fs.existsSync(disk)) return false;
  return deleteFileIfExists(disk);
}
