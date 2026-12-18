import re
from pathlib import Path

from sympy import Eq, I, S, Symbol, linear_eq_to_matrix

input_path = Path(__file__).resolve().parent / "input.txt"
input_text = input_path.read_text(encoding="utf-8")

exact_regex = re.compile(r"(?P<code>[A-Z]+) is at (?P<x>\d+),(?P<y>\d+)")
relative_regex = re.compile(
    r"(?P<code>[A-Z]+) is (?P<dx>[+-]\d+),(?P<dy>[+-]\d+) from (?P<from>[A-Z]+)"
)
between_regex = re.compile(
    r"(?P<code>[A-Z]+) is between (?P<a>[A-Z]+) and (?P<b>[A-Z]+)"
)

symbols: set[Symbol] = set()


def parse_line(line: str) -> Eq:
    match = exact_regex.fullmatch(line)
    if match:
        code = Symbol(match.group("code"))
        x = S(match.group("x"))
        y = S(match.group("y"))

        symbols.add(code)
        return Eq(code, x + y * I)

    match = relative_regex.fullmatch(line)
    if match:
        code = Symbol(match.group("code"))
        dx = S(match.group("dx"))
        dy = S(match.group("dy"))
        from_ = Symbol(match.group("from"))

        symbols.update((code, from_))
        return Eq(code, from_ + dx + dy * I)

    match = between_regex.fullmatch(line)
    if match:
        code = Symbol(match.group("code"))
        a = Symbol(match.group("a"))
        b = Symbol(match.group("b"))

        symbols.update((code, a, b))
        return Eq(code, (a + b) / 2)

    raise ValueError()


input = [parse_line(line) for line in input_text.splitlines()]

# solution, = solve(input, sorted(symbols, key=str), dict=True)
# Solving it algebraically (`solve`) isn't working.
# Let's try solving it as a matrix.

symbols_list = list(symbols)
A, b = linear_eq_to_matrix([eq.lhs - eq.rhs for eq in input], symbols_list)
solution, params = A.gauss_jordan_solve(b)

x = solution[symbols_list.index(Symbol("X"))]
print(",".join(map(str, x.as_real_imag())))
