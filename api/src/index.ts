import 'dotenv/config';
import fs from 'fs';
import cors from 'cors';
import express from 'express';
import { pool } from './db';
import { rateLimit, UPLOAD_DIR } from './util';
import adminRouter from './routes/admin';
import authRouter from './routes/auth';
import bookingsRouter from './routes/bookings';
import jobsRouter from './routes/jobs';
import meRouter from './routes/me';
import mediaRouter from './routes/media';
import metaRouter from './routes/meta';
import techRouter from './routes/tech';
import techniciansRouter from './routes/technicians';

const app = express();
app.set('trust proxy', 1); // di belakang nginx

const corsOrigin = process.env.CORS_ORIGIN || '*';
app.use(cors(corsOrigin === '*' ? {} : { origin: corsOrigin.split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '1mb' }));

// Static file upload (nginx meng-handle ini di produksi, express untuk dev/fallback).
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
app.use('/uploads', express.static(UPLOAD_DIR));

// Rate limit in-memory: umum 100 req/menit/IP, /auth 10 req/menit/IP.
app.use('/api/v1', rateLimit(100));
app.use('/api/v1/auth', rateLimit(10), authRouter);

app.use('/api/v1', metaRouter); // /health /meta /services /search
app.use('/api/v1/technicians', techniciansRouter);
app.use('/api/v1', bookingsRouter); // /bookings /emergency
app.use('/api/v1', jobsRouter); // /jobs /quotes/:id/accept
app.use('/api/v1', mediaRouter); // /media
app.use('/api/v1/me', meRouter);
app.use('/api/v1/tech', techRouter);
app.use('/api/v1/admin', adminRouter);

// 404 JSON.
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint tidak ditemukan' });
});

// Error handler global — jangan bocorkan stack ke respons.
const errorHandler: express.ErrorRequestHandler = (err, _req, res, _next) => {
  if (res.headersSent) return;
  if (err?.name === 'MulterError') {
    res.status(400).json({
      error: err.code === 'LIMIT_FILE_SIZE' ? 'Ukuran file maksimal 5MB' : 'Upload file gagal',
    });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Body JSON tidak valid' });
    return;
  }
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: 'Payload terlalu besar (maks 1MB)' });
    return;
  }
  const status = typeof err?.status === 'number' ? err.status : 500;
  if (status >= 500) console.error('[api:error]', err);
  res
    .status(status)
    .json({ error: status >= 500 ? 'Terjadi kesalahan pada server' : String(err?.message ?? 'Permintaan tidak valid') });
};
app.use(errorHandler);

const port = Number(process.env.PORT || 4001);
const server = app.listen(port, () => {
  console.log(`Samua Jasa API berjalan di http://127.0.0.1:${port} (base path /api/v1)`);
});

// Shutdown rapi (pm2 reload / Ctrl+C).
for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.on(sig, () => {
    server.close(() => {
      pool.end().finally(() => process.exit(0));
    });
  });
}
