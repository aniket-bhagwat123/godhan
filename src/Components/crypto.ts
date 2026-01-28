import CryptoJS from 'crypto-js';

const VITE_RESET_SECRET = import.meta.env.VITE_RESET_SECRET; // Replace with your API base URL

const SECRET_KEY = VITE_RESET_SECRET; // keep same everywhere

// Encrypt
export const encryptData = (data: string) => {
  return CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
};

// Decrypt
export const decryptData = (cipherText: string) => {
  const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};
