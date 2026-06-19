import { describe, expect, it } from 'vitest';
import { parseSessionIndexJsonl, renameSessionIndexJsonl, resolveCodexHome, serializeSessionIndexJsonl } from './sessionIndex';

describe('Codex session index', () => {
  it('parses session index jsonl entries', () => {
    const entries = parseSessionIndexJsonl(
      [
        '{"id":"a","thread_name":"First chat","updated_at":"2026-01-01T00:00:00Z"}',
        '{"ignored":true}',
        '{"id":"b","thread_name":"Second chat"}'
      ].join('\n')
    );

    expect(entries).toEqual([
      { id: 'a', threadName: 'First chat', updatedAt: '2026-01-01T00:00:00Z' },
      { id: 'b', threadName: 'Second chat', updatedAt: '' }
    ]);
  });

  it('serializes using Codex thread_name field', () => {
    expect(
      serializeSessionIndexJsonl([{ id: 'a', threadName: 'Renamed', updatedAt: '2026-01-01T00:00:00Z' }])
    ).toBe('{"id":"a","thread_name":"Renamed","updated_at":"2026-01-01T00:00:00Z"}\n');
  });

  it('renames one session while preserving unknown fields', () => {
    const text = [
      '{"id":"a","thread_name":"Old","updated_at":"2026-01-01T00:00:00Z","extra":true}',
      '{"id":"b","thread_name":"Other","updated_at":"2026-01-02T00:00:00Z"}'
    ].join('\n');

    expect(renameSessionIndexJsonl(text, 'a', ' New title ')).toBe(
      [
        '{"id":"a","thread_name":"New title","updated_at":"2026-01-01T00:00:00Z","extra":true}',
        '{"id":"b","thread_name":"Other","updated_at":"2026-01-02T00:00:00Z"}',
        ''
      ].join('\n')
    );
  });

  it('resolves configured and env Codex home paths', () => {
    expect(resolveCodexHome('/tmp/codex', {})).toBe('/tmp/codex');
    expect(resolveCodexHome('', { CODEX_HOME: '/env/codex' })).toBe('/env/codex');
  });
});
