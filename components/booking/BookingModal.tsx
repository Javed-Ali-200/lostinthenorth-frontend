'use client';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Calendar, CheckCircle, CreditCard, Loader2, User } from 'lucide-react';
import toast from 'react-hot-toast';
import Field from '@/components/ui/Field';
import Modal from '@/components/ui/Modal';
import BookingConfirmation from './BookingConfirmation';
import { nextDay, toDateInput } from '@/lib/date';
import { emailRules, nameRules, phoneRules } from '@/lib/formRules';
import { calculateTotal, countDays } from '@/lib/pricing';
import { formatDate, formatPrice } from '@/lib/utils';
import { getErrorMessage } from '@/services/errors';
import { submitBooking } from '@/services/submitBooking';

export interface BookingSubject {
    serviceId: string;
    serviceType: 'TOUR' | 'TREKKING' | 'HOTEL';
    serviceTitle: string;
    pricePerUnit: number;
    maxPeople?: number;
    /** Trip length, used to suggest an end date. */
    durationDays?: number;
    initialDates?: { startDate?: string; endDate?: string };
}

interface FormValues {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    startDate: string;
    endDate: string;
    numberOfPeople: number;
    specialRequests?: string;
}

const STEPS = [
    { label: 'Details', icon: User, fields: ['customerName', 'customerEmail', 'customerPhone'] },
    { label: 'Dates', icon: Calendar, fields: ['startDate', 'endDate', 'numberOfPeople'] },
    { label: 'Confirm', icon: CreditCard, fields: [] },
] as const;

function suggestedEnd(start: string, durationDays = 2) {
    let end = nextDay(start);
    for (let i = 2; i < durationDays; i++) end = nextDay(end);
    return end;
}

export default function BookingModal({
    serviceId, serviceType, serviceTitle, pricePerUnit, maxPeople, durationDays, initialDates, onClose,
}: BookingSubject & { onClose: () => void }) {
    const [step, setStep] = useState(0);
    const [result, setResult] = useState<{ bookingNumber: string; emailSent: boolean } | null>(null);
    const { register, handleSubmit, trigger, control, getValues, setValue, formState: { errors, isSubmitting } } =
        useForm<FormValues>({ defaultValues: { numberOfPeople: 1, ...initialDates } });

    const [startDate, endDate, people] = useWatch({ control, name: ['startDate', 'endDate', 'numberOfPeople'] });
    const peopleLimit = Math.min(50, maxPeople ?? 50);
    const today = toDateInput();
    const total = calculateTotal({
        serviceType,
        unitPrice: pricePerUnit,
        days: startDate && endDate ? countDays(startDate, endDate) : 1,
        people: Number(people) || 1,
    });

    const next = async () => {
        if (await trigger([...STEPS[step].fields])) setStep(step + 1);
    };

    const onSubmit = async (values: FormValues) => {
        try {
            const { booking, emailSent } = await submitBooking(
                { ...values, numberOfPeople: Number(values.numberOfPeople), serviceId, serviceType },
                serviceTitle,
            );
            setResult({ bookingNumber: booking.bookingNumber, emailSent });
        } catch (error) {
            toast.error(getErrorMessage(error, 'Booking failed. Please try again.'));
        }
    };

    return (
        <Modal title="Book now" description={serviceTitle} onClose={onClose}>
            {result ? (
                <BookingConfirmation {...result}>
                    <button type="button" onClick={onClose} className="btn btn-primary">Done</button>
                </BookingConfirmation>
            ) : (
                <>
                    <ol className="mb-7 flex items-start">
                        {STEPS.map(({ label, icon: Icon }, i) => (
                            <li key={label} aria-current={i === step ? 'step' : undefined} className={`flex items-start ${i < STEPS.length - 1 ? 'flex-1' : ''}`}>
                                <div className="flex flex-col items-center">
                                    <span className={`flex h-9 w-9 items-center justify-center rounded-full ${i < step ? 'bg-green-600 text-white' : i === step ? 'bg-dark text-white' : 'bg-surface-alt text-text-muted'}`}>
                                        {i < step ? <CheckCircle size={16} aria-hidden /> : <Icon size={16} aria-hidden />}
                                    </span>
                                    <span className={`mt-1.5 text-[11px] font-bold uppercase tracking-wider ${i === step ? 'text-dark' : 'text-text-muted'}`}>{label}</span>
                                </div>
                                {i < STEPS.length - 1 && <span className={`mx-2 mt-4 h-0.5 flex-1 rounded-full ${i < step ? 'bg-green-500' : 'bg-surface-alt'}`} />}
                            </li>
                        ))}
                    </ol>

                    <form
                        noValidate
                        className="space-y-4"
                        onSubmit={(e) => {
                            if (step === STEPS.length - 1) return handleSubmit(onSubmit)(e);
                            // Earlier steps (including the Enter key) validate their own fields and advance.
                            e.preventDefault();
                            return next();
                        }}
                    >
                        {step === 0 && (
                            <>
                                <Field label="Full name" required error={errors.customerName?.message}>
                                    <input className="input" autoComplete="name" placeholder="Muhammad Ali" {...register('customerName', nameRules)} />
                                </Field>
                                <Field label="Email" required error={errors.customerEmail?.message}>
                                    <input className="input" type="email" autoComplete="email" placeholder="you@example.com" {...register('customerEmail', emailRules)} />
                                </Field>
                                <Field label="Phone" required error={errors.customerPhone?.message}>
                                    <input className="input" type="tel" autoComplete="tel" placeholder="+92 300 0000000" {...register('customerPhone', phoneRules)} />
                                </Field>
                            </>
                        )}

                        {step === 1 && (
                            <>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Start date" required error={errors.startDate?.message}>
                                        <input
                                            className="input" type="date" min={today}
                                            {...register('startDate', {
                                                required: 'Choose a start date',
                                                validate: (v) => v >= today || 'Start date cannot be in the past',
                                                onChange: (e) => {
                                                    const start: string = e.target.value;
                                                    if (start && !((getValues('endDate') ?? '') > start)) {
                                                        setValue('endDate', suggestedEnd(start, durationDays));
                                                    }
                                                },
                                            })}
                                        />
                                    </Field>
                                    <Field label="End date" required error={errors.endDate?.message}>
                                        <input
                                            className="input" type="date" min={startDate ? nextDay(startDate) : today}
                                            {...register('endDate', {
                                                required: 'Choose an end date',
                                                validate: (v, all) => v > all.startDate || 'End date must be after the start date',
                                            })}
                                        />
                                    </Field>
                                </div>
                                <Field label="Number of people" error={errors.numberOfPeople?.message} hint={maxPeople ? `Up to ${maxPeople} people` : undefined}>
                                    <input
                                        className="input" type="number" inputMode="numeric" min={1} max={peopleLimit}
                                        {...register('numberOfPeople', {
                                            required: 'Enter the number of people',
                                            min: { value: 1, message: 'At least 1 person' },
                                            max: { value: peopleLimit, message: `At most ${peopleLimit} people` },
                                        })}
                                    />
                                </Field>
                                <Field label="Special requests">
                                    <textarea className="input resize-none" rows={3} maxLength={2000} placeholder="Any special requirements…" {...register('specialRequests')} />
                                </Field>
                            </>
                        )}

                        {step === 2 && (
                            <>
                                <dl className="space-y-3 rounded-xl bg-surface-alt p-4 text-sm">
                                    {[
                                        ['Service', serviceTitle],
                                        ['Dates', `${formatDate(startDate)} → ${formatDate(endDate)}`],
                                        ['People', String(people)],
                                    ].map(([term, value]) => (
                                        <div key={term} className="flex justify-between gap-4">
                                            <dt>{term}</dt>
                                            <dd className="text-right font-medium">{value}</dd>
                                        </div>
                                    ))}
                                    <div className="flex justify-between border-t border-border-strong pt-3">
                                        <dt className="font-bold text-dark">Estimated total</dt>
                                        <dd className="text-base font-bold text-accent">{formatPrice(total)}</dd>
                                    </div>
                                </dl>
                                <p className="text-xs text-text-muted">
                                    By confirming, you agree to our cancellation policy. A team member will contact you to finalise details.
                                </p>
                            </>
                        )}

                        <div className="flex gap-3 pt-2">
                            {step > 0 && (
                                <button type="button" onClick={() => setStep(step - 1)} className="btn btn-outline flex-1">Back</button>
                            )}
                            {/* Distinct keys stop "Continue" turning into a submit button mid-click. */}
                            {step < STEPS.length - 1 ? (
                                <button key="next" type="submit" className="btn btn-primary flex-1">Continue →</button>
                            ) : (
                                <button key="submit" type="submit" disabled={isSubmitting} className="btn btn-primary flex-1">
                                    {isSubmitting ? <><Loader2 size={18} className="animate-spin" aria-hidden /> Processing…</> : 'Confirm booking'}
                                </button>
                            )}
                        </div>
                    </form>
                </>
            )}
        </Modal>
    );
}
