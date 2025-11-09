import crypto from "crypto";

const ALGO = "aes-256-gcm";

export const AES_KEY = Buffer.from(
    "aabbccddeeff00112233445566778899aabbccddeeff00112233445566778899",
    "hex"
);// 256 bits

export function encryptMessage (plaintext: string){
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGO, AES_KEY, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, "utf-8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return {
        iv: iv.toString("base64"),
        ciphertext: encrypted.toString("base64"),
        tag: authTag.toString("base64"),
    };
}

export function decryptMessage(ivB64: string, ciphertextB64: string, tagB64: string) {
    const iv = Buffer.from(ivB64, "base64");
    const ciphertext = Buffer.from(ciphertextB64, "base64");
    const authTag = Buffer.from(tagB64, "base64");
    const decipher = crypto.createDecipheriv(ALGO, AES_KEY, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString("utf-8");
}