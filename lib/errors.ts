/** An error whose message is safe to show to API clients. */
export class ApiError extends Error {
    constructor(
        public readonly status: number,
        message: string,
        public readonly errors: unknown = null,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}
