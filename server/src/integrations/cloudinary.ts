// server/src/integrations/cloudinary.ts
// Uploads image files to Cloudinary and returns their public URLs.
// Images are resized to max 1600px and served as WebP/AVIF automatically (f_auto, q_auto).
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { config } from '../config';
import { AppError } from '../utils/AppError';

if (config.cloudinary.isConfigured) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
}

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
  bytes: number;
}

export const uploadImageBuffer = (buffer: Buffer, subfolder: string): Promise<UploadedImage> => {
  if (!config.cloudinary.isConfigured) {
    return Promise.reject(
      new AppError(503, 'Image uploads are not set up. Add the CLOUDINARY_* keys to server/.env'),
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${config.cloudinary.folder}/${subfolder}`,
        resource_type: 'image',
        transformation: [{ width: 1600, height: 1600, crop: 'limit' }],
      },
      (error, result?: UploadApiResponse) => {
        if (error || !result) {
          reject(new AppError(502, `Image upload failed: ${error?.message ?? 'no response'}`));
          return;
        }
        resolve({
          // f_auto,q_auto: Cloudinary picks the best format and quality for each browser
          url: result.secure_url.replace('/upload/', '/upload/f_auto,q_auto/'),
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      },
    );
    stream.end(buffer);
  });
};

/** Remove an image (e.g. when an admin deletes it from a product) */
export const deleteImage = async (publicId: string) => {
  if (!config.cloudinary.isConfigured) return;
  await cloudinary.uploader.destroy(publicId);
};
