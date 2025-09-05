import type { Perfil } from './common';

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  perfil: Perfil;
  senha_temporaria: boolean;
  primeiro_login?: boolean;
  usuario: {
    id: number;
    nome: string;
    email: string;
    perfil: Perfil;
  };
}

export interface RegisterRequest {
  nome: string;
  cargo: string;
  email: string;
  senha: string;
  telefone: string;
  cod_setor: number;
  perfil?: Perfil; 
}

export interface RegisterResponse {
  mensagem: string;
  usuario: {
    id: number;
    nome: string;
    email: string;
    perfil: Perfil;
  };
}

export interface AlterarSenhaTemporariaRequest {
  senha_atual: string;
  nova_senha: string;
  confirmar_senha: string;
}
