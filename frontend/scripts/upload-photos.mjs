// Copies public/places to the R2 bucket. Photos already there with the same content are skipped, so it can
// be run again after adding more, or if it stops half way.
//
//   node --env-file=<file with the three settings> scripts/upload-photos.mjs
//
// Settings: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY, from an R2 API token that may read and
// write this bucket only. Keep that file outside the repository.

import { createHash, createHmac } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BUCKET = "triptally-photos";
const FOLDER = fileURLToPath(new URL("../public/places", import.meta.url));
const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
  console.error("Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY first.");
  process.exit(1);
}
const host = `${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const hmac = (key, text) => createHmac("sha256", key).update(text).digest();

/** One request to the bucket, signed the way S3 expects (AWS Signature Version 4). */
function send(method, key, body = "") {
  const time = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = time.slice(0, 8);
  const url = `/${BUCKET}/${key}`;
  const hash = sha256(body);
  const signed = "host;x-amz-content-sha256;x-amz-date";
  const request = [method, url, "", `host:${host}`, `x-amz-content-sha256:${hash}`, `x-amz-date:${time}`, "", signed, hash].join("\n");
  const scope = `${day}/auto/s3/aws4_request`;
  const signingKey = ["auto", "s3", "aws4_request"].reduce(hmac, hmac(`AWS4${R2_SECRET_ACCESS_KEY}`, day));
  const signature = hmac(signingKey, ["AWS4-HMAC-SHA256", time, scope, sha256(request)].join("\n")).toString("hex");
  return fetch(`https://${host}${url}`, {
    method,
    headers: {
      "x-amz-content-sha256": hash,
      "x-amz-date": time,
      Authorization: `AWS4-HMAC-SHA256 Credential=${R2_ACCESS_KEY_ID}/${scope}, SignedHeaders=${signed}, Signature=${signature}`,
      ...(method === "PUT" && { "Content-Type": "image/webp" }),
    },
    body: method === "PUT" ? body : undefined,
  });
}

async function upload(key) {
  const body = await readFile(path.join(FOLDER, key));
  const there = await send("HEAD", key);
  if (there.ok && there.headers.get("etag")?.replaceAll('"', "") === createHash("md5").update(body).digest("hex")) return "already there";
  if (!there.ok && there.status !== 404) throw new Error(`${key}: the bucket answered ${there.status}`);
  const put = await send("PUT", key, body);
  if (!put.ok) throw new Error(`${key}: the bucket answered ${put.status}`);
  return "uploaded";
}

const keys = (await readdir(FOLDER, { recursive: true })).map((f) => f.replaceAll("\\", "/")).filter((f) => f.endsWith(".webp"));
const done = { uploaded: 0, "already there": 0 };
const waiting = [...keys];
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let key; (key = waiting.pop()); ) done[await upload(key)]++;
}));
console.log(`${keys.length} photos: ${done.uploaded} uploaded, ${done["already there"]} already there.`);
