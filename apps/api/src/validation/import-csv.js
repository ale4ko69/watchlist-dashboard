import { CsvError, parse } from 'csv-parse/sync';
import { z } from 'zod';

const symbolSchema = z.string().trim().min(1).transform((value) => value.toUpperCase());
const demoHeader = ['symbol', 'name', 'market', 'simulated_price_usd', 'simulated_target_usd'];
const priceSchema = z.string().trim().regex(/^\d{1,8}(\.\d{1,2})?$/);
const demoMetadataSchema = z.tuple([
  z.string().trim().min(1).max(120),
  z.string().trim().pipe(z.enum(['DEMO-A', 'DEMO-B'])),
  priceSchema,
  priceSchema,
]);

export function validateImportCsv(buffer, instruments) {
  let records;
  let input;
  try {
    input = new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    records = parse(input, { bom: true, skip_empty_lines: true, relax_column_count: true, info: true, to: 1002 });
  } catch (error) {
    const reason = 'Unable to read CSV.';
    if (error instanceof CsvError && Number.isSafeInteger(error.lines) && error.lines > 0) {
      return { errors: [{ line: error.lines, reason }] };
    }
    return { errors: [{ reason }] };
  }
  const header = records[0]?.record;
  const rich = header?.length === demoHeader.length && header.every((field, index) => field === demoHeader[index]);
  if (!header || (!rich && !(header.length === 1 && header[0] === 'symbol'))) {
    return { errors: [{ reason: 'CSV header must be symbol or match the demo CSV format.' }] };
  }
  if (records.length < 2 || records.length > 1001) {
    return { errors: [{ reason: 'CSV must contain between 1 and 1000 instrument rows.' }] };
  }
  const known = new Set(instruments.map((item) => item.symbol));
  const source = Buffer.from(input, 'utf8');
  const seen = new Map();
  const symbols = [];
  const errors = [];
  let previousEnd = records[0].info.bytes;
  let countedOffset = 0;
  let line = 1;
  for (const row of records.slice(1)) {
    // The parser reports byte offsets at the end of each record. Skip empty
    // lines after the previous record to find the start of the current one.
    let start = previousEnd;
    while (source[start] === 10 || source[start] === 13) start += 1;
    previousEnd = row.info.bytes;
    const segment = source.subarray(countedOffset, start).toString('utf8');
    line += segment.match(/\r\n|\r|\n/g)?.length ?? 0;
    countedOffset = start;
    const value = row.record.length === header.length ? symbolSchema.safeParse(row.record[0]) : null;
    if (!value?.success) errors.push({ line, reason: 'Expected one non-empty symbol.' });
    else if (!known.has(value.data)) errors.push({ line, reason: 'Unknown symbol.' });
    else if (seen.has(value.data)) errors.push({ line, reason: `Duplicate symbol; first occurrence on line ${seen.get(value.data)}.` });
    else if (rich && !demoMetadataSchema.safeParse(row.record.slice(1)).success) {
      errors.push({ line, reason: 'Invalid name, market, or price.' });
    } else {
      seen.set(value.data, line);
      symbols.push(value.data);
    }
  }
  return errors.length ? { errors } : { symbols };
}
