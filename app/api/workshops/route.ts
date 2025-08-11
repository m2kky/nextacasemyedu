import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      workshopId, 
      participantName, 
      participantEmail, 
      participantPhone 
    } = body;

    // Validation
    if (!workshopId || !participantName || !participantEmail) {
      return NextResponse.json(
        { error: 'Workshop ID, name, and email are required' },
        { status: 400 }
      );
    }

    // Save to Firestore
    const docRef = await addDoc(collection(db, 'workshop_registrations'), {
      workshopId,
      participantName,
      participantEmail,
      participantPhone: participantPhone || '',
      status: 'registered',
      registrationDate: serverTimestamp(),
    });

    return NextResponse.json(
      { 
        success: true, 
        message: 'Workshop registration successful!',
        id: docRef.id 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error registering for workshop:', error);
    return NextResponse.json(
      { error: 'Failed to register for workshop. Please try again.' },
      { status: 500 }
    );
  }
}