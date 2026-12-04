// Executable teaching implementation. No wallet, files, or network effects.
export const MAX = (1n << 64n) - 1n;

export function parseU64(text) {
  if (typeof text !== 'string' || text.length === 0 || text.length > 20 ||
      /[^0-9]/u.test(text) || (text.length > 1 && text[0] === '0')) {
    throw new RangeError('INVALID_INPUT');
  }
  const value = BigInt(text);
  if (value > MAX) throw new RangeError('INVALID_INPUT');
  return value;
}

export function transfer(a, b, amount) {
  // The text boundary is separate; this function accepts only bounded BigInts.
  if ([a, b, amount].some(v => typeof v !== 'bigint' || v < 0n || v > MAX)) {
    throw new RangeError('INVALID_INPUT');
  }
  if (amount > a || amount > MAX - b) {
    return { accepted: false, a, b };
  }
  return { accepted: true, a: a - amount, b: b + amount };
}

export function evaluateArguments(args) {
  if (args.length !== 3) return { exit: 2, stdout: 'INVALID_INPUT' };
  let values;
  try {
    values = args.map(parseU64);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    return { exit: 2, stdout: 'INVALID_INPUT' };
  }
  const result = transfer(...values);
  return {
    exit: 0,
    stdout: `${result.accepted ? 'ACCEPTED' : 'REJECTED'} ${result.a} ${result.b}`,
  };
}
