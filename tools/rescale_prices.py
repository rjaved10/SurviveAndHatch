"""PRICE RESCALE that goes with tools/rebalance_pets.py (pets earn ~250x more in mid/late game): every cash price
and cash reward is scaled by a RAMP - x1 at $100 (a brand-new player's first purchases stay the same), rising
log-linearly to x250 at $100,000 and above. The econ sim (tools/econ_sim.luau) then gives the same pace as before
(Shadow in ~23 h). Run once.
python tools/rescale_prices.py [--dry]
"""
import math
import re
import sys

CONFIG = "src/shared/Config.luau"
K_MAX, LO, HI = 250.0, 100.0, 1e5


def scale(c):
    if c <= LO:
        return c
    t = min(1.0, math.log(c / LO) / math.log(HI / LO))
    return c * K_MAX ** t


def nice(x):
    if x < 1000:
        return round(x)
    e = math.floor(math.log10(x)) - 1
    return round(x / 10 ** e) * 10 ** e


def fmt(x):
    x = nice(x)
    if x >= 1e6:
        m = x / 10 ** math.floor(math.log10(x))
        return f"{m:g}e{int(math.floor(math.log10(x)))}"
    return str(int(x))


def table_span(s, marker):
    """(start, end) of the table that starts at the line holding marker"""
    i = s.index(marker)
    j = s.index("{", i)
    depth = 0
    for k in range(j, len(s)):
        if s[k] == "{":
            depth += 1
        elif s[k] == "}":
            depth -= 1
            if depth == 0:
                return i, k
    raise ValueError(marker)


NUM = r"([\d.]+(?:e[+]?\d+)?)"


def rescale_field(s, marker, field, report):
    a, b = table_span(s, marker)
    body = s[a:b]

    def rep(m):
        old = float(m.group(2))
        if old <= 0:
            return m.group(0)
        new = fmt(scale(old))
        report.append(f"  {marker[:28]:28} {field:5} {old:>14,.0f} -> {float(new):>18,.0f}")
        return m.group(1) + new

    body = re.sub(r"(\b" + field + r" = )" + NUM, rep, body)
    return s[:a] + body + s[b:]


def main():
    s = open(CONFIG, encoding="utf8").read()
    rep = []
    s = rescale_field(s, "Config.PenLevels = {", "Cost", rep)
    s = rescale_field(s, "Config.TreadLevels = {", "Cost", rep)
    s = rescale_field(s, "Config.Potions = {", "Cost", rep)
    s = rescale_field(s, "Config.IndexRewards = {", "Cash", rep)
    s = rescale_field(s, "Config.Codes = {", "Coins", rep)
    for marker in ("Config.Weapons = {", "Config.Trails = {", "Config.ProductInfo = {"):
        if marker in s:
            s = rescale_field(s, marker, "Cost" if "ProductInfo" not in marker else "Base", rep)
    # the stage eggs' shop prices
    a, b = table_span(s, "Config.Eggs = {")
    body = s[a:b]

    def egg(m):
        old = float(m.group(2))
        if old <= 0:
            return m.group(0)
        new = fmt(scale(old))
        rep.append(f"  egg price {old:>14,.0f} -> {float(new):>18,.0f}")
        return m.group(1) + new

    body = re.sub(r"(\n\t\tPrice = )" + NUM, egg, body)
    s = s[:a] + body + s[b:]
    # +1 pet slot: the formula goes through the same ramp
    old_fn = "\treturn math.floor(25000 * 4 ^ math.min(n, 10) * 2.5 ^ math.max(0, n - 10))"
    assert s.count(old_fn) == 1
    s = s.replace(old_fn, "\treturn math.floor(Config.CashScale(25000 * 4 ^ math.min(n, 10) * 2.5 ^ math.max(0, n - 10)))")
    marker = "-- +1 PET SLOT (pets panel)"
    s = s.replace(marker, """-- (the price ramp of tools/rescale_prices.py, for prices worked out in code: x1 at $100 .. x250 from $100K)
function Config.CashScale(c)
	if c <= 100 then
		return c
	end
	return c * 250 ^ math.min(1, math.log(c / 100) / math.log(1000))
end
""" + marker, 1)
    print("\n".join(rep))
    if "--dry" not in sys.argv:
        open(CONFIG, "w", encoding="utf8", newline="").write(s)
        print("written")


if __name__ == "__main__":
    main()
