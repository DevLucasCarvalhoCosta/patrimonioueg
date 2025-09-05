import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { CONFIG, JwtPayload, JwtPerfil } from "../config/env";

export const gerarToken = (payload: { id?: number; id_usuario?: number; perfil: JwtPerfil }): string => {
  // Normaliza para conter id_usuario sempre que houver id
  const norm = { ...payload } as { id?: number; id_usuario?: number; perfil: JwtPerfil };
  if (norm.id && !norm.id_usuario) norm.id_usuario = norm.id;
  if (norm.id_usuario && !norm.id) norm.id = norm.id_usuario;
  // Garante campos canônicos no token
  const tokenPayload: JwtPayload = {
    id: norm.id!,
    id_usuario: norm.id_usuario!,
    perfil: norm.perfil,
  };
  return jwt.sign(tokenPayload, CONFIG.JWT_SECRET, { expiresIn: '1h' });
};

export const verificarSenha = (senha: string, hash: string) => {
  return bcrypt.compare(senha, hash);
};

export const criptografarSenha = (senha: string) => {
  return bcrypt.hash(senha, 10);
};
