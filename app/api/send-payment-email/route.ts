import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const { 
      email, 
      name, 
      status, 
      type, 
      date, 
      time, 
      workshopName 
    } = await request.json();

    const subject = status === 'verified' 
      ? `Payment Confirmed - ${type === 'consultation' ? 'Consultation' : 'Workshop'} Booking`
      : `Payment Issue - ${type === 'consultation' ? 'Consultation' : 'Workshop'} Booking`;

    const successMessage = type === 'consultation' 
      ? `Hi ${name},

Great news! Your payment has been confirmed for your consultation booking.

📅 Date: ${date}
⏰ Time: ${time}

We'll contact you soon with further details. If you have any questions, feel free to reach out to us on WhatsApp.

Best regards,
Next Academy Team`
      : `Hi ${name},

Great news! Your payment has been confirmed for the workshop: ${workshopName}

📅 Date: ${date}
⏰ Time: ${time}

We'll send you the workshop details and WhatsApp group link soon. If you have any questions, feel free to reach out to us.

Best regards,
Next Academy Team`;

    const failureMessage = `Hi ${name},

We've reviewed your payment submission for your ${type === 'consultation' ? 'consultation' : 'workshop'} booking, but unfortunately we couldn't verify the payment.

Please contact us on WhatsApp to resolve this issue: https://wa.me/+201234567890

We're here to help and will sort this out quickly!

Best regards,
Next Academy Team`;

    const body = status === 'verified' ? successMessage : failureMessage;

    // Send email using Resend
    console.log('Attempting to send email to:', email);
    console.log('API Key exists:', !!process.env.RESEND_API_KEY);
    
    // For testing, send all emails to your verified email
    const testMode = true;
    const recipientEmail = testMode ? 'nextacademyedu@gmail.com' : email;
    
    const result = await resend.emails.send({
      from: 'Next Academy <onboarding@resend.dev>',
      to: recipientEmail,
      subject: testMode ? `[TEST for ${email}] ${subject}` : subject,
      text: testMode ? `Original recipient: ${email}\n\n${body}` : body
    });
    
    console.log('Resend result:', result);

    return NextResponse.json({ 
      success: true, 
      message: testMode ? `Test email sent to nextacademyedu@gmail.com (for ${email})` : 'Email sent successfully',
      result 
    });

  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to send email' },
      { status: 500 }
    );
  }
}