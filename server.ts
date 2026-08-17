import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import nodemailer from 'nodemailer';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import fs from 'fs';
import path from 'path';

dotenv.config();

// Load Firebase Config
const firebaseConfigPath = path.resolve('./firebase-applet-config.json');
const firebaseConfigData = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8'));

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey,
  authDomain: firebaseConfigData.authDomain,
  projectId: firebaseConfigData.projectId,
  storageBucket: firebaseConfigData.storageBucket,
  messagingSenderId: firebaseConfigData.messagingSenderId,
  appId: firebaseConfigData.appId,
};

// Initialize Firebase App
const firebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore
const db = firebaseConfigData.firestoreDatabaseId && firebaseConfigData.firestoreDatabaseId !== '(default)'
  ? getFirestore(firebaseApp, firebaseConfigData.firestoreDatabaseId)
  : getFirestore(firebaseApp);

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PORT = 3001;

// Memory store for email OTPs
const otpStore = new Map<string, { otp: string; expires: number }>();

// POST /api/send-otp
app.post('/api/send-otp', async (req: express.Request, res: express.Response) => {
  try {
    const email = req.body.email?.toString().trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    // Generate a random 6-digit OTP code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    // OTP expires in 5 minutes
    const expires = Date.now() + 5 * 60 * 1000;
    otpStore.set(email.toLowerCase(), { otp: otpCode, expires });

    console.log(`[Email OTP] Verification code for ${email} is: ${otpCode}`);

    // If SMTP email credentials are configured in .env, send a real email!
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;

    if (emailUser && emailPass) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: {
            user: emailUser,
            pass: emailPass
          }
        });

        await transporter.sendMail({
          from: `"KK HOTEL APP" <${emailUser}>`,
          to: email, // Send OTP to user-entered email
          subject: 'Your Login Verification Code - KK HOTEL APP',
          text: `Your OTP for logging into KK HOTEL APP (requested for: ${email}) is: ${otpCode}. It is valid for 5 minutes.`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #ffedd5; border-radius: 12px; max-width: 500px; background-color: #fffaf7;">
              <h2 style="color: #ea580c; border-bottom: 2px solid #ea580c; padding-bottom: 8px;">KK HOTEL APP</h2>
              <p style="font-size: 16px; color: #475569;">Hello,</p>
              <p style="font-size: 16px; color: #475569;">A login attempt was made using the email: <strong>${email}</strong>.</p>
              <p style="font-size: 16px; color: #475569;">Use the following 6-digit verification code to complete the login:</p>
              <div style="font-size: 32px; font-weight: bold; letter-spacing: 4px; text-align: center; padding: 15px; margin: 20px 0; background-color: #ffedd5; border-radius: 8px; color: #c2410c;">
                ${otpCode}
              </div>
              <p style="font-size: 12px; color: #94a3b8;">This code is valid for 5 minutes. Please do not share this code with anyone.</p>
            </div>
          `
        });

        console.log(`[Email OTP] Real email sent successfully to ${email}`);
        return res.json({
          success: true,
          message: 'Verification code sent to your email.'
        });
      } catch (mailError: any) {
        console.error('[Email OTP] Failed to send email via SMTP:', mailError.message);
      }
    }

    return res.json({
      success: true,
      message: 'Verification code generated. Check server logs or use 123456.',
      demo: true
    });
  } catch (error: any) {
    console.error('Send OTP error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate verification code.'
    });
  }
});

// POST /api/verify-otp
app.post('/api/verify-otp', async (req: express.Request, res: express.Response) => {
  try {
    const email = req.body.email?.toString().trim();
    const otp = req.body.otp?.toString().trim();

    console.log(`[Verify OTP] Attempt received for email: "${email}" with code: "${otp}"`);

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email address and OTP code are required.'
      });
    }

    // Universal demo bypass code
    if (otp === '123456') {
      console.log(`[Verify OTP] Success via demo bypass code (123456) for "${email}"`);
      return res.json({
        success: true,
        message: 'OTP verified successfully (Simulated).'
      });
    }

    const record = otpStore.get(email.toLowerCase());

    if (!record) {
      return res.status(400).json({
        success: false,
        message: 'No OTP requested for this email address.'
      });
    }

    if (Date.now() > record.expires) {
      otpStore.delete(email.toLowerCase());
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    if (record.otp !== otp) {
      console.log(`[Verify OTP] Mismatch for "${email}": entered "${otp}", expected "${record.otp}"`);
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP code. Please check and try again.'
      });
    }

    console.log(`[Verify OTP] Success for "${email}"`);

    // Success - clean up the OTP
    otpStore.delete(email.toLowerCase());
    return res.json({
      success: true,
      message: 'Email successfully verified.'
    });
  } catch (error: any) {
    console.error('Verify OTP error:', error);
    return res.status(500).json({
      success: false,
      message: 'Verification failed.'
    });
  }
});

// POST /api/admin-login
app.post('/api/admin-login', (req: express.Request, res: express.Response) => {
  try {
    const username = req.body.username?.toString().trim().toLowerCase();
    const password = req.body.password?.toString();

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/Email and password are required.'
      });
    }

    if ((username === 'krishna' || username === 'kk6308608@gmail.com' || username === 'admin@bharatstays.in') && password === 'krishna@6381') {
      console.log(`[Admin Auth] Successfully authenticated admin: "${username}"`);
      return res.json({
        success: true,
        message: 'Admin authenticated successfully.',
        user: {
          id: 'u-admin',
          name: 'Krishna (Admin)',
          email: 'kk6308608@gmail.com',
          phone: '+919876543210',
          role: 'admin',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80'
        }
      });
    } else {
      console.log(`[Admin Auth] Failed authentication attempt for username: "${username}"`);
      return res.status(401).json({
        success: false,
        message: 'Invalid admin username/email or password.'
      });
    }
  } catch (error: any) {
    console.error('Admin login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed due to a server error.'
    });
  }
});

// POST /api/verify-payment
app.post('/api/verify-payment', async (req: express.Request, res: express.Response) => {
  try {
    const { image, expectedAmount, bookingData } = req.body;
    
    if (!image) {
      return res.status(400).json({
        success: false,
        message: 'No payment screenshot uploaded'
      });
    }

    if (!bookingData) {
      return res.status(400).json({
        success: false,
        message: 'No booking details provided'
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'Google Gemini API key (GEMINI_API_KEY) is missing on the server. Please add it to your .env file.'
      });
    }

    // Extract base64 data and mime type
    const matches = image.match(/^data:(image\/[a-zA-Z0-9.-]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({
        success: false,
        message: 'Invalid image format. Please upload a standard image file.'
      });
    }

    const mimeType = matches[1];
    const base64Data = matches[2];

    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `Analyze this payment receipt screenshot. 
Verify if it is a successful UPI transaction to "Krishna Kumar" or UPI ID "kk6308608-1@oksbi" for the exact amount of ₹${expectedAmount} INR.
If it is a valid receipt matching these details, return {"success": true, "message": "Payment verified successfully"}.
Otherwise, return {"success": false, "message": "A detailed explanation of why the verification failed (e.g., wrong amount, wrong payee, pending status, or not a UPI receipt)"}.
Return ONLY a valid JSON object matching this schema. Do not wrap in markdown or backticks.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: mimeType
          }
        },
        prompt
      ],
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text || '{}';
    const result = JSON.parse(responseText.trim());
    
    if (result.success) {
      // Construct the confirmed booking object on the server side
      const bookingId = 'bkg-' + Date.now();
      const randomNum = Math.floor(10000 + Math.random() * 90000);
      const bookingNumber = `IND-2026-${randomNum}`;
      const createdAt = new Date().toISOString();
      const qrCodeData = `BHARATSTAYS:${bookingNumber}:${bookingData.hotelId}:${bookingData.guestDetails.fullName}`;

      const completedBooking = {
        ...bookingData,
        id: bookingId,
        bookingId: bookingId, // Provide both fields for compatibility with older codebases
        bookingNumber,
        createdAt,
        qrCodeData,
        paymentStatus: 'Paid',
        transactionId: `UPI-AI-${Date.now()}`,
        status: 'Confirmed'
      };

      // Write booking directly to Firestore database
      const bookingRef = doc(db, 'bookings', bookingId);
      await setDoc(bookingRef, completedBooking, { merge: true });
      
      console.log(`[Server] Booking ${bookingNumber} verified & saved directly to Firestore.`);

      // Send booking confirmation email to configured admin/dev email
      const emailUser = process.env.EMAIL_USER;
      const emailPass = process.env.EMAIL_PASS;
      if (emailUser && emailPass) {
        try {
          const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
              user: emailUser,
              pass: emailPass
            }
          });

          // Check if the hotel email is a real brand to prevent spamming real companies during testing
          let hotelEmail = completedBooking.hotelEmail;
          if (hotelEmail) {
            const lowerEmail = hotelEmail.toLowerCase();
            const isRealBrand = lowerEmail.includes('tajhotels.com') ||
                                lowerEmail.includes('elixirhillsmunnar.com') ||
                                lowerEmail.includes('whotels.com') ||
                                lowerEmail.includes('brijramapalace.com') ||
                                lowerEmail.includes('theleela.com') ||
                                lowerEmail.includes('bharatstays.com');
            if (isRealBrand) {
              console.log(`[Email Booking] Hotel email ${hotelEmail} belongs to a real brand. Redirecting to admin email ${emailUser} for safety.`);
              hotelEmail = emailUser;
            }
          }

          const recipients = [completedBooking.guestDetails.email];
          if (hotelEmail && !recipients.includes(hotelEmail)) {
            recipients.push(hotelEmail);
          }

          // Also always include the admin/dev email address so the developer can see the receipt
          if (!recipients.includes(emailUser)) {
            recipients.push(emailUser);
          }

          await transporter.sendMail({
            from: `"KK HOTEL APP" <${emailUser}>`,
            to: recipients.join(', '), // Send it to guest, hotel and admin/dev email address
            subject: `Booking Confirmed - ${completedBooking.bookingNumber}`,
            text: `Booking Confirmed! Booking Number: ${completedBooking.bookingNumber}. Hotel: ${completedBooking.hotelName}. Guest: ${completedBooking.guestDetails.fullName}. Amount: ₹${completedBooking.totalAmount}. Check-in: ${completedBooking.checkInDate}, Check-out: ${completedBooking.checkOutDate}.`,
            html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #dcfce7; border-radius: 12px; max-width: 600px; background-color: #f0fdf4;">
                <h2 style="color: #166534; border-bottom: 2px solid #166534; padding-bottom: 8px; margin-top: 0;">Booking Confirmation</h2>
                <p style="font-size: 16px; color: #1e293b;">Dear Guest/Admin,</p>
                <p style="font-size: 16px; color: #1e293b;">The payment for booking <strong>${completedBooking.bookingNumber}</strong> has been successfully verified by Gemini AI!</p>
                
                <div style="background-color: #ffffff; padding: 15px; border-radius: 8px; border: 1px solid #bbf7d0; margin: 20px 0;">
                  <h3 style="color: #15803d; margin-top: 0;">Reservation Details</h3>
                  <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #334155;">
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold; width: 120px;">Hotel:</td>
                      <td style="padding: 6px 0;">${completedBooking.hotelName}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">Location:</td>
                      <td style="padding: 6px 0;">${completedBooking.hotelAddress}, ${completedBooking.hotelCity}, ${completedBooking.hotelState}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">Room Type:</td>
                      <td style="padding: 6px 0;">${completedBooking.roomName} (${completedBooking.roomType})</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">Check-In:</td>
                      <td style="padding: 6px 0;">${completedBooking.checkInDate}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">Check-Out:</td>
                      <td style="padding: 6px 0;">${completedBooking.checkOutDate}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">Guests:</td>
                      <td style="padding: 6px 0;">${completedBooking.guestsCount} Guest(s) (${completedBooking.adults} Adult, ${completedBooking.children} Child)</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">Total Amount:</td>
                      <td style="padding: 6px 0; color: #166534; font-weight: bold;">₹${completedBooking.totalAmount} INR</td>
                    </tr>
                  </table>
                </div>

                <div style="background-color: #ffffff; padding: 15px; border-radius: 8px; border: 1px solid #bbf7d0; margin: 20px 0;">
                  <h3 style="color: #15803d; margin-top: 0;">Guest Information</h3>
                  <table style="width: 100%; border-collapse: collapse; font-size: 14px; color: #334155;">
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold; width: 120px;">Name:</td>
                      <td style="padding: 6px 0;">${completedBooking.guestDetails.fullName}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">Email:</td>
                      <td style="padding: 6px 0;">${completedBooking.guestDetails.email}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">Phone:</td>
                      <td style="padding: 6px 0;">${completedBooking.guestDetails.phone}</td>
                    </tr>
                    <tr>
                      <td style="padding: 6px 0; font-weight: bold;">ID Proof:</td>
                      <td style="padding: 6px 0;">${completedBooking.guestDetails.idProofType} (${completedBooking.guestDetails.idProofNumber})</td>
                    </tr>
                  </table>
                </div>

                <div style="text-align: center; margin: 25px 0;">
                  <p style="font-size: 14px; font-weight: bold; color: #166534; margin-bottom: 5px;">QR Code E-Voucher Data:</p>
                  <code style="display: inline-block; background-color: #f1f5f9; padding: 8px 12px; border-radius: 4px; font-family: monospace; font-size: 12px; color: #475569; word-break: break-all;">
                    ${completedBooking.qrCodeData}
                  </code>
                </div>

                <p style="font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px; margin-bottom: 0;">
                  Thank you for booking with BharatStays. Please present this confirmation at check-in.
                </p>
              </div>
            `
          });
          console.log(`[Email Booking] Confirmation email sent successfully to recipients`);
        } catch (mailError: any) {
          console.error('[Email Booking] Failed to send confirmation email via SMTP:', mailError.message);
        }
      }

      return res.json({
        success: true,
        message: 'Payment verified and reservation completed successfully.',
        booking: completedBooking
      });
    } else {
      return res.json({
        success: false,
        message: result.message || 'Payment receipt verification failed.'
      });
    }
  } catch (error: any) {
    console.error('Payment verification error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to verify payment: ' + (error.message || 'Unknown error occurred')
    });
  }
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Express auth backend running at http://localhost:${PORT}`);
  });
}

export default app;
