'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Loader2, MapPin, Snowflake, Users, Wifi } from 'lucide-react';
import toast from 'react-hot-toast';
import Field from '@/components/ui/Field';
import BookingConfirmation from './BookingConfirmation';
import { nextDay, toDateInput } from '@/lib/date';
import { emailRules, nameRules, phoneRules } from '@/lib/formRules';
import { CAR_ADD_ONS, countDays, quoteCar } from '@/lib/pricing';
import { formatPrice } from '@/lib/utils';
import { getErrorMessage } from '@/services/errors';
import { submitBooking } from '@/services/submitBooking';

const ICONS = { gps: MapPin, child: Users, wifi: Wifi, ski: Snowflake };
const PREVIEW_DAYS = 3;

interface FormValues {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    startDate: string;
    endDate: string;
    numberOfPeople: number;
    specialRequests?: string;
}

interface Props {
    carId: string;
    name: string;
    pricePerDay: number;
    seats: number;
    available: boolean;
}

export default function CarBookingPanel({ carId, name, pricePerDay, seats, available }: Props) {
    const [addOns, setAddOns] = useState<string[]>([]);
    const [result, setResult] = useState<{ bookingNumber: string; emailSent: boolean } | null>(null);
    const { register, handleSubmit, reset, control, formState: { errors, isSubmitting } } =
        useForm<FormValues>({ defaultValues: { numberOfPeople: 1 } });

    const [startDate, endDate] = useWatch({ control, name: ['startDate', 'endDate'] });
    const hasDates = Boolean(startDate && endDate);
    const days = hasDates ? countDays(startDate, endDate) : PREVIEW_DAYS;
    const quote = quoteCar(pricePerDay, days, addOns);
    const today = toDateInput();

    const toggle = (id: string) =>
        setAddOns((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

    const onSubmit = async (values: FormValues) => {
        try {
            const { booking, emailSent } = await submitBooking(
                { ...values, numberOfPeople: Number(values.numberOfPeople), serviceId: carId, serviceType: 'CAR', addOns },
                name,
            );
            setResult({ bookingNumber: booking.bookingNumber, emailSent });
        } catch (error) {
            toast.error(getErrorMessage(error, 'Booking failed. Please try again.'));
        }
    };

    const startOver = () => {
        setResult(null);
        setAddOns([]);
        reset();
    };

    if (result) {
        return (
            <section id="book" className="scroll-mt-24 rounded-2xl border border-border bg-white p-6 shadow-card">
                <BookingConfirmation {...result}>
                    <button type="button" className="btn btn-primary" onClick={startOver}>Make another booking</button>
                </BookingConfirmation>
            </section>
        );
    }

    return (
        <section id="book" className="scroll-mt-24 rounded-2xl border border-border bg-white p-5 shadow-card sm:p-8">
            <h2 className="font-display mb-1 text-2xl font-bold">Book this vehicle</h2>
            <p className="mb-6 text-sm text-text-muted">No payment is taken now. Our team confirms your booking first.</p>

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Full name" required error={errors.customerName?.message}>
                        <input className="input" autoComplete="name" {...register('customerName', nameRules)} />
                    </Field>
                    <Field label="Email" required error={errors.customerEmail?.message}>
                        <input className="input" type="email" autoComplete="email" {...register('customerEmail', emailRules)} />
                    </Field>
                    <Field label="Phone" required error={errors.customerPhone?.message}>
                        <input className="input" type="tel" autoComplete="tel" {...register('customerPhone', phoneRules)} />
                    </Field>
                    <Field label="Passengers" error={errors.numberOfPeople?.message} hint={`${seats} seats`}>
                        <input
                            className="input" type="number" inputMode="numeric" min={1} max={seats}
                            {...register('numberOfPeople', {
                                required: 'Enter the number of passengers',
                                min: { value: 1, message: 'At least 1 passenger' },
                                max: { value: Math.min(seats, 50), message: `This vehicle seats ${seats}` },
                            })}
                        />
                    </Field>
                    <Field label="Pick-up date" required error={errors.startDate?.message}>
                        <input
                            className="input" type="date" min={today}
                            {...register('startDate', {
                                required: 'Choose a pick-up date',
                                validate: (v) => v >= today || 'Pick-up date cannot be in the past',
                            })}
                        />
                    </Field>
                    <Field label="Return date" required error={errors.endDate?.message}>
                        <input
                            className="input" type="date" min={startDate ? nextDay(startDate) : today}
                            {...register('endDate', {
                                required: 'Choose a return date',
                                validate: (v, all) => v > all.startDate || 'Return date must be after pick-up',
                            })}
                        />
                    </Field>
                </div>

                <fieldset>
                    <legend className="input-label mb-2">Add-ons</legend>
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {CAR_ADD_ONS.map(({ id, label, price }) => {
                            const Icon = ICONS[id];
                            const active = addOns.includes(id);
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => toggle(id)}
                                    className={`flex flex-col items-start gap-1 rounded-xl border p-3 text-left text-sm transition ${active ? 'border-accent bg-accent-10' : 'border-border hover:border-border-strong'}`}
                                >
                                    <Icon size={15} className={active ? 'text-accent' : 'text-text-muted'} aria-hidden />
                                    <span className="font-semibold leading-tight text-dark">{label}</span>
                                    <span className="text-xs text-text-muted">+{formatPrice(price)}/day</span>
                                </button>
                            );
                        })}
                    </div>
                </fieldset>

                <Field label="Special requests">
                    <textarea className="input resize-none" rows={3} maxLength={2000} {...register('specialRequests')} />
                </Field>

                <dl className="space-y-2 rounded-xl bg-surface-alt p-4 text-sm" aria-live="polite">
                    <div className="flex justify-between">
                        <dt>Rental ({days} {days === 1 ? 'day' : 'days'}{hasDates ? '' : ', example'})</dt>
                        <dd className="font-medium">{formatPrice(quote.base)}</dd>
                    </div>
                    {quote.addOns > 0 && (
                        <div className="flex justify-between"><dt>Add-ons</dt><dd className="font-medium">{formatPrice(quote.addOns)}</dd></div>
                    )}
                    <div className="flex justify-between"><dt>Tax &amp; fees</dt><dd className="font-medium">{formatPrice(quote.tax)}</dd></div>
                    <div className="flex justify-between border-t border-border-strong pt-2 text-base font-bold text-dark">
                        <dt>Estimated total</dt><dd className="text-accent">{formatPrice(quote.total)}</dd>
                    </div>
                </dl>

                <button type="submit" disabled={!available || isSubmitting} className="btn btn-primary btn-full">
                    {isSubmitting ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Processing…</> : available ? 'Confirm booking' : 'Currently unavailable'}
                </button>
            </form>
        </section>
    );
}
