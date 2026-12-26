// react-hook-form rules mirroring the API validation in lib/validation/schemas.ts.
export const nameRules = {
    required: 'Enter your full name',
    validate: (v: string) => v.trim().length >= 2 || 'Enter your full name',
};

export const emailRules = {
    required: 'Enter your email address',
    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: 'Enter a valid email address' },
};

export const phoneRules = {
    required: 'Enter your phone number',
    pattern: { value: /^\+?[\d\s()-]{7,20}$/, message: 'Enter a valid phone number' },
};
