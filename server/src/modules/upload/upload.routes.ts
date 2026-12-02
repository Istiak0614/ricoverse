// server/src/modules/upload/upload.routes.ts
// POST /uploads/images (admin) — multipart form with up to 8 files in the "images" field.
// Returns the Cloudinary URLs; put them in a product's `images` array.
import { Router } from 'express';
import multer from 'multer';
import { uploadImageBuffer } from '../../integrations/cloudinary';
import { auth } from '../../middlewares/auth';
import { AppError } from '../../utils/AppError';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/sendResponse';
import { USER_ROLE } from '../user/user.constant';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_FILES = 8;
const MAX_SIZE_MB = 5;

// Files are kept in memory only long enough to stream them to Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024, files: MAX_FILES },
  fileFilter: (_req, file, done) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) done(null, true);
    else done(new AppError(400, `${file.originalname}: only JPG, PNG, WebP or AVIF images`));
  },
});

const uploadImages = catchAsync(async (req, res) => {
  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  if (files.length === 0)
    throw new AppError(400, 'Attach at least one image in the "images" field');

  const subfolder = req.query.folder === 'categories' ? 'categories' : 'products';
  const data = await Promise.all(files.map((file) => uploadImageBuffer(file.buffer, subfolder)));

  sendResponse(res, { statusCode: 201, message: `${data.length} image(s) uploaded`, data });
});

const router = Router();

router.post('/images', auth(USER_ROLE.admin), upload.array('images', MAX_FILES), uploadImages);

export const UploadRoutes = router;
