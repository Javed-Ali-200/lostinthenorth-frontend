'use client';

import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { mailtoUrl } from '@/lib/site';

export default function NewsletterSection() {
    const [email, setEmail] = useState('');
    const [prepared, setPrepared] = useState(false);

    // There is no mailing-list service yet, so the visitor sends the request from their own mail app.
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        window.location.href = mailtoUrl('Newsletter subscription', `Please add ${email.trim()} to your travel newsletter.`);
        setPrepared(true);
    };

    return (
        <section className="bg-surface-alt py-14">
            <div className="mx-auto max-w-2xl px-6 text-center">
                <span className="section-tag justify-center">
                    <span className="section-tag-line" /> Stay Connected <span className="section-tag-line" />
                </span>
                <h2 className="font-display mb-3 text-3xl font-bold md:text-4xl">Get Travel Tips &amp; Exclusive Deals</h2>
                <p className="mx-auto mb-8 max-w-md">Insider tips, new destinations and special offers from our team.</p>
                <form onSubmit={submit} className="mx-auto flex max-w-lg flex-col gap-3 sm:flex-row">
                    <label className="flex-1">
                        <span className="sr-only">Email address</span>
                        <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email address" className="input h-12" />
                    </label>
                    <button type="submit" className="btn btn-primary h-12">
                        <Send size={16} aria-hidden /> Subscribe
                    </button>
                </form>
                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-text-muted" role="status">
                    <Mail size={13} aria-hidden />
                    {prepared ? 'Send the email that just opened to complete your subscription.' : 'Subscribing opens a ready-written email in your mail app.'}
                </p>
            </div>
        </section>
    );
}
