const FORMAT = "know-your-parents-encrypted";
const ITERATIONS = 600000;
const MAX_BYTES = 100 * 1024 * 1024;
const aad = new TextEncoder().encode("Know Your Parents encrypted backup v1");
function base64(bytes: Uint8Array) {
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192)
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
}
function unbase64(text: string) {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(text) || text.length % 4)
    throw new Error("This backup contains invalid encoded data.");
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}
async function key(password: string, salt: Uint8Array<ArrayBuffer>) {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function encryptBackup(content: string, password: string) {
  if ([...password].length < 12 || password.length > 1024)
    throw new Error("Use a password of at least 12 characters (maximum 1024).");
  const bytes = new TextEncoder().encode(content);
  if (bytes.byteLength > MAX_BYTES)
    throw new Error("This backup exceeds 100 MB. Export a smaller archive.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad, tagLength: 128 },
    await key(password, salt),
    bytes,
  );
  return JSON.stringify({
    format: FORMAT,
    version: 1,
    cipher: "AES-256-GCM",
    kdf: "PBKDF2-SHA256",
    iterations: ITERATIONS,
    salt: base64(salt),
    iv: base64(iv),
    ciphertext: base64(new Uint8Array(ciphertext)),
  });
}
export async function decryptBackup(content: string, password: string) {
  if (content.length > 145 * 1024 * 1024)
    throw new Error("This backup exceeds the supported file size.");
  let value: any;
  try {
    value = JSON.parse(content);
  } catch {
    throw new Error("Choose a valid encrypted backup file.");
  }
  if (
    value?.format !== FORMAT ||
    value.version !== 1 ||
    value.cipher !== "AES-256-GCM" ||
    value.kdf !== "PBKDF2-SHA256" ||
    value.iterations !== ITERATIONS ||
    ![value.salt, value.iv, value.ciphertext].every(
      (v) => typeof v === "string",
    )
  )
    throw new Error("This encrypted backup format is not supported.");
  const salt = unbase64(value.salt),
    iv = unbase64(value.iv),
    ciphertext = unbase64(value.ciphertext);
  if (
    salt.length !== 16 ||
    iv.length !== 12 ||
    ciphertext.length < 16 ||
    ciphertext.length > MAX_BYTES + 16
  )
    throw new Error("This encrypted backup is incomplete.");
  if (!password || password.length > 1024)
    throw new Error("Enter the backup password.");
  try {
    const bytes = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv, additionalData: aad, tagLength: 128 },
      await key(password, salt),
      ciphertext,
    );
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error(
      "The password is incorrect or this backup has been damaged. Your archive has not changed.",
    );
  }
}
export interface BackupReceipt {
  downloadedAt: string;
  archiveVersion: string;
}
export function backupVersion(
  updatedAt: string,
  drafts: { id: string; updatedAt: string }[],
) {
  return JSON.stringify([
    updatedAt,
    ...drafts.map((draft) => `${draft.id}:${draft.updatedAt}`).sort(),
  ]);
}
export function backupReminderDue(
  last: BackupReceipt | null,
  updatedAt: string,
  snoozedUntil: number,
  now = Date.now(),
) {
  const validReceipt =
    last &&
    typeof last.downloadedAt === "string" &&
    Number.isFinite(Date.parse(last.downloadedAt)) &&
    typeof last.archiveVersion === "string";
  return (
    now >= snoozedUntil &&
    (!validReceipt ||
      (Number.isFinite(Date.parse(last.downloadedAt)) &&
        now - Date.parse(last.downloadedAt) >= 7 * 86400000 &&
        updatedAt !== last.archiveVersion))
  );
}
