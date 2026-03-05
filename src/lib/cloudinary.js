import { v2 as cloudinary } from 'cloudinary';
import streamifier from 'streamifier';
import { v4 as uuid } from 'uuid';
import { parseCloudinaryUrl } from '../utils/parseCloudinaryUrl.js';

export const uploadBufferToCloudinary = async (buffer, folder = '') => {
  return new Promise((resolve, reject) => {
    const publicId = uuid();

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'auto',
        transformation: [
          { quality: 'auto', fetch_format: 'auto' }
        ]
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type
        });
      }
    );

    streamifier.createReadStream(buffer).pipe(stream);
  });
};

export const deleteFromCloudinary = async (value) => {
  try {
    const publicId = parseCloudinaryUrl(value);
    if (!publicId) throw new Error('Invalid Cloudinary URL or public_id');

    await cloudinary.uploader.destroy(publicId, { resource_type: 'auto' });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
