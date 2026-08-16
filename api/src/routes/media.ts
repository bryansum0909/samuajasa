import { Router } from 'express';
import multer from 'multer';
import { optionalAuth } from '../auth';
import { exec } from '../db';
import { genId } from '../ids';
import { httpError, UPLOAD_DIR } from '../util';

const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const id = genId('med');
    (req as any).mediaId = id;
    cb(null, `${id}.${EXT[file.mimetype] ?? 'bin'}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (EXT[file.mimetype]) cb(null, true);
    else cb(httpError(400, 'Format file harus JPG, PNG, atau WebP'));
  },
});

const router = Router();

// POST /media — multipart field "file" (jpg/png/webp <= 5MB).
router.post('/media', optionalAuth, upload.single('file'), async (req, res) => {
  if (!req.file) throw httpError(400, 'File wajib diunggah (field "file")');
  const id = (req as any).mediaId as string;
  const url = `/uploads/${req.file.filename}`;
  await exec(
    `INSERT INTO media (id, owner_id, kind, url, label, meta) VALUES ($1, $2, 'photo', $3, $4, $5::jsonb)`,
    [
      id,
      req.auth?.uid ?? null,
      url,
      req.body?.label != null ? String(req.body.label) : null,
      JSON.stringify({ size: req.file.size, mime: req.file.mimetype }),
    ]
  );
  res.status(201).json({ id, url });
});

export default router;
