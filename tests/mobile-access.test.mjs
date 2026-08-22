import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import viteConfig from "../vite.config.mjs";
import { getLanAddresses, getMobileUrls, MOBILE_PORT } from "../scripts/dev-mobile.mjs";

test("mobile launcher exposes deterministic LAN URLs and ignores loopback", () => {
  const interfaces = {
    lo0: [{ address: "127.0.0.1", family: "IPv4", internal: true }],
    en0: [{ address: "192.168.1.44", family: "IPv4", internal: false }],
    bridge0: [
      { address: "10.0.0.8", family: 4, internal: false },
      { address: "fe80::1234", family: "IPv6", internal: false },
    ],
  };

  const addresses = getLanAddresses(interfaces);
  assert.deepEqual(addresses, ["10.0.0.8", "192.168.1.44"]);
  assert.deepEqual(getMobileUrls(addresses), [
    `http://10.0.0.8:${MOBILE_PORT}`,
    `http://192.168.1.44:${MOBILE_PORT}`,
  ]);
});

test("Vite binds to every LAN interface on the documented mobile port", () => {
  assert.equal(viteConfig.server.host, "0.0.0.0");
  assert.equal(viteConfig.server.port, MOBILE_PORT);
  assert.equal(viteConfig.server.strictPort, true);
});

test("mobile document and responsive stylesheet keep the phone contract", async () => {
  const [html, css] = await Promise.all([
    readFile(new URL("../index.html", import.meta.url), "utf8"),
    readFile(new URL("../src/styles.css", import.meta.url), "utf8"),
  ]);

  assert.match(html, /name="viewport" content="width=device-width, initial-scale=1\.0"/);
  assert.match(css, /html\s*\{[^}]*min-width:\s*320px/s);
  assert.match(css, /@media \(max-width:\s*620px\)/);
  assert.match(css, /\.mode-switch__button\s*\{[^}]*min-height:\s*44px/s);
  assert.match(css, /\.primary-action\s*\{[^}]*min-height:\s*47px/s);
});
