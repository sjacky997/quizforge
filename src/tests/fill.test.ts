import { describe, expect, it } from 'vitest';
import { matchesAcceptedAnswer, normalizeFillAnswer } from '../lib/fill';

describe('fill-answer matching', () => {
  it('normalizes case, quotes, spacing and a trailing semicolon', () => {
    expect(normalizeFillAnswer('  NMAP -sS "10.0.2.15";  ')).toBe('nmap -ss 10.0.2.15');
  });

  it('ignores token order by default', () => {
    expect(matchesAcceptedAnswer(['nmap -sS 10.0.2.15'], '10.0.2.15 "nmap" -sS;')).toBe(true);
  });

  it('requires the exact token order when asked', () => {
    expect(matchesAcceptedAnswer(['nmap -sS 10.0.2.15'], '10.0.2.15 -sS nmap', false)).toBe(false);
    expect(matchesAcceptedAnswer(['nmap -sS 10.0.2.15'], 'NMAP -sS 10.0.2.15', false)).toBe(true);
  });

  it('rejects empty input regardless of accepted answers', () => {
    expect(matchesAcceptedAnswer(['anything'], '   ')).toBe(false);
  });
});
