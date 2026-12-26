import { randomUUID } from 'crypto';
import { ApiError } from './errors';
import { getSupabase } from './supabase';
import { MAX_GALLERY_IMAGES, MAX_IMAGE_BYTES } from './uploadRules';

interface ImageKind { ext: string; mime: string }

/** Identify the file from its leading bytes; the client-supplied name and type are not trusted. */
export function sniffImage(bytes: Uint8Array): ImageKind | null {
    const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
    if (bytes[0] === 0x89 && ascii(1, 4) === 'PNG') return { ext: 'png', mime: 'image/png' };
    if (ascii(0, 4) === 'GIF8') return { ext: 'gif', mime: 'image/gif' };
    if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
    if (ascii(4, 8) === 'ftyp' && ascii(8, 12) === 'avif') return { ext: 'avif', mime: 'image/avif' };
    return null;
}

async function prepare(file: File) {
    if (file.size > MAX_IMAGE_BYTES) throw new ApiError(422, `"${file.name}" is larger than 10 MB.`);
    const buffer = Buffer.from(await file.arrayBuffer());
    const kind = sniffImage(buffer);
    if (!kind) throw new ApiError(422, `"${file.name}" is not a supported image (JPG, PNG, WebP, GIF or AVIF).`);
    return { buffer, kind };
}

/** Validate every file first, then upload, so one bad file leaves nothing behind. */
export async function uploadImages(files: File[], bucket: string): Promise<string[]> {
    if (files.length > MAX_GALLERY_IMAGES + 1) {
        throw new ApiError(422, `Upload at most ${MAX_GALLERY_IMAGES} gallery images at a time.`);
    }
    const prepared = await Promise.all(files.map(prepare));
    const storage = getSupabase().storage.from(bucket);

    return Promise.all(
        prepared.map(async ({ buffer, kind }) => {
            const path = `${Date.now()}-${randomUUID()}.${kind.ext}`;
            const { error } = await storage.upload(path, buffer, { contentType: kind.mime, upsert: false });
            if (error) throw new Error(`Supabase Storage Error: ${error.message}`);
            return storage.getPublicUrl(path).data.publicUrl;
        }),
    );
}
