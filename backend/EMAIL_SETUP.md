# Email Notification Setup

The system now sends email notifications to HODs when admins take action on their booking requests (approve, reject, or change status to pending).

## Configuration

To enable email notifications, add the following environment variables to your `.env` file in the `backend` directory:

### Option 1: Gmail (Recommended for Development)

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
EMAIL_FROM=your-email@gmail.com
```

**Note for Gmail:**
- You need to use an "App Password" instead of your regular Gmail password
- Enable 2-Step Verification on your Google Account
- Generate an App Password: https://myaccount.google.com/apppasswords

### Option 2: Other SMTP Services

```env
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_USER=your-email@yourdomain.com
SMTP_PASS=your-password
EMAIL_FROM=noreply@yourdomain.com
```

### Option 3: Alternative Environment Variable Names

The system also supports these alternative variable names:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-password
EMAIL_FROM=your-email@gmail.com
```

## Testing

1. Add the email configuration to your `.env` file
2. Restart your Node.js server
3. When an admin approves or rejects a booking, the HOD will receive an email notification

## Email Content

The emails include:
- Booking status (Approved/Rejected/Pending)
- Hall name and number
- Booking date and time
- Purpose (if provided)
- Admin remarks (if provided)
- Professional HTML formatting

## Troubleshooting

- **No emails sent**: Check that SMTP credentials are correctly set in `.env`
- **Email service not configured**: The system will log a message and skip sending emails if no SMTP configuration is found
- **Email errors**: Check server console logs for detailed error messages

## Disabling Email Notifications

If you don't want to use email notifications, simply don't configure the SMTP settings. The system will continue to work normally, just without sending emails.

