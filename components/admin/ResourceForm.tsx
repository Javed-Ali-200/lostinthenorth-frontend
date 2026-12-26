'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Field from '@/components/ui/Field';
import Modal from '@/components/ui/Modal';
import { ACCEPTED_IMAGE_TYPES, MAX_GALLERY_IMAGES, MAX_IMAGE_BYTES } from '@/lib/uploadRules';
import { toLines } from '@/lib/utils';

export interface FieldSpec {
    name: string;
    label: string;
    type?: 'text' | 'number' | 'textarea' | 'list' | 'select' | 'checkbox';
    options?: string[];
    required?: boolean;
    wide?: boolean;
    min?: number;
    max?: number;
    step?: number;
    defaultValue?: string | number | boolean;
}

interface Props {
    title: string;
    item: object | null;
    fields: FieldSpec[];
    posterUpload?: boolean;
    onSubmit: (data: FormData) => Promise<unknown>;
    onSaved: () => void;
    onClose: () => void;
}

function initialValue(item: object | null, field: FieldSpec): string | boolean {
    const value = (item as Record<string, unknown> | null)?.[field.name] ?? (item ? undefined : field.defaultValue);
    if (field.type === 'checkbox') return Boolean(value);
    if (field.type === 'list') return toLines(value as string[] | undefined).join('\n');
    if (value === undefined || value === null) return field.type === 'select' ? (field.options?.[0] ?? '') : '';
    return String(value);
}

function saveError(error: unknown) {
    const body = (error as { response?: { data?: { message?: string; errors?: { field?: string; message: string }[] } } })?.response?.data;
    const detail = body?.errors?.map((e) => [e.field?.replace(/^body\./, ''), e.message].filter(Boolean).join(': ')).join('; ');
    return detail || body?.message || 'Save failed. Please try again.';
}

function fileProblem(files: File[]) {
    if (files.some((f) => !ACCEPTED_IMAGE_TYPES.split(',').includes(f.type))) return 'Only JPG, PNG, WebP, GIF or AVIF images can be uploaded.';
    if (files.some((f) => f.size > MAX_IMAGE_BYTES)) return `Each image must be under ${MAX_IMAGE_BYTES / 1024 / 1024} MB.`;
    return '';
}

export default function ResourceForm({ title, item, fields, posterUpload, onSubmit, onSaved, onClose }: Props) {
    const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, initialValue(item, f)])));
    const [poster, setPoster] = useState<File[]>([]);
    const [gallery, setGallery] = useState<File[]>([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const set = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        const problem = gallery.length > MAX_GALLERY_IMAGES ? `Choose at most ${MAX_GALLERY_IMAGES} gallery images.` : fileProblem([...poster, ...gallery]);
        if (problem) return setError(problem);

        const body = new FormData();
        for (const field of fields) {
            const value = values[field.name];
            if (field.type === 'list') {
                // A JSON array keeps each line as one item, commas included.
                body.append(field.name, JSON.stringify(String(value).split('\n').map((l) => l.trim()).filter(Boolean)));
            } else {
                body.append(field.name, String(value));
            }
        }
        if (poster[0]) body.append('image', poster[0]);
        gallery.forEach((file) => body.append('images', file));

        setSaving(true);
        setError('');
        try {
            await onSubmit(body);
            toast.success('Saved');
            onSaved();
        } catch (err) {
            setError(saveError(err));
        } finally {
            setSaving(false);
        }
    };

    const fileInput = 'w-full text-sm text-text-muted file:mr-3 file:rounded-full file:border-0 file:bg-surface-alt file:px-4 file:py-2 file:text-xs file:font-semibold file:text-dark';

    return (
        <Modal title={title} onClose={onClose} size="lg">
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                {fields.map((field) => {
                    const wide = field.wide || field.type === 'textarea' ? 'sm:col-span-2' : '';
                    if (field.type === 'checkbox') {
                        return (
                            <label key={field.name} className="flex items-center gap-2 text-sm font-medium">
                                <input type="checkbox" className="h-4 w-4 accent-[var(--color-accent)]" checked={Boolean(values[field.name])} onChange={(e) => set(field.name, e.target.checked)} />
                                {field.label}
                            </label>
                        );
                    }
                    const common = {
                        className: 'input',
                        required: field.required,
                        value: String(values[field.name]),
                        onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(field.name, e.target.value),
                    };
                    return (
                        <Field key={field.name} label={field.label} required={field.required} className={wide} hint={field.type === 'list' ? 'One per line' : undefined}>
                            {field.type === 'textarea' || field.type === 'list' ? (
                                <textarea {...common} rows={4} />
                            ) : field.type === 'select' ? (
                                <select {...common}>
                                    {[...new Set([...(field.options ?? []), String(values[field.name])])].filter(Boolean).map((o) => <option key={o}>{o}</option>)}
                                </select>
                            ) : (
                                <input {...common} type={field.type ?? 'text'} min={field.min} max={field.max} step={field.step ?? (field.type === 'number' ? 'any' : undefined)} />
                            )}
                        </Field>
                    );
                })}

                {posterUpload && (
                    <Field label="Main image" hint={item ? 'Leave empty to keep the current image' : undefined}>
                        <input type="file" accept={ACCEPTED_IMAGE_TYPES} className={fileInput} onChange={(e) => setPoster(Array.from(e.target.files ?? []))} />
                    </Field>
                )}
                <Field label="Gallery images" hint={item ? 'Uploading replaces the current gallery' : `Up to ${MAX_GALLERY_IMAGES} images`}>
                    <input type="file" multiple accept={ACCEPTED_IMAGE_TYPES} className={fileInput} onChange={(e) => setGallery(Array.from(e.target.files ?? []))} />
                </Field>

                {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 sm:col-span-2">{error}</p>}

                <div className="flex justify-end gap-3 sm:col-span-2">
                    <button type="button" onClick={onClose} className="btn btn-ghost">Cancel</button>
                    <button type="submit" disabled={saving} className="btn btn-primary">
                        {saving ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Saving…</> : 'Save'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
