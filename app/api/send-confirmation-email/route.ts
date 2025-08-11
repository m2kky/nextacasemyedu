import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    const { 
      email, 
      name, 
      type, 
      date, 
      time, 
      workshopName
    } = await request.json();

    // Create Gmail transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS
      }
    });

    // Send confirmation email
    await transporter.sendMail({
      from: `Next Academy <${process.env.GMAIL_USER}>`,
      to: email,
      subject: `Booking Confirmed - ${type === 'consultation' ? 'Consultation' : 'Workshop'} Details`,
      text: type === 'consultation'
        ? `Hi ${name},

🎉 YOUR CONSULTATION IS CONFIRMED!

═══════════════════════════════════════
📋 CONSULTATION DETAILS
═══════════════════════════════════════

👤 Client: ${name}
📅 Date: ${date}
⏰ Time: ${time}
📍 Location: Online (Zoom)
⏱️ Duration: 60 minutes

═══════════════════════════════════════
📝 WHAT TO EXPECT
═══════════════════════════════════════

• Personalized consultation session
• Expert advice and recommendations
• Action plan and next steps
• Follow-up resources

═══════════════════════════════════════
📱 CONTACT US
═══════════════════════════════════════

WhatsApp: https://wa.me/201234567890
Email: nextacademyedu@gmail.com

Looking forward to our session!

Best regards,
Next Academy Team`
        : `Hi ${name},

🎉 YOUR WORKSHOP REGISTRATION IS CONFIRMED!

═══════════════════════════════════════
📋 WORKSHOP DETAILS
═══════════════════════════════════════

👤 Participant: ${name}
🎓 Workshop: ${workshopName}
📅 Date: ${date}
⏰ Time: ${time}
📍 Location: Next Academy Center
⏱️ Duration: 3 hours

═══════════════════════════════════════
📝 WHAT TO BRING
═══════════════════════════════════════

• Laptop/Notebook
• Pen and paper
• Positive attitude!

═══════════════════════════════════════
📱 JOIN OUR WHATSAPP GROUP
═══════════════════════════════════════

Click here to join: https://chat.whatsapp.com/workshop-group

═══════════════════════════════════════
📱 CONTACT US
═══════════════════════════════════════

WhatsApp: https://wa.me/201234567890
Email: nextacademyedu@gmail.com

See you at the workshop!

Best regards,
Next Academy Team`
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Confirmation email sent successfully'
    });

  } catch (error) {
    console.error('Error sending confirmation email:', error);
    return NextResponse.json(
      { success: false, message: `Failed to send confirmation email: ${error}` },
      { status: 500 }
    );
  }
}