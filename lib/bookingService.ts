import { db } from './firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export interface ConsultationBooking {
  consultantId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  date: string;
  time: string;
  questions?: string;
}

export interface WorkshopRegistration {
  workshopId: string;
  participantName: string;
  participantEmail: string;
  participantPhone?: string;
}

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export const bookConsultation = async (booking: ConsultationBooking) => {
  try {
    // Validation
    if (!booking.consultantId || !booking.clientName || !booking.clientEmail || !booking.date || !booking.time) {
      throw new Error('All required fields must be filled');
    }

    // Save to Firestore
    const docRef = await addDoc(collection(db, 'consultations'), {
      consultantId: booking.consultantId,
      clientName: booking.clientName,
      clientEmail: booking.clientEmail,
      clientPhone: booking.clientPhone || '',
      date: booking.date,
      time: booking.time,
      questions: booking.questions || '',
      status: 'pending',
      createdAt: serverTimestamp(),
    });

    return {
      success: true,
      message: 'Consultation booked successfully!',
      id: docRef.id
    };

  } catch (error) {
    console.error('Error booking consultation:', error);
    throw new Error('Failed to book consultation. Please try again.');
  }
};

export const registerForWorkshop = async (registration: WorkshopRegistration) => {
  try {
    // Validation
    if (!registration.workshopId || !registration.participantName || !registration.participantEmail) {
      throw new Error('Workshop ID, name, and email are required');
    }

    // Save to Firestore
    const docRef = await addDoc(collection(db, 'workshop_registrations'), {
      workshopId: registration.workshopId,
      participantName: registration.participantName,
      participantEmail: registration.participantEmail,
      participantPhone: registration.participantPhone || '',
      status: 'registered',
      registrationDate: serverTimestamp(),
    });

    return {
      success: true,
      message: 'Workshop registration successful!',
      id: docRef.id
    };

  } catch (error) {
    console.error('Error registering for workshop:', error);
    throw new Error('Failed to register for workshop. Please try again.');
  }
};

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export const sendContactMessage = async (contactData: ContactMessage) => {
  try {
    // Validation
    if (!contactData.name || !contactData.email || !contactData.message) {
      throw new Error('Name, email, and message are required');
    }

    // Save to Firestore
    const docRef = await addDoc(collection(db, 'contact_messages'), {
      name: contactData.name,
      email: contactData.email,
      phone: contactData.phone || '',
      message: contactData.message,
      status: 'new',
      createdAt: serverTimestamp(),
    });

    return {
      success: true,
      message: 'Message sent successfully!',
      id: docRef.id
    };

  } catch (error) {
    console.error('Error sending contact message:', error);
    throw new Error('Failed to send message. Please try again.');
  }
};