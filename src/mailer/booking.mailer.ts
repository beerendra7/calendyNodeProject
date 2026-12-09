import { sendEmail } from "../config/nodemailer.js";
import { findBookingById } from "../repositories/booking.repository.js";

export async function sendBookingConfirmationEmail(bookingId: number) {
const booking = await findBookingById(bookingId);
  console.log("[mailer] lookup:", {
    bookingId,
    found: Boolean(booking),
    status: booking?.status,
    email: booking?.inviteeEmail,
  });

    if(!booking || booking.status !== 'BOOKED') return;

    const when = booking.slot.startAt.toUTCString();

    await sendEmail(booking.inviteeEmail,`Booking Confirmation : ${bookingId}`, `
        <p>Hello ${booking.inviteeName},</p>
        <p>Your booking for ${booking.eventType.title} on ${when} has been confirmed.</p>
        <p>Thank you for booking with us.</p>
    `);
}