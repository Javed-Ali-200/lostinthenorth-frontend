import { Pill } from './ui';

export const name = (text: string) => <span className="font-medium text-dark">{text}</span>;

export const availability = (available: boolean) => (
    <Pill className={available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-700'}>{available ? 'Active' : 'Hidden'}</Pill>
);
