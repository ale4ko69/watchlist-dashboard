import { Router } from 'express';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import { z } from 'zod';
import { apiLogger } from '../middleware/request-logging.js';
import { recordRejectedImport, replaceWatchlist } from '../services/imports.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024, files: 1, fields: 0, parts: 1 } }).single('file');
const symbolSchema = z.string().trim().min(1).transform((value) => value.toUpperCase());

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
    let records;
    let input;
    try {
      input = new TextDecoder('utf-8', { fatal: true }).decode(request.file.buffer);
      records = parse(input, { bom: true, skip_empty_lines: true, relax_column_count: true, info: true, raw: true });
    } catch {
      return reject(request, response, [{ reason: 'Unable to read CSV.' }]);
    }
    if (!records.length || records[0].record.length !== 1 || records[0].record[0] !== 'symbol') {
      return reject(request, response, [{ reason: 'CSV header must be symbol.' }]);
    }
    if (records.length < 2 || records.length > 1001) {
      return reject(request, response, [{ reason: 'CSV must contain between 1 and 1000 instrument rows.' }]);
    }
    const known = new Set(store.instruments.map((item) => item.symbol));
    const source = Buffer.from(input, 'utf8');
    const seen = new Map();
    const symbols = [];
    const errors = [];
    let previousEnd = records[0].info.bytes;
    let countedOffset = 0;
    let line = 1;
    for (const row of records.slice(1)) {
      let start = previousEnd;
      while (source[start] === 10 || source[start] === 13) start += 1;
      previousEnd = row.info.bytes;
      const segment = source.subarray(countedOffset, start).toString('utf8');
      line += segment.match(/\r\n|\r|\n/g)?.length ?? 0;
      countedOffset = start;
      const value = row.record.length === 1 ? symbolSchema.safeParse(row.record[0]) : null;
      if (!value?.success) errors.push({ line, reason: 'Expected one non-empty symbol.' });
      else if (!known.has(value.data)) errors.push({ line, reason: 'Unknown symbol.' });
      else if (seen.has(value.data)) errors.push({ line, reason: `Duplicate symbol; first occurrence on line ${seen.get(value.data)}.` });
      else { seen.set(value.data, line); symbols.push(value.data); }
    }
    if (errors.length) return reject(request, response, errors);
    request.importSymbols = symbols;
    return next();
  }, (request, response) => {
    const result = replaceWatchlist(request.watchlistSession, request.params.memberId, request.importSymbols);
    logger.info('Import completed', { requestId: response.locals.requestId, outcome: 'accepted', rowCount: result.count });
    response.json(result);
  });
  return router;
}
