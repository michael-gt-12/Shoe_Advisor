import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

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

    return NextResponse.json({
      submission: updated,
      success: true,
      message: `Submission ${status} successfully and logged to audit trail.`
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update submission' }, { status: 500 });
  }
}
