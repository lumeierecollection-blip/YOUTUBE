// The repo is public, so the films' keys reach the runner encrypted to a key pair that exists only inside this job.
//   exchange.mjs offer          -> writes ephemeral.pem, prints the public key (posted as a commit status)
//   exchange.mjs open keys.json -> writes k/<video> for each entry, if keys.json was made for this run
import { generateKeyPairSync, createPrivateKey, createPublicKey, diffieHellman, createHash, createDecipheriv } from "node:crypto";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
const [cmd, file] = process.argv.slice(2);
if (cmd === "offer") {
  const { publicKey, privateKey } = generateKeyPairSync("x25519");
  writeFileSync("ephemeral.pem", privateKey.export({ type: "pkcs8", format: "pem" }), { mode: 0o600 });
  process.stdout.write(publicKey.export({ type: "spki", format: "der" }).toString("base64"));
} else {
  const j = JSON.parse(readFileSync(file, "utf8"));
  const secret = diffieHellman({ privateKey: createPrivateKey(readFileSync("ephemeral.pem")), publicKey: createPublicKey({ key: Buffer.from(j.pub, "base64"), format: "der", type: "spki" }) });
  const d = createDecipheriv("aes-256-gcm", createHash("sha256").update(secret).digest(), Buffer.from(j.iv, "base64"));
  d.setAuthTag(Buffer.from(j.tag, "base64"));
  const keys = JSON.parse(Buffer.concat([d.update(Buffer.from(j.body, "base64")), d.final()]).toString());
  mkdirSync("k", { recursive: true });
  for (const [k, v] of Object.entries(keys)) writeFileSync(`k/${k}`, v + "\n", { mode: 0o600 });
}
