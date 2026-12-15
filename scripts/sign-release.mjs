import { readFileSync, writeFileSync } from "node:fs";
import { createHash, sign, verify } from "node:crypto";
import { strict as assert } from "node:assert";

const [reactPath, manifestPath, output, expected] = process.argv.slice(2);
const manifest = readFileSync(manifestPath);
assert.equal(JSON.parse(manifest).version, expected);
const react = "sha512-" + createHash("sha512").update(readFileSync(reactPath)).digest("base64");
const message = Buffer.concat([Buffer.from("kura-icons/v1\n" + react + "\n"), manifest]);
const signature = sign(null, message, process.env.ICON_SIGNING_KEY);
const key = readFileSync(new URL("./release-public.pem", import.meta.url));
assert(verify(null, message, key, signature), "Unexpected release signing key");
writeFileSync(output, signature.toString("base64"), { flag: "wx" });
