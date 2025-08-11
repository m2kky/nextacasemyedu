import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    const { 
      email, 
      name, 
      status, 
      type, 
      date, 
      time, 
      workshopName,
      paymentMethod,
      amount,
      action // 'payment' or 'confirm'
    } = await request.json();

    let subject, body;

    if (action === 'payment') {
      // Payment verification/rejection
      if (status === 'verified') {
        subject = `Payment Receipt - ${type === 'consultation' ? 'Consultation' : 'Workshop'} Booking`;
        
        body = type === 'consultation' 
          ? `Hi ${name},

✅ PAYMENT CONFIRMED - Receipt #${Date.now()}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 CONSULTATION DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 Client: ${name}
📅 Date: ${date}
⏰ Time: ${time}
💰 Amount: ${amount || '500 EGP'}
💳 Payment Method: ${paymentMethod || 'Bank Transfer'}
✅ Status: PAID

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📞 NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

We'll contact you 24 hours before your consultation with:
• Meeting link (Zoom/Google Meet)
• Preparation materials
• Consultant contact details

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 CONTACT US
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WhatsApp: https://wa.me/201234567890
Email: nextacademyedu@gmail.com

Thank you for choosing Next Academy!

Best regards,
Next Academy Team`
          : `Hi ${name},

✅ PAYMENT CONFIRMED - Receipt #${Date.now()}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 WORKSHOP DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 Participant: ${name}
🎓 Workshop: ${workshopName}
📅 Date: ${date}
⏰ Time: ${time}
💰 Amount: ${amount || '300 EGP'}
💳 Payment Method: ${paymentMethod || 'Bank Transfer'}
✅ Status: PAID

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📞 NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

You'll receive:
• Workshop materials via email
• WhatsApp group invitation
• Location/meeting details

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 CONTACT US
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WhatsApp: https://wa.me/201234567890
Email: nextacademyedu@gmail.com

Thank you for choosing Next Academy!

Best regards,
Next Academy Team`;
      } else {
        subject = `Payment Issue - ${type === 'consultation' ? 'Consultation' : 'Workshop'} Booking`;
        
        body = `Hi ${name},

❌ PAYMENT VERIFICATION FAILED

We've reviewed your payment submission for your ${type === 'consultation' ? 'consultation' : 'workshop'} booking, but unfortunately we couldn't verify the payment.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔧 HOW TO RESOLVE THIS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1️⃣ Contact us on WhatsApp with your payment details:
   https://wa.me/201234567890?text=Hi%20Next%20Academy,%20I%20need%20help%20with%20my%20payment%20verification%20for%20${name}%20-%20${type}%20booking

2️⃣ Or reply to this email with:
   • Screenshot of payment confirmation
   • Transaction reference number
   • Date and time of payment

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

We're here to help and will resolve this quickly!

Best regards,
Next Academy Team`;
      }
    } else {
      // Confirmation email
      subject = `Booking Confirmed - ${type === 'consultation' ? 'Consultation' : 'Workshop'} Details`;
      
      body = type === 'consultation'
        ? `Hi ${name},

🎉 YOUR CONSULTATION IS CONFIRMED!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 CONSULTATION DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 Client: ${name}
📅 Date: ${date}
⏰ Time: ${time}
📍 Location: Online (Zoom)
⏱️ Duration: 60 minutes

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 WHAT TO EXPECT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• Personalized consultation session
• Expert advice and recommendations
• Action plan and next steps
• Follow-up resources

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 CONTACT US
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WhatsApp: https://wa.me/201234567890
Email: nextacademyedu@gmail.com

Looking forward to our session!

Best regards,
Next Academy Team`
        : `Hi ${name},

🎉 YOUR WORKSHOP REGISTRATION IS CONFIRMED!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📋 WORKSHOP DETAILS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 Participant: ${name}
🎓 Workshop: ${workshopName}
📅 Date: ${date}
⏰ Time: ${time}
📍 Location: Next Academy Center
⏱️ Duration: 3 hours

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 WHAT TO BRING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

• Laptop/Notebook
• Pen and paper
• Positive attitude!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 JOIN OUR WHATSAPP GROUP
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Click here to join: https://chat.whatsapp.com/workshop-group

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 CONTACT US
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WhatsApp: https://wa.me/201234567890
Email: nextacademyedu@gmail.com

See you at the workshop!

Best regards,
Next Academy Team`;
    }

    // Create Gmail transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS
      }
    });

    console.log('Sending email to:', email);
    console.log('Gmail user:', process.env.GMAIL_USER);

    // Send email
    const result = await transporter.sendMail({
      from: `Next Academy <${process.env.GMAIL_USER}>`,
      to: email,
      subject,
      text: body
    });

    console.log('Email sent:', result);

    return NextResponse.json({ 
      success: true, 
      message: 'Email sent successfully via Gmail',
      result
    });

  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { success: false, message: `Failed to send email: ${error}` },
      { status: 500 }
    );
  }
}