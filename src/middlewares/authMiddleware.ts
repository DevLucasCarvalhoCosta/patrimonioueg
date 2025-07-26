import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const autenticar = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ erro: 'Token não fornecido' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'segredo') as any;
        req.user = decoded;
        next();
    } catch {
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
