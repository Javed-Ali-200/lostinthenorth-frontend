'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, Mountain } from 'lucide-react';
import toast from 'react-hot-toast';
import Field from '@/components/ui/Field';
import { emailRules } from '@/lib/formRules';
import { adminApi } from '@/services/api';
import { getErrorMessage } from '@/services/errors';

interface FormValues { email: string; password: string }

export default function AdminLoginPage() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>();

    const onSubmit = async ({ email, password }: FormValues) => {
        setError('');
        try {
            const { token, refreshToken, admin } = (await adminApi.login(email.trim(), password)).data.data;
            localStorage.setItem('admin_token', token);
            localStorage.setItem('admin_refresh_token', refreshToken);
            localStorage.setItem('admin_user', JSON.stringify(admin));
            toast.success(`Welcome back, ${admin.name}!`);
            router.push('/admin');
        } catch (err) {
            setError(getErrorMessage(err, 'Could not sign in. Please try again.'));
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-dark p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
                <div className="mb-8 flex items-center gap-3">
                    <span className="rounded-xl bg-dark p-2.5"><Mountain size={24} className="text-white" aria-hidden /></span>
                    <p className="text-sm font-semibold text-dark">Lost in the North<span className="block text-xs font-normal text-text-muted">Admin Panel</span></p>
                </div>
                <h1 className="font-display mb-1 text-2xl font-bold">Welcome back</h1>
                <p className="mb-6 text-sm text-text-muted">Sign in to manage your travel platform.</p>

                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                    <Field label="Email" error={errors.email?.message}>
                        <input type="email" autoComplete="username" className="input" {...register('email', emailRules)} />
                    </Field>
                    <div className="relative">
                        <Field label="Password" error={errors.password?.message}>
                            <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" className="input !pr-12" {...register('password', { required: 'Enter your password' })} />
                        </Field>
                        <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} className="absolute right-2 top-7 rounded-lg p-2 text-text-muted hover:text-dark">
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
                    <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-full">
                        {isSubmitting ? <><Loader2 size={18} className="animate-spin" aria-hidden /> Signing in…</> : 'Sign in'}
                    </button>
                </form>
            </div>
        </div>
    );
}
