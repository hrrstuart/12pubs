// Keeping trolls and scripts from knocking the server over or barging into other people's nights.
// All in memory, nothing stored: counts per IP address (or per connection) that reset after a few minutes.
// The numbers are generous on purpose: a whole group on pub Wi-Fi, or on the same mobile network, can share one IP.

import { BlockList, isIP } from "node:net";

// Cloudflare's addresses (https://www.cloudflare.com/ips, last changed Sep 2023). If Cloudflare is in front,
// every visitor arrives from one of these, and the visitor's real address is in CF-Connecting-IP.
const CLOUDFLARE = new BlockList();
for (const c of ["173.245.48.0/20", "103.21.244.0/22", "103.22.200.0/22", "103.31.4.0/22", "141.101.64.0/18", "108.162.192.0/18", "190.93.240.0/20", "188.114.96.0/20",
  "197.234.240.0/22", "198.41.128.0/17", "162.158.0.0/15", "104.16.0.0/13", "104.24.0.0/14", "172.64.0.0/13", "131.0.72.0/22"]) { const [ip, bits] = c.split("/"); CLOUDFLARE.addSubnet(ip, +bits, "ipv4"); }
for (const c of ["2400:cb00::/32", "2606:4700::/32", "2803:f800::/32", "2405:b500::/32", "2405:8100::/32", "2a06:98c0::/29", "2c0f:f248::/32"]) { const [ip, bits] = c.split("/"); CLOUDFLARE.addSubnet(ip, +bits, "ipv6"); }
export function isCloudflare(ip) {
  const a = String(ip || "").replace(/^::ffff:/, ""), v = isIP(a);
  return v ? CLOUDFLARE.check(a, v === 4 ? "ipv4" : "ipv6") : false;
}

// Where a connection really comes from. The app sits behind Caddy (and maybe Cloudflare), so the socket's own
// address is localhost; the real one is in a header. Headers are only believed when the request came through Caddy,
// and Cloudflare's header only when Caddy saw it arrive from Cloudflare, so nobody can type a fake one.
const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
export function clientIp(address, headers = {}) {
  const addr = String(address || "");
  if (!LOOPBACK.has(addr)) return addr; // straight to the app (dev, or a misconfigured server)
  const xff = String(headers["x-forwarded-for"] || "").split(",").map((s) => s.trim()).filter(Boolean);
  const seen = xff.length ? xff[xff.length - 1] : addr; // Caddy adds the address it actually saw, last
  const cf = String(headers["cf-connecting-ip"] || "").trim();
  return cf && isIP(cf) && isCloudflare(seen) ? cf : seen;
}

// "At most max times per window" for any key. Fixed windows: simple and cheap.
export class Windows {
  constructor() { this.m = new Map(); this.sweeper = setInterval(() => this.sweep(), 60_000); this.sweeper.unref?.(); }
  hit(key, max, windowMs, now = Date.now()) {
    let e = this.m.get(key);
    if (!e || now >= e.reset) { e = { n: 0, reset: now + windowMs }; this.m.set(key, e); }
    e.n++;
    return e.n <= max;
  }
  sweep(now = Date.now()) { for (const [k, e] of this.m) if (now >= e.reset) this.m.delete(k); }
}

// A small bucket per connection: bursts are fine (tapping about quickly), a flood isn't.
export class Bucket {
  constructor(perSecond, burst) { this.rate = perSecond; this.burst = burst; this.tokens = burst; this.at = Date.now(); }
  take(now = Date.now()) {
    this.tokens = Math.min(this.burst, this.tokens + ((now - this.at) / 1000) * this.rate);
    this.at = now;
    if (this.tokens < 1) return false;
    this.tokens--;
    return true;
  }
}

// The limits, in one place
export const LIMITS = {
  connectionsPerIp: 100, // open at once
  connectsPerIpPerMin: 120, // new connections
  createsPerIp: [10, 10 * 60_000], // new rooms
  maxRooms: 2000, // on the server at once; a busy Saturday is maybe a few dozen
  createsPerMin: 120, // new rooms, everyone together
  badCodesPerIp: [30, 10 * 60_000], // joins with a code that doesn't exist (stops guessing codes)
  joinsPerIp: [200, 10 * 60_000],
  selfJoinsPerIp: [20, 10 * 60_000], // adding yourself to a room
  takeoversPerIp: [20, 10 * 60_000],
  actionsPerSecond: 10, actionsBurst: 30, // per connection
  statsLoginsPerIp: [20, 10 * 60_000],
};
