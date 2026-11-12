import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary if available
if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function GET() {
  const submissions = await db.getSubmissions();
  return NextResponse.json({ submissions });
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, status, adminNote = '' } = body;

    if (!id || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Valid submission id and status (approved/rejected) required' }, { status: 400 });
    }

    const admin = await db.getUserById('u-admin');
    const updated = await db.updateSubmissionStatus(id, status, adminNote, admin!);

    if (!updated) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    // If rejected, remove image from Cloudinary to save storage
    if (status === 'rejected' && updated.cloudinaryPublicId) {
      try {
        await cloudinary.uploader.destroy(updated.cloudinaryPublicId);
        console.log(`[Cloudinary] Deleted rejected image ${updated.cloudinaryPublicId}`);
      } catch (cloudErr) {
        console.warn('[Cloudinary] Could not destroy rejected image:', cloudErr);
      }
    }

    return NextResponse.json({
      submission: updated,
      success: true,
      message: status === 'approved'
        ? 'Submission approved and added to AI catalog knowledge base.'
        : 'Submission rejected and purged from database and cloud storage.'
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update submission' }, { status: 500 });
  }
}
