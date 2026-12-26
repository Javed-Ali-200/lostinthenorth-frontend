interface ApiErrorBody {
    message?: string;
    errors?: { message?: string }[];
}

/** The most specific message the API sent, otherwise `fallback`. */
export function getErrorMessage(error: unknown, fallback: string): string {
    const body = (error as { response?: { data?: ApiErrorBody } })?.response?.data;
    return body?.errors?.[0]?.message ?? body?.message ?? fallback;
}
