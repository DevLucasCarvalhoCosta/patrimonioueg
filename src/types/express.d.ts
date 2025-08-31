declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                id_usuario: number;
                perfil: 'admin' | 'local';
            };
            files?: any;
        }
    }
}

export { };
