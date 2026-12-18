import { hashPassword } from "../lib/password";

// Usage: npm run hash-password -- "my secret password"
const password = process.argv[2];
if (!password) {
  console.error('Usage: npm run hash-password -- "your password"');
  process.exit(1);
}
console.log(`ADMIN_PASSWORD_HASH="${hashPassword(password)}"`);
