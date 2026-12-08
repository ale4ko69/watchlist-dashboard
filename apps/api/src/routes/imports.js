import { Router } from 'express';
import multer from 'multer';
import { apiLogger } from '../middleware/request-logging.js';
import { recordRejectedImport, replaceWatchlist } from '../services/imports.js';
import { validateImportCsv } from '../validation/import-csv.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024, files: 1, fields: 0, parts: 1 } }).single('file');

export function createImportsRouter(store, logger = apiLogger) {
  const router = Router();
  const reject = (request, response, errors) => {
    const result = recordRejectedImport(request.watchlistSession, request.params.memberId, errors);
    logger.info('Import completed', { requestId: response.locals.requestId, outcome: 'rejected', errorCount: errors.length });
    return response.status(400).json(result);
  };

  router.post('/api/members/:memberId/imports', (request, response, next) => {
    if (!store.members.some((member) => member.id === request.params.memberId)) {
      return response.status(404).json({ error: { code: 'NOT_FOUND' } });
    }
    return next();
  }, (request, response, next) => {
    upload(request, response, (error) => {
      if (error) return reject(request, response, [{ reason: 'Invalid or oversized upload.' }]);
      if (!request.file) return reject(request, response, [{ reason: 'Choose a CSV file.' }]);
      return next();
    });
  }, (request, response, next) => {
    const result = validateImportCsv(request.file.buffer, store.instruments);
    if (result.errors) return reject(request, response, result.errors);
    request.importSymbols = result.symbols;
    return next();
  }, (request, response) => {
    const result = replaceWatchlist(request.watchlistSession, request.params.memberId, request.importSymbols);
    logger.info('Import completed', { requestId: response.locals.requestId, outcome: 'accepted', rowCount: result.count });
    response.json(result);
  });
  return router;
}
