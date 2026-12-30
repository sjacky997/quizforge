/**
 * Fill-answer matching follows the rules of the original question bank:
 * case, quote marks, repeated whitespace and a trailing semicolon are ignored.
 * Optionally, token order is ignored too (for example "nmap -sS host" vs
 * "nmap host -sS").
 */
export function normalizeFillAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/[“”"'‘’`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/;+$/, '');
}

function sortedTokens(value: string): string {
  return value.split(' ').filter(Boolean).sort().join(' ');
}

export function matchesAcceptedAnswer(
  acceptedAnswers: string[],
  value: string,
  ignoreTokenOrder = true,
): boolean {
  const normalizedValue = normalizeFillAnswer(value);
  if (!normalizedValue) return false;

  return acceptedAnswers.some(answer => {
    const normalizedAnswer = normalizeFillAnswer(answer);
    if (normalizedAnswer === normalizedValue) return true;
    if (!ignoreTokenOrder) return false;
    return sortedTokens(normalizedAnswer) === sortedTokens(normalizedValue);
  });
}
