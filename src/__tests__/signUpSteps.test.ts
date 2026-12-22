/**
 * Creating an account (owner's request, 22 December 2026): the address first, then its code, and
 * only then the name and the password. And a login server that answered "I could not send the
 * code" is never called "no internet".
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LocalBackend } from '../backend/local';
import { SupabaseBackend, sendFailed } from '../backend/supabase';

const expectCode = async (p: Promise<unknown>, c: string) => {
  await expect(p).rejects.toMatchObject({ code: c });
};

beforeEach(async () => {
  await AsyncStorage.clear();
});

describe('sign-up in three pages (demo server)', () => {
  it('address → code → name and password', async () => {
    const api = new LocalBackend();
    const sent = await api.startSignUp({ role: 'pro', email: 'Lea@Example.com' });
    expect(sent.sentTo).toBe('lea@example.com');
    // Nothing opens before the code.
    expect(await api.currentAccount()).toBeNull();
    await expectCode(api.verifyCode({ email: 'lea@example.com' }, '000000'), 'code_invalid');
    const acc = await api.verifyCode({ email: 'lea@example.com' }, sent.demoCode!);
    expect(acc).toMatchObject({ role: 'pro', verified: true, displayName: '', unfinished: true });
    await expectCode(api.finishSignUp({ displayName: 'Léa', password: 'short' }), 'weak_password');
    const done = await api.finishSignUp({ displayName: ' Léa ', password: 'secret123' });
    expect(done).toMatchObject({ displayName: 'Léa', email: 'lea@example.com' });
    expect(done.unfinished).toBeUndefined();
    await api.signOut();
    await expect(api.signIn({ email: 'lea@example.com', password: 'secret123' })).resolves.toMatchObject({ displayName: 'Léa' });
  });

  it('left after the code: still unfinished at the next start, and no password opens it meanwhile', async () => {
    const api = new LocalBackend();
    const sent = await api.startSignUp({ role: 'parent', email: 'rita@example.com' });
    await api.verifyCode({ email: 'rita@example.com' }, sent.demoCode!);
    expect((await api.currentAccount())?.unfinished).toBe(true);
    await api.signOut();
    await expectCode(api.signIn({ email: 'rita@example.com', password: '' }), 'wrong_credentials');
    // The address is taken: the person is sent to "sign in" (then "forgot password").
    await expectCode(api.startSignUp({ role: 'parent', email: 'rita@example.com' }), 'account_exists');
  });

  it('an address is needed', async () => {
    await expectCode(new LocalBackend().startSignUp({ role: 'parent', email: '  ' }), 'missing_contact');
  });
});

describe('a code that could not be sent is not "no internet"', () => {
  const answering = (fetch_: typeof fetch) => new SupabaseBackend('https://abcdefgh.supabase.co', 'public-key', { storageKey: `sb-signup-${Math.random()}`, fetch: fetch_ });
  const status = (n: number, body: object) => (async () => new Response(JSON.stringify(body), { status: n, headers: { 'Content-Type': 'application/json' } })) as typeof fetch;

  it('the server gave up waiting for its mail service (504), or its e-mail could not leave (500)', async () => {
    await expectCode(answering(status(504, { message: 'Processing this request timed out' })).startSignUp({ role: 'parent', email: 'a@b.co' }), 'send_failed');
    await expectCode(answering(status(500, { code: 500, msg: 'Error sending confirmation email' })).startSignUp({ role: 'parent', email: 'a@b.co' }), 'send_failed');
    await expectCode(answering(status(504, { message: 'x' })).resendCode({ email: 'a@b.co' }), 'send_failed');
    await expectCode(answering(status(500, { msg: 'Error sending recovery email' })).requestPasswordReset({ email: 'a@b.co' }), 'send_failed');
  });

  it('a request that could not leave the device is still "no internet"', async () => {
    const down = (async () => {
      throw new TypeError('Failed to fetch');
    }) as typeof fetch;
    await expectCode(answering(down).startSignUp({ role: 'parent', email: 'a@b.co' }), 'offline');
  });

  it('the server’s other answers keep their meaning', async () => {
    await expectCode(answering(status(429, { code: 'over_email_send_rate_limit', msg: 'email rate limit exceeded' })).startSignUp({ role: 'parent', email: 'a@b.co' }), 'too_many');
    // An address already in use comes back without identities.
    await expectCode(answering(status(200, { id: 'u1', aud: 'authenticated', email: 'a@b.co', identities: [] })).startSignUp({ role: 'parent', email: 'a@b.co' }), 'account_exists');
    expect(sendFailed({ status: 422, message: 'Password should be at least 8 characters' })).toBe(false);
    expect(sendFailed(null)).toBe(false);
  });

  it('the first page creates the account with a password nobody knows, marked as unfinished', async () => {
    let body: { password?: string; data?: Record<string, string> } = {};
    const api = answering((async (_u: unknown, init?: RequestInit) => {
      body = JSON.parse(String(init?.body ?? '{}'));
      return new Response(JSON.stringify({ id: 'u1', aud: 'authenticated', email: 'a@b.co', identities: [{ id: 'i1' }] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }) as typeof fetch);
    await expect(api.startSignUp({ role: 'pro', email: 'A@b.co' })).resolves.toEqual({ sentTo: 'a@b.co', signedIn: false });
    expect(body.data).toEqual({ role: 'pro', display_name: '', setup: 'pending' });
    expect(body.password!.length).toBeGreaterThan(40);
  });
});
