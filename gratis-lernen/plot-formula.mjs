// Arithmetic only. A formula resolves to numeric operators, approved functions and named slider values.
const functions = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sqrt: Math.sqrt, cbrt: Math.cbrt,
  abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log10, log2: Math.log2,
  floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign,
};
const constants = {pi: Math.PI, e: Math.E, tau: 2 * Math.PI};
const operators = {
  "+": [1,(a,b)=>a+b], "-": [1,(a,b)=>a-b],
  "*": [2,(a,b)=>a*b], "/": [2,(a,b)=>a/b], "%": [2,(a,b)=>a%b],
  "^": [4,(a,b)=>a**b],
};
export const formulaLimit = 120;

export function compileFormula(source, parameters = []) {
  const invalid = () => { throw new RangeError("Invalid mathematical formula"); };
  if (typeof source !== "string" || source.length > formulaLimit) invalid();
  const names = new Set(["x", ...parameters]);
  const tokens = source.match(/[0-9]+(?:\.[0-9]*)?|\.[0-9]+|[a-zA-Z][a-zA-Z0-9]*|[^\s]/gu) || [];
  let at = 0;
  function atom() {
    const token = tokens[at++];
    if (!token) invalid();
    if (token === "-" || token === "+") {
      const term = expression(3);
      return token === "-" ? scope => -term(scope) : term;
    }
    if (token === "(") {
      const term = expression(0);
      if (tokens[at++] !== ")") invalid();
      return term;
    }
    if (/^(?:\d+(?:\.\d*)?|\.\d+)$/u.test(token)) {
      const value = Number(token);
      if (/^[\d.]/u.test(tokens[at] || "")) invalid();
      return () => value;
    }
    if (Object.hasOwn(constants,token)) return () => constants[token];
    if (names.has(token)) return scope => scope[token];
    if (!Object.hasOwn(functions,token) || tokens[at++] !== "(") invalid();
    const arg = expression(0);
    if (tokens[at++] !== ")") invalid();
    return scope => functions[token](arg(scope));
  }
  function expression(minimum) {
    let left = atom();
    while (at < tokens.length) {
      const next = tokens[at];
      const implicit = next === "(" || /^[a-zA-Z0-9.]/u.test(next);
      const op = implicit ? "*" : next;
      if (!Object.hasOwn(operators,op)) break;
      const [priority, action] = operators[op];
      if (priority < minimum) break;
      if (!implicit) at++;
      const right = expression(priority + (op === "^" ? 0 : 1));
      const first = left;
      left = scope => action(first(scope),right(scope));
    }
    return left;
  }
  const calculate = expression(0);
  if (at !== tokens.length) invalid();
  return calculate;
}
