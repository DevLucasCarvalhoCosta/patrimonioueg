declare global {
    namespace Express {
        interface Request {
            user?: {
                id: number;
                perfil: 'admin' | 'local';
            };
            files?: any;
        }
    }
}

export { };
