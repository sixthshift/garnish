import { describe, expect, test } from "vitest";
import { isInternalAddress } from "../../src/lib/addresses";

describe("isInternalAddress", () => {
  test.each([
    "127.0.0.1",
    "10.0.0.8",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.0.1",
    "169.254.169.254",
    "100.64.0.1",
    "0.0.0.0",
    "224.0.0.1",
    "::1",
    "::",
    "fe80::1",
    "fd12:3456::1",
    "fc00::1",
    "::ffff:127.0.0.1",
    "::ffff:7f00:1",
    "::FFFF:C0A8:0114",
    "64:ff9b::7f00:1",
    "not-an-address",
  ])("refuses %s", (address) => {
    expect(isInternalAddress(address)).toBe(true);
  });

  test.each(["93.184.215.14", "172.32.0.1", "8.8.8.8", "2606:4700:4700::1111", "::ffff:8.8.8.8"])("allows %s", (address) => {
    expect(isInternalAddress(address)).toBe(false);
  });
});
