import 'dotenv/config';

// Centralized, typed environment configuration with sensible defaults in dev only
const NODE_ENV = process.env.NODE_ENV || 'development';
const isDev = NODE_ENV === 'development';

function required(name: string): string {
  const v = process.env[name];
  if (!v || v.trim() === '') {
    throw new Error(`Missing required env var: ${name}`);
  }
  return v;
}

export const CONFIG = {
  NODE_ENV,
  isDev,
  PORT: parseInt(process.env.PORT || '3000', 10),

  // Database
  DB_HOST: process.env.DB_HOST || 'localhost',
  DB_PORT: parseInt(process.env.DB_PORT || '5432', 10),
  DB_USERNAME: process.env.DB_USERNAME || 'postgres',
  DB_PASSWORD: process.env.DB_PASSWORD || 'password',
  DB_DATABASE: process.env.DB_DATABASE || 'patrimonioueg',
  DB_DROP_SCHEMA: process.env.DB_DROP_SCHEMA === 'true',

  // Auth
  JWT_SECRET: isDev ? (process.env.JWT_SECRET || 'dev-only-insecure-secret') : required('JWT_SECRET'),

  // Uploads
  UPLOAD_DIR: process.env.UPLOAD_DIR,
};

export type JwtPerfil = 'admin' | 'local';
export type JwtPayload = {
  id: number;
  id_usuario: number;
  perfil: JwtPerfil;
  iat?: number;
  exp?: number;
};
