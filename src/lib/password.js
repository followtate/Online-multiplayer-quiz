const hex = bytes => Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, "0")).join("");
async function derive(password, salt) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 600000}, key, 256);
  return hex(bits);
}
export async function makePassword(password) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return {salt, passwordHash: await derive(password, salt), password: undefined};
}
export async function verifyPassword(user, password) {
  return user.passwordHash ? (await derive(password, user.salt)) === user.passwordHash : user.password === password;
}
