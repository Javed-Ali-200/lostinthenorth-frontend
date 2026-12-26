'use client';

import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/errors';

/** Loads data for an admin screen. `fetcher` must be stable (module level or memoised). */
export function useAdminData<T>(fetcher: () => Promise<T>) {
    const [state, setState] = useState<{ data?: T; error: string; source?: () => Promise<T> }>({ error: '' });
    const [version, setVersion] = useState(0);

    useEffect(() => {
        let active = true;
        fetcher()
            .then((data) => active && setState({ data, error: '', source: fetcher }))
            .catch((err) => active && setState({ error: getErrorMessage(err, 'Could not load this data.'), source: fetcher }));
        return () => { active = false; };
    }, [fetcher, version]);

    const reload = useCallback(() => setVersion((v) => v + 1), []);
    const current = state.source === fetcher;
    return { data: current ? state.data : undefined, error: current ? state.error : '', loading: !current, reload };
}
