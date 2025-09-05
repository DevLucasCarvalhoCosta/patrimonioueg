import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { CONFIG, JwtPayload } from "../config/env";

export const autenticar = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ erro: 'Token não fornecido' });

    try {
        const decoded = jwt.verify(token, CONFIG.JWT_SECRET) as JwtPayload | string;
        // Normaliza o payload para sempre expor id_usuario e id
        if (decoded && typeof decoded === 'object') {
            const d = decoded as JwtPayload;
            if (d.id && !d.id_usuario) d.id_usuario = d.id;
            if (d.id_usuario && !d.id) d.id = d.id_usuario;
            req.user = d;
        }
        next();
    } catch (err: any) {
        return res.status(403).json({ erro: 'Token inválido' });
    }
};

export const autorizarPerfil = (perfilPermitido: 'admin' | 'local') => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (req.user?.perfil !== perfilPermitido) {
            return res.status(403).json({ erro: 'Acesso negado' });
        }
        next();
    };
};
