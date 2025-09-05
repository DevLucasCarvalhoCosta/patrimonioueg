import type { JwtPayload } from '../config/env';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
      files?: any;
    }
  }
}

export {};
