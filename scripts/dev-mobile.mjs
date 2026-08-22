import { networkInterfaces } from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

export const MOBILE_PORT = 5173;

function isIpv4(details) {
  return details.family === "IPv4" || details.family === 4;
}

function isPrivateIpv4(address) {
  const octets = address.split(".").map(Number);
  if (octets[0] === 10 || (octets[0] === 192 && octets[1] === 168)) return true;
  return octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31;
}

export function getLanAddresses(interfaces = networkInterfaces()) {
  const addresses = Object.values(interfaces)
    .flatMap((entries) => entries ?? [])
    .filter((details) => isIpv4(details) && !details.internal && details.address !== "0.0.0.0")
    .map((details) => details.address);

  return [...new Set(addresses)].sort((left, right) => {
    const privateDifference = Number(isPrivateIpv4(right)) - Number(isPrivateIpv4(left));
    return privateDifference || left.localeCompare(right, "en", { numeric: true });
  });
}

export function getMobileUrls(addresses = getLanAddresses(), port = MOBILE_PORT) {
  return addresses.map((address) => `http://${address}:${port}`);
}

export function printMobileInstructions(urls = getMobileUrls()) {
  process.stdout.write("\n  Otwórz aplikację na telefonie połączonym z tą samą siecią Wi-Fi:\n");

  if (urls.length === 0) {
    process.stdout.write("  Brak aktywnego adresu IPv4 LAN. Połącz komputer z Wi-Fi lub Ethernetem i uruchom ponownie.\n");
  } else {
    for (const url of urls) process.stdout.write(`  ${url}\n`);
  }

  process.stdout.write("\n  Jeśli telefon nie może się połączyć, zezwól Node.js na połączenia przychodzące w zaporze systemowej.\n\n");
}

export function startMobileServer() {
  printMobileInstructions();

  const child = spawn(
    process.platform === "win32" ? "vite.cmd" : "vite",
    ["--host", "0.0.0.0", "--port", String(MOBILE_PORT), "--strictPort"],
    { stdio: "inherit" },
  );

  child.on("error", (error) => {
    process.stderr.write(`Nie udało się uruchomić Vite: ${error.message}\n`);
    process.exitCode = 1;
  });

  child.on("exit", (code, signal) => {
    if (signal) process.kill(process.pid, signal);
    process.exitCode = code ?? 1;
  });
}

const isDirectRun =
  process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) startMobileServer();
