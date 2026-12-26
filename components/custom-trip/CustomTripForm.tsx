'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Field from '@/components/ui/Field';
import { toDateInput } from '@/lib/date';
import { emailRules, nameRules, phoneRules } from '@/lib/formRules';
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from '@/lib/uploadRules';
import { getErrorMessage } from '@/services/errors';

interface FormValues {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    destination: string;
    days: number;
    numberOfPeople: number;
    startDate?: string;
    activities: string;
    posterImage?: FileList;
}

const text = (message: string, min: number) => ({
    required: message,
    validate: (v: string) => v.trim().length >= min || message,
});

function checkImage(files?: FileList) {
    const file = files?.[0];
    if (!file) return true;
    if (!ACCEPTED_IMAGE_TYPES.split(',').includes(file.type)) return 'Choose a JPG, PNG, WebP, GIF or AVIF image';
    return file.size <= MAX_IMAGE_BYTES || `The image must be under ${MAX_IMAGE_BYTES / 1024 / 1024} MB`;
}

export default function CustomTripForm() {
    const [submitted, setSubmitted] = useState(false);
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
        defaultValues: { numberOfPeople: 1, days: 3 },
    });

    const onSubmit = async ({ posterImage, ...values }: FormValues) => {
        try {
            const [{ customTripApi }, { sendCustomTripEmail }] = await Promise.all([
                import('@/services/api'),
                import('@/utils/emailjs'),
            ]);
            const body = new FormData();
            Object.entries(values).forEach(([key, value]) => { if (value) body.append(key, String(value)); });
            if (posterImage?.[0]) body.append('image', posterImage[0]);
            await customTripApi.create(body);
            // The request is saved at this point; a failed notification must not undo that.
            sendCustomTripEmail({ ...values, days: Number(values.days), numberOfPeople: Number(values.numberOfPeople) })
                .catch((error) => console.warn('Custom trip e-mail could not be sent', error));
            setSubmitted(true);
        } catch (error) {
            toast.error(getErrorMessage(error, 'Submission failed. Please try again.'));
        }
    };

    if (submitted) {
        return (
            <div role="status" className="animate-scale-in rounded-2xl border border-border bg-white p-10 text-center shadow-lg">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
                    <CheckCircle size={40} className="text-green-600" aria-hidden />
                </div>
                <h2 className="font-display mb-2 text-2xl font-bold">Request received!</h2>
                <p className="mx-auto mb-6 max-w-sm text-sm leading-relaxed">
                    Our team will review your custom trip request and get back to you within 24 hours with a personalised itinerary and pricing.
                </p>
                <Link href="/" className="btn btn-primary">Back to home</Link>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5 rounded-2xl border border-border bg-white p-5 shadow-card sm:p-8">
            <h2 className="font-display text-2xl font-bold">Trip details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" required error={errors.customerName?.message}>
                    <input className="input" autoComplete="name" placeholder="Muhammad Ali" {...register('customerName', nameRules)} />
                </Field>
                <Field label="Email" required error={errors.customerEmail?.message}>
                    <input className="input" type="email" autoComplete="email" placeholder="you@example.com" {...register('customerEmail', emailRules)} />
                </Field>
                <Field label="Phone" required error={errors.customerPhone?.message}>
                    <input className="input" type="tel" autoComplete="tel" placeholder="+92 300 0000000" {...register('customerPhone', phoneRules)} />
                </Field>
                <Field label="Destination" required error={errors.destination?.message}>
                    <input className="input" placeholder="e.g. Hunza, Skardu" {...register('destination', text('Tell us where you want to go', 2))} />
                </Field>
                <Field label="Number of days" required error={errors.days?.message}>
                    <input className="input" type="number" inputMode="numeric" min={1} max={365} {...register('days', { required: 'Enter the number of days', min: { value: 1, message: 'At least 1 day' }, max: { value: 365, message: 'At most 365 days' } })} />
                </Field>
                <Field label="Number of people" error={errors.numberOfPeople?.message}>
                    <input className="input" type="number" inputMode="numeric" min={1} max={500} {...register('numberOfPeople', { min: { value: 1, message: 'At least 1 person' }, max: { value: 500, message: 'At most 500 people' } })} />
                </Field>
                <Field label="Preferred start date" className="sm:col-span-2" error={errors.startDate?.message}>
                    <input className="input" type="date" min={toDateInput()} {...register('startDate', { validate: (v) => !v || v >= toDateInput() || 'Start date cannot be in the past' })} />
                </Field>
                <Field label="Inspiration image (optional)" className="sm:col-span-2" error={errors.posterImage?.message} hint="A photo of a place you saw online, or a mood board. Up to 10 MB.">
                    <input
                        type="file"
                        accept={ACCEPTED_IMAGE_TYPES}
                        className="w-full text-sm text-text-muted file:mr-4 file:rounded-full file:border-0 file:bg-surface-alt file:px-4 file:py-2 file:text-xs file:font-semibold file:text-dark"
                        {...register('posterImage', { validate: checkImage })}
                    />
                </Field>
                <Field label="Activities and preferences" required className="sm:col-span-2" error={errors.activities?.message}>
                    <textarea className="input resize-none" rows={4} maxLength={5000} placeholder="Activities, accommodation preferences, special requirements…" {...register('activities', text('Describe your activity preferences', 3))} />
                </Field>
            </div>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-full">
                {isSubmitting ? <><Loader2 size={18} className="animate-spin" aria-hidden /> Submitting…</> : 'Submit trip request →'}
            </button>
        </form>
    );
}
