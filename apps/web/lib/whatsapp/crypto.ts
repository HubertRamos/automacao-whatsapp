import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function getKey() {
  const value = process.env.WHATSAPP_TOKEN_ENCRYPTION_KEY;
  if (!value) throw new Error("WHATSAPP_TOKEN_ENCRYPTION_KEY não configurada.");
  const key = Buffer.from(value, "base64");
  if (key.length !== 32) throw new Error("WHATSAPP_TOKEN_ENCRYPTION_KEY deve ser uma chave base64 de 32 bytes.");
  return key;
}

export function encryptWhatsAppToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, encrypted].map((part) => part.toString("base64")).join(".");
}

export function decryptWhatsAppToken(payload: string) {
  const [iv, tag, encrypted] = payload.split(".").map((part) => Buffer.from(part, "base64"));
  if (!iv || !tag || !encrypted) throw new Error("Token criptografado inválido.");
  const decipher = createDecipheriv("aes-256-gcm", getKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}
