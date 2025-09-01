import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const secret = process.env.JWT_SECRET || 'segredo';

export const gerarToken = (payload: any) => {
  // Normaliza para conter id_usuario sempre que houver id
  const norm: any = { ...payload };
  if (norm.id && !norm.id_usuario) norm.id_usuario = norm.id;
  if (norm.id_usuario && !norm.id) norm.id = norm.id_usuario;
  // Garante campos canônicos no token
  const tokenPayload = {
    id: norm.id,
    id_usuario: norm.id_usuario,
    perfil: norm.perfil
  };
  return jwt.sign(tokenPayload, secret, { expiresIn: '1h' });
};

export const verificarSenha = (senha: string, hash: string) => {
  return bcrypt.compare(senha, hash);
};

export const criptografarSenha = (senha: string) => {
  return bcrypt.hash(senha, 10);
};
