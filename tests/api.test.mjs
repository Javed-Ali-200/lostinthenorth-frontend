// API integration tests. They CREATE AND DELETE data, so they only run against a local
// server that is connected to a disposable, seeded database.
//
//   ALLOW_WRITE_TESTS=1 ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run test:api
//
// Optional: BASE_URL (default http://127.0.0.1:3000)
import assert from 'node:assert/strict';
import { before, describe, test } from 'node:test';

const BASE_URL = process.env.BASE_URL ?? 'http://127.0.0.1:3000';
const { ADMIN_EMAIL, ADMIN_PASSWORD, ALLOW_WRITE_TESTS } = process.env;

if (!['localhost', '127.0.0.1'].includes(new URL(BASE_URL).hostname)) {
    throw new Error('Refusing to run write tests against a non-local server.');
}
if (ALLOW_WRITE_TESTS !== '1' || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set ALLOW_WRITE_TESTS=1 (disposable database only), ADMIN_EMAIL and ADMIN_PASSWORD.');
}

// A distinct client address per group keeps the rate limiter from linking groups or reruns.
const address = () => `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 255)).join('.')}`;

async function call(path, { method = 'GET', body, token, ip = address() } = {}) {
    const headers = { 'x-real-ip': ip };
    if (token) headers.authorization = `Bearer ${token}`;
    const isForm = body instanceof FormData;
    if (body && !isForm) headers['content-type'] = 'application/json';
    const response = await fetch(`${BASE_URL}/api${path}`, {
        method,
        headers,
        body: body && !isForm && typeof body !== 'string' ? JSON.stringify(body) : body,
    });
    return { status: response.status, json: await response.json().catch(() => null), headers: response.headers };
}

const day = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
const guest = { customerName: 'Test Guest', customerEmail: 'guest@example.com', customerPhone: '+92 300 1234567' };

let token;
let refreshToken;
let catalogue;

before(async () => {
    const login = await call('/admin/login', { method: 'POST', body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
    assert.equal(login.status, 200, 'admin login failed');
    ({ token, refreshToken } = login.json.data);
    const [tours, cars, hotels] = await Promise.all(['/tours', '/cars', '/hotels'].map((p) => call(p)));
    catalogue = {
        tour: tours.json.data.find((t) => t.available),
        car: cars.json.data.find((c) => c.available),
        hotel: hotels.json.data.find((h) => h.available),
    };
    assert.ok(catalogue.tour && catalogue.car && catalogue.hotel, 'seed the database first');
});

describe('public catalogue', () => {
    for (const resource of ['tours', 'trekkings', 'hotels', 'cars']) {
        test(`${resource}: list, pagination and unknown id`, async () => {
            const list = await call(`/${resource}`);
            assert.equal(list.status, 200);
            assert.ok(Array.isArray(list.json.data));
            const page = await call(`/${resource}?page=1&limit=1`);
            assert.ok(page.json.data.length <= 1);
            assert.equal(page.json.pagination.limit, 1);
            assert.equal((await call(`/${resource}/does-not-exist`)).status, 404);
        });
    }

    test('security headers are sent', async () => {
        const { headers } = await call('/tours');
        assert.equal(headers.get('x-content-type-options'), 'nosniff');
        assert.equal(headers.get('x-frame-options'), 'DENY');
        assert.equal(headers.get('x-powered-by'), null);
    });
});

describe('authorisation', () => {
    const protectedRoutes = [
        ['GET', '/admin/profile'], ['GET', '/admin/stats'], ['GET', '/bookings/admin'], ['GET', '/custom-trips/admin'],
        ['POST', '/tours'], ['PATCH', '/cars/x'], ['DELETE', '/hotels/x'], ['PATCH', '/bookings/admin/x/status'],
    ];
    for (const [method, path] of protectedRoutes) {
        test(`${method} ${path} rejects anonymous and forged tokens`, async () => {
            assert.equal((await call(path, { method, body: method === 'GET' ? undefined : {} })).status, 401);
            assert.equal((await call(path, { method, token: 'a.b.c', body: method === 'GET' ? undefined : {} })).status, 401);
        });
    }

    test('a refresh token is not accepted as an access token', async () => {
        assert.equal((await call('/admin/profile', { token: refreshToken })).status, 401);
    });

    test('wrong password and unknown e-mail answer the same way', async () => {
        const a = await call('/admin/login', { method: 'POST', body: { email: ADMIN_EMAIL, password: 'wrong-password' } });
        const b = await call('/admin/login', { method: 'POST', body: { email: 'nobody@example.com', password: 'wrong-password' } });
        assert.equal(a.status, 401);
        assert.deepEqual([b.status, b.json.message], [a.status, a.json.message]);
    });

    test('login is rate limited', async () => {
        const ip = address();
        let last;
        for (let i = 0; i < 11; i++) last = await call('/admin/login', { method: 'POST', ip, body: { email: 'nobody@example.com', password: 'wrong-password' } });
        assert.equal(last.status, 429);
    });

    test('refresh rotates the token and logout revokes it', async () => {
        const login = await call('/admin/login', { method: 'POST', body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
        const first = login.json.data.refreshToken;
        const renewed = await call('/admin/refresh', { method: 'POST', body: { refreshToken: first } });
        assert.equal(renewed.status, 200);
        assert.equal((await call('/admin/refresh', { method: 'POST', body: { refreshToken: first } })).status, 401, 'old token reused');
        const second = renewed.json.data.refreshToken;
        assert.equal((await call('/admin/logout', { method: 'POST', body: { refreshToken: second } })).status, 200);
        assert.equal((await call('/admin/refresh', { method: 'POST', body: { refreshToken: second } })).status, 401, 'revoked token reused');
        token = renewed.json.data.token;
    });
});

describe('bookings', () => {
    const book = (overrides, ip) => call('/bookings', {
        method: 'POST', ip,
        body: { ...guest, serviceType: 'TOUR', serviceId: catalogue.tour.id, startDate: day(10), endDate: day(14), numberOfPeople: 2, ...overrides },
    });

    test('price is calculated on the server', async () => {
        const result = await book({ totalPrice: 1, status: 'CONFIRMED' });
        assert.equal(result.status, 201, JSON.stringify(result.json));
        assert.equal(result.json.data.totalPrice, catalogue.tour.price * 2);
        assert.equal(result.json.data.status, 'PENDING');
    });

    test('car add-ons and tax are applied', async () => {
        const result = await book({ serviceType: 'CAR', serviceId: catalogue.car.id, startDate: day(10), endDate: day(12), addOns: ['gps'], numberOfPeople: 1 });
        assert.equal(result.status, 201, JSON.stringify(result.json));
        assert.equal(result.json.data.totalPrice, Math.round((catalogue.car.pricePerDay + 250) * 2 * 1.12));
    });

    test('invalid input is rejected', async () => {
        assert.equal((await book({ customerEmail: 'nope' })).status, 422);
        assert.equal((await book({ startDate: day(-5), endDate: day(-2) })).status, 400);
        assert.equal((await book({ startDate: day(5), endDate: day(5) })).status, 400);
        assert.equal((await book({ numberOfPeople: -3 })).status, 422);
        assert.equal((await book({ numberOfPeople: catalogue.tour.maxGroupSize + 1 > 50 ? 51 : catalogue.tour.maxGroupSize + 1 })).status >= 400, true);
        assert.equal((await book({ serviceId: 'missing' })).status, 404);
        assert.equal((await call('/bookings', { method: 'POST', body: '{not json' })).status, 400);
    });

    test('concurrent bookings receive unique numbers', async () => {
        const results = await Promise.all(Array.from({ length: 6 }, () => book({})));
        assert.deepEqual(results.map((r) => r.status), Array(6).fill(201));
        assert.equal(new Set(results.map((r) => r.json.data.bookingNumber)).size, 6);
    });

    test('tracking needs the matching e-mail and hides nothing it should not', async () => {
        const { json } = await book({});
        const reference = json.data.bookingNumber;
        const found = await call(`/bookings/track?bookingNumber=${reference.toLowerCase()}&email=GUEST@example.com`);
        assert.equal(found.status, 200);
        assert.equal(found.json.data.bookingNumber, reference);
        assert.equal((await call(`/bookings/track?bookingNumber=${reference}&email=other@example.com`)).status, 404);
        assert.equal((await call('/bookings/track')).status, 400);
    });

    test('admin can list, filter and update a booking', async () => {
        const { json } = await book({});
        const update = await call(`/bookings/admin/${json.data.id}/status`, { method: 'PATCH', token, body: { status: 'CONFIRMED' } });
        assert.equal(update.status, 200);
        const confirmed = await call('/bookings/admin?status=CONFIRMED', { token });
        assert.ok(confirmed.json.data.some((b) => b.id === json.data.id));
        assert.ok(confirmed.json.data.every((b) => b.status === 'CONFIRMED'));
        assert.equal((await call('/bookings/admin?status=BOGUS', { token })).status, 422);
        assert.equal((await call(`/bookings/admin/${json.data.id}/status`, { method: 'PATCH', token, body: { status: 'BOGUS' } })).status, 422);
        assert.equal((await call('/bookings/admin/missing/status', { method: 'PATCH', token, body: { status: 'CONFIRMED' } })).status, 404);
    });
});

describe('custom trips', () => {
    const request = (extra = {}) => {
        const form = new FormData();
        Object.entries({ ...guest, destination: 'Hunza', days: '4', numberOfPeople: '2', activities: 'Hiking and photography', ...extra })
            .forEach(([k, v]) => form.append(k, v));
        return form;
    };

    test('creates a request and ignores client-set price and status', async () => {
        const result = await call('/custom-trips', { method: 'POST', body: request({ totalPrice: '999', status: 'APPROVED' }) });
        assert.equal(result.status, 201, JSON.stringify(result.json));
        assert.equal(result.json.data.totalPrice, 0);
        assert.equal(result.json.data.status, 'PENDING');
    });

    test('rejects a file that only pretends to be an image', async () => {
        const form = request();
        form.append('image', new Blob(['<script>alert(1)</script>'], { type: 'image/png' }), 'x.png');
        assert.equal((await call('/custom-trips', { method: 'POST', body: form })).status, 422);
    });
});

describe('catalogue administration', () => {
    test('create, read, update and delete a tour; lists keep commas', async () => {
        const created = await call('/tours', {
            method: 'POST', token,
            body: { title: 'API test tour', description: 'Created by the test suite.', price: 1000, duration: 2, location: 'Nowhere', included: ['Meals, all of them', 'Guide'] },
        });
        assert.equal(created.status, 201, JSON.stringify(created.json));
        const { id } = created.json.data;
        try {
            assert.deepEqual(created.json.data.included, ['Meals, all of them', 'Guide']);
            const form = new FormData();
            form.append('price', '1500');
            form.append('available', 'false');
            const updated = await call(`/tours/${id}`, { method: 'PATCH', token, body: form });
            assert.equal(updated.status, 200, JSON.stringify(updated.json));
            assert.deepEqual([updated.json.data.price, updated.json.data.available, updated.json.data.title], [1500, false, 'API test tour']);
            assert.equal((await call(`/tours/${id}`, { method: 'PATCH', token, body: { price: -1 } })).status, 422);
        } finally {
            assert.equal((await call(`/tours/${id}`, { method: 'DELETE', token })).status, 200);
        }
        assert.equal((await call(`/tours/${id}`)).status, 404);
    });

    test('validation errors name the field', async () => {
        const result = await call('/hotels', { method: 'POST', token, body: {} });
        assert.equal(result.status, 422);
        assert.ok(result.json.errors.some((e) => e.field === 'body.name'));
    });

    test('dashboard statistics', async () => {
        const result = await call('/admin/stats', { token });
        assert.equal(result.status, 200);
        for (const key of ['tours', 'trekkings', 'hotels', 'cars', 'bookings', 'pendingBookings', 'customTrips']) {
            assert.equal(typeof result.json.data[key], 'number', key);
        }
    });
});
