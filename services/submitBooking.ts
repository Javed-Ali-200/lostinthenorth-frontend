import type { Booking, BookingFormData } from '@/types';

/**
 * Create a booking, then send the confirmation e-mail. The HTTP and e-mail libraries
 * load only when a visitor actually submits.
 */
export async function submitBooking(payload: BookingFormData, serviceTitle: string): Promise<{ booking: Booking; emailSent: boolean }> {
    const [{ bookingApi }, { sendBookingConfirmationEmail }] = await Promise.all([
        import('./api'),
        import('@/utils/emailjs'),
    ]);
    const booking = (await bookingApi.create(payload)).data.data;

    let emailSent = true;
    try {
        await sendBookingConfirmationEmail({
            customerName: payload.customerName,
            customerEmail: payload.customerEmail,
            customerPhone: payload.customerPhone,
            serviceTitle,
            serviceType: payload.serviceType,
            startDate: payload.startDate,
            endDate: payload.endDate,
            numberOfPeople: payload.numberOfPeople,
            totalPrice: booking.totalPrice, // the amount the server charged
            specialRequests: payload.specialRequests,
            bookingNumber: booking.bookingNumber,
        });
    } catch (error) {
        // The booking exists; only the notification failed.
        emailSent = false;
        console.warn('Booking e-mail could not be sent', error);
    }
    return { booking, emailSent };
}
