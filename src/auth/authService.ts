import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const secret = process.env.JWT_SECRET || 'segredo';

export const gerarToken = (payload: object) => {
  return jwt.sign(payload, secret, { expiresIn: '1h' });
};

export const verificarSenha = (senha: string, hash: string) => {
  return bcrypt.compare(senha, hash);
};

export const criptografarSenha = (senha: string) => {
  return bcrypt.hash(senha, 10);
};
