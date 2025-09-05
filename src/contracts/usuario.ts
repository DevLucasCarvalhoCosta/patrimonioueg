import type { Perfil, ISODate } from './common';

export interface UsuarioDTO {
  id_usuario: number;
  nome: string;
  email: string;
  cargo: string;
  telefone?: string | null;
  perfil: Perfil;
  cod_setor: number;
  ativo: boolean;
  senha_temporaria: boolean;
  primeiro_login?: ISODate | Date | null;
  data_criacao: ISODate | Date;
}

export interface UsuarioUpdateRequest {
  nome: string;
  cargo: string;
  email: string;
  telefone?: string;
  cod_setor: number;
  perfil?: Perfil;
  senha?: string;
}

export interface UsuarioListResponse {
  usuarios: UsuarioDTO[];
}
