// Which network addresses garnish may fetch from when the address came from a page or a caller.

/** Whether the text is an IPv6 address's shape: hex groups and colons, perhaps ending in a dotted IPv4. Pure. */
const isIPv6 = (text: string): boolean => text.includes(":") && /^[0-9a-f:]+(?:\d+\.\d+\.\d+\.\d+)?$/i.test(text);

/** An IPv4 address as its four octets, or null when it is not one. */
function octets(address: string): number[] | null {
  const parts = address.split(".");
  if (parts.length !== 4) return null;
  const numbers = parts.map(Number);
  return numbers.every((n, i) => /^\d{1,3}$/.test(parts[i]!) && n <= 255) ? numbers : null;
}

/** Whether the text is itself a network address, not a name to look up. Pure. */
export const isAddress = (text: string): boolean => octets(text) !== null || isIPv6(text);

/**
 * Whether an address is one garnish must not fetch from when somebody outside
 * chose the address: this machine (loopback, unspecified), the local network
 * (private, link-local, carrier NAT, unique-local) or multicast and reserved
 * space. An IPv4 address wrapped in IPv6 is judged as itself, or refused when
 * it is written in hex. Pure.
 */
export function isInternalAddress(address: string): boolean {
  const lower = address
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/%.*$/, "");
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(lower);
  const v4 = octets(mapped ? mapped[1]! : lower);
  if (v4 !== null) {
    const [a, b] = v4 as [number, number, number, number];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 192 && b === 0 && v4[2] === 0) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  if (!isIPv6(lower)) return true; // not an address at all: refuse rather than guess
  if (lower === "::" || lower === "::1") return true;
  const head = Number.parseInt(lower.split(":")[0] || "0", 16);
  return (
    (head & 0xfe00) === 0xfc00 || // unique-local fc00::/7
    (head & 0xffc0) === 0xfe80 || // link-local fe80::/10
    (head & 0xff00) === 0xff00 || // multicast ff00::/8
    lower.startsWith("::ffff:") || // a mapped address in hex form
    lower.startsWith("64:ff9b:") // NAT64, which can reach IPv4 private space
  );
}
