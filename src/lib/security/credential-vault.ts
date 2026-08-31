const ALGORITHM = 'AES-GCM';
const KEY_LENGTH = 256;
const IV_LENGTH = 12;
const SALT_LENGTH = 16;
const TAG_LENGTH = 128;
const ITERATIONS = 100000;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer as ArrayBuffer;
}

async function deriveKey(password: string, salt: ArrayBuffer): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: ALGORITHM, length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  );
}

export interface EncryptedData {
  encrypted: string;
  iv: string;
  salt: string;
  authTag: string;
}

export async function encryptPassword(plaintext: string, masterPassword?: string): Promise<EncryptedData> {
  const vaultKey = masterPassword || process.env.CREDENTIAL_VAULT_KEY;
  if (!vaultKey || vaultKey === 'default-vault-key-change-in-production') {
    throw new Error('CREDENTIAL_VAULT_KEY is not set');
  }
  const keyPassword = vaultKey;
  
  const saltArray = new Uint8Array(SALT_LENGTH);
  crypto.getRandomValues(saltArray);
  const ivArray = new Uint8Array(IV_LENGTH);
  crypto.getRandomValues(ivArray);
  
  const salt = saltArray.buffer as ArrayBuffer;
  const iv = ivArray.buffer as ArrayBuffer;
  const key = await deriveKey(keyPassword, salt);

  const encoder = new TextEncoder();
  const plaintextBuffer = encoder.encode(plaintext);

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: ALGORITHM, iv: ivArray, tagLength: TAG_LENGTH },
    key,
    plaintextBuffer
  );

  const encryptedArray = new Uint8Array(encryptedBuffer);
  const ciphertext = encryptedArray.slice(0, -16);
  const authTag = encryptedArray.slice(-16);

  return {
    encrypted: arrayBufferToBase64(ciphertext.buffer),
    iv: arrayBufferToBase64(iv),
    salt: arrayBufferToBase64(salt),
    authTag: arrayBufferToBase64(authTag.buffer),
  };
}

export async function decryptPassword(encryptedData: EncryptedData, masterPassword?: string): Promise<string> {
  const vaultKey = masterPassword || process.env.CREDENTIAL_VAULT_KEY;
  if (!vaultKey || vaultKey === 'default-vault-key-change-in-production') {
    throw new Error('CREDENTIAL_VAULT_KEY is not set');
  }
  const keyPassword = vaultKey;
  
  const salt = base64ToArrayBuffer(encryptedData.salt);
  const iv = base64ToArrayBuffer(encryptedData.iv);
  const ivArray = new Uint8Array(iv);
  const authTag = base64ToArrayBuffer(encryptedData.authTag);
  const ciphertext = base64ToArrayBuffer(encryptedData.encrypted);
  
  const combined = new Uint8Array(ciphertext.byteLength + authTag.byteLength);
  combined.set(new Uint8Array(ciphertext));
  combined.set(new Uint8Array(authTag), ciphertext.byteLength);
  
  const key = await deriveKey(keyPassword, salt);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: ALGORITHM, iv: ivArray, tagLength: TAG_LENGTH },
    key,
    combined
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}

export function validateEncryptedData(data: any): data is EncryptedData {
  if (!data || typeof data !== 'object') return false;
  if (typeof data.encrypted !== 'string' || !data.encrypted) return false;
  if (typeof data.iv !== 'string' || !data.iv) return false;
  if (typeof data.salt !== 'string' || !data.salt) return false;
  if (typeof data.authTag !== 'string' || !data.authTag) return false;
  return true;
}
