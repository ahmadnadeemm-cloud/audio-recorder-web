import fs from "fs";
import path from "path";
import crypto from "crypto";

type UserMap = Record<string, string>;

const usersFile = path.join(process.cwd(), "data", "users.json");

function ensureUsersFile() {
  const dir = path.dirname(usersFile);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(
      usersFile,
      JSON.stringify(
        {
          "user@example.com": "password123",
          "demo@test.com": "demo",
        },
        null,
        2
      )
    );
  }
}

function hashPassword(password: string, salt?: string) {
  const actualSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, actualSalt, 64);
  return `${actualSalt}:${derived.toString("hex")}`;
}

function comparePassword(password: string, stored: string) {
  if (!stored.includes(":")) {
    return password === stored;
  }

  const [salt, hash] = stored.split(":");
  const derived = crypto.scryptSync(password, salt, 64);
  const storedHash = Buffer.from(hash, "hex");

  return crypto.timingSafeEqual(derived, storedHash);
}

function readUsers(): UserMap {
  ensureUsersFile();
  try {
    const file = fs.readFileSync(usersFile, "utf8");
    const data = JSON.parse(file) as UserMap;
    return Object.fromEntries(
      Object.entries(data).map(([email, password]) => [email.toLowerCase(), password])
    );
  } catch {
    return {
      "user@example.com": "password123",
      "demo@test.com": "demo",
    };
  }
}

function writeUsers(users: UserMap) {
  ensureUsersFile();
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

const users = readUsers();

export function userExists(email: string) {
  return users.hasOwnProperty(email.toLowerCase());
}

export function addUser(email: string, password: string) {
  users[email.toLowerCase()] = hashPassword(password);
  writeUsers(users);
}

export function validateUser(email: string, password: string) {
  const stored = users[email.toLowerCase()];
  if (!stored) return false;

  const valid = comparePassword(password, stored);
  if (valid && !stored.includes(":")) {
    users[email.toLowerCase()] = hashPassword(password);
    writeUsers(users);
  }

  return valid;
}
