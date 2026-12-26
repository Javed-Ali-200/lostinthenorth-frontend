'use client';

import { useState } from 'react';
import { Edit2, Loader2, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { LoadError, PageTitle, Spinner, TableCard } from './ui';
import ResourceForm, { type FieldSpec } from './ResourceForm';
import { useAdminData } from '@/hooks/useAdminData';
import { getErrorMessage } from '@/services/errors';

export interface ResourceConfig<T> {
    title: string;
    /** Lower-case singular, e.g. "tour". */
    noun: string;
    list: () => Promise<T[]>;
    create: (data: FormData) => Promise<unknown>;
    update: (id: string, data: FormData) => Promise<unknown>;
    remove: (id: string) => Promise<unknown>;
    nameOf: (item: T) => string;
    columns: { header: string; cell: (item: T) => React.ReactNode }[];
    fields: FieldSpec[];
    posterUpload?: boolean;
}

/** List, create, edit and delete screen shared by every catalogue type. */
export default function ResourceManager<T extends { id: string }>({ config }: { config: ResourceConfig<T> }) {
    const { data: items, error, loading, reload } = useAdminData(config.list);
    const [editing, setEditing] = useState<T | 'new' | null>(null);
    const [deleting, setDeleting] = useState<string | null>(null);

    const remove = async (item: T) => {
        if (!confirm(`Delete "${config.nameOf(item)}"? This cannot be undone.`)) return;
        setDeleting(item.id);
        try {
            await config.remove(item.id);
            toast.success(`Deleted ${config.nameOf(item)}`);
            reload();
        } catch (err) {
            toast.error(getErrorMessage(err, 'Delete failed. The item may still have bookings.'));
        } finally {
            setDeleting(null);
        }
    };

    return (
        <div>
            <PageTitle title={config.title} subtitle={items ? `${items.length} total` : undefined}>
                <button type="button" onClick={() => setEditing('new')} className="btn btn-primary btn-sm">
                    <Plus size={16} aria-hidden /> Add {config.noun}
                </button>
            </PageTitle>

            {loading ? <Spinner /> : error || !items ? <LoadError message={error} onRetry={reload} /> : (
                <TableCard headers={[...config.columns.map((c) => c.header), 'Actions']} isEmpty={items.length === 0} empty={`Nothing here yet. Add your first ${config.noun}.`}>
                    {items.map((item) => (
                        <tr key={item.id} className="hover:bg-surface">
                            {config.columns.map((c) => <td key={c.header} className="px-4 py-3.5">{c.cell(item)}</td>)}
                            <td className="px-4 py-3.5">
                                <div className="flex gap-1">
                                    <button type="button" onClick={() => setEditing(item)} aria-label={`Edit ${config.nameOf(item)}`} className="rounded-lg p-2 hover:bg-surface-alt">
                                        <Edit2 size={15} />
                                    </button>
                                    <button type="button" onClick={() => remove(item)} disabled={deleting === item.id} aria-label={`Delete ${config.nameOf(item)}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-40">
                                        {deleting === item.id ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </TableCard>
            )}

            {editing && (
                <ResourceForm
                    title={editing === 'new' ? `New ${config.noun}` : `Edit ${config.noun}`}
                    item={editing === 'new' ? null : editing}
                    fields={config.fields}
                    posterUpload={config.posterUpload}
                    onSubmit={(data) => (editing === 'new' ? config.create(data) : config.update(editing.id, data))}
                    onSaved={() => { setEditing(null); reload(); }}
                    onClose={() => setEditing(null)}
                />
            )}
        </div>
    );
}
