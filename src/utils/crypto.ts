import crypto from "crypto";

const ALGO = "aes-256-gcm";


export function encryptMessage(plaintext: string, aesKey: Buffer) {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGO, aesKey, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, "utf-8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return {
        iv: iv.toString("base64"),
        ciphertext: encrypted.toString("base64"),
        tag: authTag.toString("base64"),
    };
}

export function decryptMessage(ivB64: string, ciphertextB64: string, tagB64: string, aesKey: Buffer) {
    const iv = Buffer.from(ivB64, "base64");
    const ciphertext = Buffer.from(ciphertextB64, "base64");
    const authTag = Buffer.from(tagB64, "base64");
    const decipher = crypto.createDecipheriv(ALGO, aesKey, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return decrypted.toString("utf-8");
}

export function generateRSAKeyPair() {
    // Generate RSA key pair with parameters compatible with OAEP padding
    const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
        modulusLength: 2048,
        publicExponent: 65537,
        publicKeyEncoding: {
            type: "spki",    // SubjectPublicKeyInfo format
            format: "pem"
        },
        privateKeyEncoding: {
            type: "pkcs8",   // PKCS#8 format
            format: "pem"
        },
    });
    return { publicKey, privateKey };
}

export function encryptWithPublicKey(publicKeyPem: string, data: Buffer) {
    // Use OAEP padding with SHA256 for better security
    return crypto.publicEncrypt(
        {
            key: publicKeyPem,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: "sha256"
        },
        data
    ).toString("base64");
}

export function decryptWithPrivateKey(privateKeyPem: string, ciphertextB64: string) {
    const buffer = Buffer.from(ciphertextB64, "base64");
    // Use OAEP padding with SHA256 to match encryption
    return crypto.privateDecrypt(
        {
            key: privateKeyPem,
            padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
            oaepHash: "sha256"
        },
        buffer
    );
}