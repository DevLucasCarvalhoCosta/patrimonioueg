import express from 'express';
import { BemController } from '../controllers/BemController';
import { CategoriaController } from '../controllers/CategoriaController';
import { LocalController } from '../controllers/LocalController';
import { TransferenciaBemController } from '../controllers/TransferenciaBemController';

const router = express.Router();
const bemController = new BemController();
const categoriaController = new CategoriaController();
const localController = new LocalController();
const transferenciaController = new TransferenciaBemController();

// Middleware para logar todas as requisições nas rotas públicas
router.use((req, res, next) => {
    console.log(`🔵 PUBLIC ROUTES: ${req.method} ${req.path} - URL: ${req.url} - OriginalUrl: ${req.originalUrl}`);
    next();
});

// Proxy público para dados abertos (datastore_search)
// Repassa todos os query params, força JSON, timeout de 60s e logs de debug
const datastoreProxyHandler = async (req: express.Request, res: express.Response) => {
    const requestId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const start = Date.now();

    const BASE_URL = process.env.DADOSABERTOS_BASE_URL || 'https://dadosabertos.go.gov.br/api/3/action/datastore_search';
    const USER_AGENT = process.env.OUTBOUND_USER_AGENT || 'PatrimonioUEG-Proxy/1.0 (+https://ueg.br)';

    // Monta URL com todos os query params recebidos
    const url = new URL(BASE_URL);
    const q: Record<string, unknown> = req.query as Record<string, unknown>;
    for (const [key, value] of Object.entries(q)) {
        if (Array.isArray(value)) {
            value.forEach((v) => url.searchParams.append(key, String(v)));
        } else if (value !== undefined && value !== null) {
            url.searchParams.set(key, String(value));
        }
    }

    const headers: Record<string, string> = {
        'Accept': 'application/json',
        'User-Agent': USER_AGENT,
    };

    // Timeout via AbortController (60s)
    const controller = new AbortController();
    const timeoutMs = 60_000;
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    console.log(`[proxy][${requestId}] → ${url.toString()} | query=${JSON.stringify(req.query)} headers=${JSON.stringify(headers)} `);

    try {
        const upstream = await fetch(url.toString(), {
            method: 'GET',
            headers,
            signal: controller.signal,
        } as RequestInit);
        clearTimeout(timeout);

        const duration = Date.now() - start;
        const contentType = upstream.headers.get('content-type') || '';

        // Garante retorno sempre em JSON
        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        // Tenta parsear JSON; se falhar, encapsula como erro JSON
        let payload: unknown;
        let bodyText: string | undefined;
        try {
            payload = await upstream.clone().json();
        } catch {
            try {
                bodyText = await upstream.text();
            } catch {
                bodyText = undefined;
            }
            const truncated = bodyText ? bodyText.slice(0, 2000) : undefined;
            console.warn(`[proxy][${requestId}] Upstream non-JSON response | status=${upstream.status} content-type=${contentType} duration=${duration}ms`);
            return res.status(upstream.status).json({
                ok: false,
                error: 'Upstream returned non-JSON response',
                status: upstream.status,
                contentType,
                bodyPreview: truncated,
                durationMs: duration,
            });
        }

        console.log(`[proxy][${requestId}] ← status=${upstream.status} content-type=${contentType} duration=${duration}ms`);
        return res.status(upstream.status).json(payload);
    } catch (err: any) {
        clearTimeout(timeout);
        const duration = Date.now() - start;
        const isAbort = err?.name === 'AbortError';
        console.error(`[proxy][${requestId}] ERROR ${isAbort ? '(timeout)' : ''}:`, err?.message || err);
        return res.status(504).json({
            ok: false,
            error: isAbort ? 'Timeout after 60s contacting upstream' : 'Failed to contact upstream',
            details: isAbort ? undefined : (err?.message || String(err)),
            durationMs: duration,
        });
    }
};

// Registrar rotas para o mesmo handler (apelidos)
router.get('/proxy/datastore_search', datastoreProxyHandler);
router.get('/ckan/datastore_search', datastoreProxyHandler);

// Rotas públicas de bens
router.get('/bens', (req, res) => {
    console.log('🟢 PUBLIC: Executando rota /bens');
    bemController.listarBens(req, res);
});
// IMPORTANTE: Rotas específicas DEVEM vir ANTES da rota genérica /:cod_bem
router.get('/bens/tangiveis', (req, res) => {
    console.log('🟢 PUBLIC: Executando rota /bens/tangiveis');
    bemController.listarBensTangiveis(req, res);
});
router.get('/bens/intangiveis', (req, res) => {
    console.log('🟢 PUBLIC: Executando rota /bens/intangiveis');
    bemController.listarBensIntangiveis(req, res);
});
// Rota específica para histórico DEVE vir antes da rota genérica /:cod_bem
router.get('/bens/:cod_bem/historico-transferencias', (req, res) => {
    // Filtra apenas transferências executadas para exibição pública
    req.query.status = 'executada';
    transferenciaController.listarPorBem(req, res);
});
// TEMPORARIAMENTE COMENTADO para debug
// router.get('/bens/:cod_bem', (req, res) => {
//     console.log('🔴 PUBLIC: Executando rota /bens/:cod_bem com cod_bem =', req.params.cod_bem);
//     bemController.obterBem(req, res);
// });

// Rotas públicas de categorias
router.get('/categorias', (req, res) => categoriaController.listarCategorias(req, res));
router.get('/categorias/:cod_categoria', (req, res) => categoriaController.obterCategoria(req, res));

// Rotas públicas de locais
router.get('/locais', (req, res) => localController.listarLocais(req, res));
router.get('/locais/:cod_local', (req, res) => localController.obterLocal(req, res));

// Rotas públicas de histórico de transferências (apenas executadas)
// REMOVIDO: esta rota foi movida para cima para evitar conflito de rotas

export default router;
