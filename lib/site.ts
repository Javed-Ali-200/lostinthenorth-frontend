export const SITE = {
    name: 'The Lost in the North',
    email: 'lostinthenorth22@gmail.com',
    phone: '+92 344 3845506',
    phoneHref: 'tel:+923443845506',
    whatsappNumber: '923443845506',
    location: 'Gilgit-Baltistan, Pakistan',
};

/** Add profile URLs here; a social icon is shown only for entries with a URL. */
export const SOCIAL_LINKS: Partial<Record<'facebook' | 'instagram' | 'youtube' | 'twitter', string>> = {};

export const whatsappUrl = (message: string) =>
    `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const mailtoUrl = (subject: string, body = '') =>
    `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
