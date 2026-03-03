const nodemailer = require('nodemailer');

// Email configuration
const createTransporter = () => {
  // For development, you can use Gmail or any SMTP service
  // For production, configure with your actual SMTP settings
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER || process.env.EMAIL_USER,
      pass: process.env.SMTP_PASS || process.env.EMAIL_PASSWORD
    }
  });

  return transporter;
};

// Send booking status notification email
// This email is sent FROM the admin TO the HOD who requested the booking
async function sendBookingStatusEmail(booking, status, adminName = 'Admin') {
  try {
    // Skip email if no email service is configured
    if (!process.env.SMTP_USER && !process.env.EMAIL_USER) {
      console.log('📧 Email service not configured. Skipping email notification.');
      return { success: true, skipped: true };
    }

    const userEmail = booking.user?.email;
    const userName = booking.user?.name || 'HOD';
    const hallName = booking.hall?.name || 'Hall';
    const hallNo = booking.hall?.hallNo || '';
    const departmentName = booking.department?.name || 'Department';
    
    const bookingDate = new Date(booking.bookingDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (!userEmail) {
      console.log('⚠️ No email found for user, skipping email notification');
      return { success: false, message: 'User email not found' };
    }

    console.log(`📧 Preparing to send email notification:`);
    console.log(`   From: ${adminName} (${process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@seminarhall.com'})`);
    console.log(`   To: ${userName} (${userEmail})`);
    console.log(`   Status: ${status}`);
    console.log(`   Hall: ${hallName}${hallNo ? ` (${hallNo})` : ''}`);

    const transporter = createTransporter();

    let subject = '';
    let htmlContent = '';

    if (status === 'approved') {
      subject = `✅ Booking Approved - ${hallName}${hallNo ? ` (${hallNo})` : ''}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #27ae60; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .info-box { background: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #27ae60; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>✅ Booking Approved</h2>
            </div>
            <div class="content">
              <p>Dear ${userName},</p>
              <p>Your booking request has been <strong>approved</strong> by ${adminName}.</p>
              
              <div class="info-box">
                <h3>Booking Details:</h3>
                <p><strong>Hall:</strong> ${hallName}${hallNo ? ` (${hallNo})` : ''}</p>
                <p><strong>Department:</strong> ${departmentName}</p>
                <p><strong>Date:</strong> ${bookingDate}</p>
                <p><strong>Time:</strong> ${booking.startTime} - ${booking.endTime}</p>
                ${booking.purpose ? `<p><strong>Purpose:</strong> ${booking.purpose}</p>` : ''}
                ${booking.remarks ? `<p><strong>Admin Remarks:</strong> ${booking.remarks}</p>` : ''}
              </div>
              
              <p>Please make sure to arrive on time for your booking.</p>
              <p>Thank you for using our Seminar Hall Booking System.</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else if (status === 'rejected') {
      subject = `❌ Booking Rejected - ${hallName}${hallNo ? ` (${hallNo})` : ''}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #e74c3c; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .info-box { background: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #e74c3c; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>❌ Booking Rejected</h2>
            </div>
            <div class="content">
              <p>Dear ${userName},</p>
              <p>We regret to inform you that your booking request has been <strong>rejected</strong> by ${adminName}.</p>
              
              <div class="info-box">
                <h3>Booking Details:</h3>
                <p><strong>Hall:</strong> ${hallName}${hallNo ? ` (${hallNo})` : ''}</p>
                <p><strong>Department:</strong> ${departmentName}</p>
                <p><strong>Date:</strong> ${bookingDate}</p>
                <p><strong>Time:</strong> ${booking.startTime} - ${booking.endTime}</p>
                ${booking.purpose ? `<p><strong>Purpose:</strong> ${booking.purpose}</p>` : ''}
                ${booking.remarks ? `<p><strong>Admin Remarks:</strong> ${booking.remarks}</p>` : ''}
              </div>
              
              <p>If you have any questions, please contact the administration.</p>
              <p>Thank you for using our Seminar Hall Booking System.</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else if (status === 'pending') {
      subject = `🔄 Booking Status Changed - ${hallName}${hallNo ? ` (${hallNo})` : ''}`;
      htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #f39c12; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .info-box { background: white; padding: 15px; margin: 10px 0; border-radius: 5px; border-left: 4px solid #f39c12; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>🔄 Booking Status Changed</h2>
            </div>
            <div class="content">
              <p>Dear ${userName},</p>
              <p>Your booking status has been changed to <strong>Pending</strong> by ${adminName}.</p>
              
              <div class="info-box">
                <h3>Booking Details:</h3>
                <p><strong>Hall:</strong> ${hallName}${hallNo ? ` (${hallNo})` : ''}</p>
                <p><strong>Department:</strong> ${departmentName}</p>
                <p><strong>Date:</strong> ${bookingDate}</p>
                <p><strong>Time:</strong> ${booking.startTime} - ${booking.endTime}</p>
                ${booking.purpose ? `<p><strong>Purpose:</strong> ${booking.purpose}</p>` : ''}
                ${booking.remarks ? `<p><strong>Admin Remarks:</strong> ${booking.remarks}</p>` : ''}
              </div>
              
              <p>Your booking is now pending review. You will be notified once a decision is made.</p>
              <p>Thank you for using our Seminar Hall Booking System.</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply.</p>
            </div>
          </div>
        </body>
        </html>
      `;
    } else {
      // For cancelled or other statuses
      return { success: true, skipped: true };
    }

    // Format "from" field with admin name for clarity
    const fromEmail = process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@seminarhall.com';
    const fromName = adminName || 'Admin';
    const fromField = `${fromName} <${fromEmail}>`;

    const mailOptions = {
      from: fromField,
      to: userEmail,
      subject: subject,
      html: htmlContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    // Don't throw error - email failure shouldn't break the booking update
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendBookingStatusEmail
};

