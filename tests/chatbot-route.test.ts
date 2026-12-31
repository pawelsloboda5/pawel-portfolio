/** The assistant's route: who may call it, how much it will send, and what it does past its limits. */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Route = (context: { request: Request; clientAddress: string }) => Promise<Response>;

const SITE = 'https://pawelbuilds.com/api/chatbot';

const ask = (body: unknown, headers: Record<string, string> = {}) =>
  new Request(SITE, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://pawelbuilds.com', ...headers },
    body: JSON.stringify(body)
  });

const modelSays = (text: string) =>
  vi.fn(async () => new Response(JSON.stringify({ output_text: text }), { status: 200 }));

/** A fresh copy of the route, so one test's counted calls don't spill into the next. */
async function load(): Promise<Route> {
  vi.resetModules();
  const module = await import('../src/pages/api/chatbot');
  return module.POST as unknown as Route;
}

beforeEach(() => {
  vi.stubEnv('OPENAI_API_KEY', 'test-key-not-real');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('POST /api/chatbot', () => {
  it('refuses a call from another site', async () => {
    const fetchMock = modelSays('hi');
    vi.stubGlobal('fetch', fetchMock);
    const post = await load();
    const response = await post({ request: ask({ message: 'hello' }, { origin: 'https://example.com' }), clientAddress: '1.1.1.1' });
    expect(response.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('refuses an empty message', async () => {
    const post = await load();
    const response = await post({ request: ask({ message: '   ' }), clientAddress: '1.1.1.1' });
    expect(response.status).toBe(400);
  });

  it('answers from the notes, and says so, when there is no key', async () => {
    vi.stubEnv('OPENAI_API_KEY', '');
    const fetchMock = modelSays('hi');
    vi.stubGlobal('fetch', fetchMock);
    const post = await load();
    const response = await post({ request: ask({ message: 'Where have you worked?' }), clientAddress: '1.1.1.1' });
    const body = await response.json();
    expect(body.source).toBe('notes');
    expect(body.reason).toBe('unavailable');
    expect(body.text).toContain('ChainIT');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('answers from the notes when the model call fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('no', { status: 500 })));
    const post = await load();
    const body = await (await post({ request: ask({ message: 'How can I contact you?' }), clientAddress: '1.1.1.1' })).json();
    expect(body).toMatchObject({ source: 'notes', reason: 'unavailable' });
    expect(body.text).toContain('pawelsloboda5@gmail.com');
  });

  it('caps what it sends: message length, history length and reply size', async () => {
    const fetchMock = modelSays('A model answer.');
    vi.stubGlobal('fetch', fetchMock);
    const post = await load();
    const history = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? 'bot' : 'user', content: 'x'.repeat(5000) }));
    const response = await post({ request: ask({ message: 'q'.repeat(3000), history }), clientAddress: '1.1.1.1' });
    expect(await response.json()).toEqual({ text: 'A model answer.', source: 'model' });

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, { body: string }];
    const sent = JSON.parse(init.body);
    expect(sent.max_output_tokens).toBe(500);
    // The system turn, twelve turns of history, and the question.
    expect(sent.input).toHaveLength(14);
    expect(sent.input.at(-1).content[0].text).toHaveLength(500);
    for (const turn of sent.input.slice(1, -1)) expect(turn.content[0].text.length).toBeLessThanOrEqual(1000);
  });

  it('stops calling the model for one address after eight questions in ten minutes', async () => {
    const fetchMock = modelSays('A model answer.');
    vi.stubGlobal('fetch', fetchMock);
    const post = await load();
    const sources: string[] = [];
    for (let i = 0; i < 10; i += 1) {
      const body = await (await post({ request: ask({ message: 'What have you built?' }), clientAddress: '2.2.2.2' })).json();
      sources.push(body.reason ?? body.source);
    }
    expect(sources).toEqual([...Array(8).fill('model'), 'limit', 'limit']);
    expect(fetchMock).toHaveBeenCalledTimes(8);

    // Another address is still served.
    const other = await (await post({ request: ask({ message: 'What have you built?' }), clientAddress: '3.3.3.3' })).json();
    expect(other.source).toBe('model');
  });

  it('stops calling the model for everyone after sixty questions in an hour', async () => {
    const fetchMock = modelSays('A model answer.');
    vi.stubGlobal('fetch', fetchMock);
    const post = await load();
    let last = { source: '', reason: '' };
    for (let i = 0; i < 61; i += 1) {
      last = await (await post({ request: ask({ message: 'What have you built?' }), clientAddress: `10.0.0.${i}` })).json();
    }
    expect(last).toMatchObject({ source: 'notes', reason: 'limit' });
    expect(fetchMock).toHaveBeenCalledTimes(60);
  });

  it('never puts the key in a reply', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('test-key-not-real leaked in an error'); }));
    const post = await load();
    const response = await post({ request: ask({ message: 'hello' }), clientAddress: '1.1.1.1' });
    expect(await response.text()).not.toContain('test-key-not-real');
  });
});
