import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary if environment variables are available
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const isCloudinaryConfigured = Boolean(cloudName && apiKey && apiSecret && cloudName !== 'your_cloud_name');

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') || '';

    let dataUrl = '';
    let angle = 'side';
    let fileName = 'shoe_photo.jpg';

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      const file = formData.get('file') as File | null;
      angle = (formData.get('angle') as string) || 'side';

      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
      }

      fileName = file.name;
      const buffer = Buffer.from(await file.arrayBuffer());
      const base64 = buffer.toString('base64');
      const mime = file.type || 'image/jpeg';
      dataUrl = `data:${mime};base64,${base64}`;
    } else {
      const body = await request.json();
      dataUrl = body.dataUrl || body.url || '';
      angle = body.angle || 'side';
      fileName = body.fileName || `${angle}_photo.jpg`;
    }

    if (!dataUrl) {
      return NextResponse.json({ error: 'No image data provided' }, { status: 400 });
    }

    // If Cloudinary is configured, upload to Cloudinary CDN
    if (isCloudinaryConfigured) {
      try {
        const uploadResult = await cloudinary.uploader.upload(dataUrl, {
          folder: 'smart-shoe-advisor/evaluations',
          tags: ['shoe-advisor', angle],
          resource_type: 'image',
        });

        return NextResponse.json({
          success: true,
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id,
          sizeBytes: uploadResult.bytes,
          format: uploadResult.format,
          provider: 'cloudinary',
          angle,
          name: fileName,
        });
      } catch (cloudErr: any) {
        console.error('[Cloudinary] Upload failed, falling back to data URL:', cloudErr);
        // Fallback to data URL if Cloudinary call fails
        return NextResponse.json({
          success: true,
          url: dataUrl,
          sizeBytes: Math.round((dataUrl.length * 3) / 4),
          provider: 'fallback_data_url',
          angle,
          name: fileName,
          warning: `Cloudinary error: ${cloudErr.message}. Stored as inline data preview.`,
        });
      }
    }

    // Cloudinary not yet configured in .env.local -> return dataUrl so app continues working
    return NextResponse.json({
      success: true,
      url: dataUrl,
      sizeBytes: Math.round((dataUrl.length * 3) / 4),
      provider: 'local_preview',
      angle,
      name: fileName,
      notice: 'Cloudinary credentials not set in .env.local. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to store images in Cloudinary CDN.',
    });
  } catch (err: any) {
    console.error('Upload API error:', err);
    return NextResponse.json({ error: err.message || 'Image upload failed' }, { status: 500 });
  }
}

