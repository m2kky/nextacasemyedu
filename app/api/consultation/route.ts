import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      consultantId, 
      clientName, 
      clientEmail, 
      clientPhone, 
      date, 
      time, 
      questions 
    } = body;

    // Validation
    if (!consultantId || !clientName || !clientEmail || !date || !time) {
      return NextResponse.json(
        { error: 'All required fields must be filled' },
        { status: 400 }
      );
    }

    // Save to Firestore
    const docRef = await addDoc(collection(db, 'consultations'), {
      consultantId,
      clientName,
      clientEmail,
      clientPhone: clientPhone || '',
      date,
      time,
      questions: questions || '',
      status: 'pending',
      createdAt: serverTimestamp(),
    });

    return NextResponse.json(
      { 
        success: true, 
        message: 'Consultation booked successfully!',
        id: docRef.id 
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error booking consultation:', error);
    return NextResponse.json(
      { error: 'Failed to book consultation. Please try again.' },
      { status: 500 }
    );
  }
}