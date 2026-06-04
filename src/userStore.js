const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const DATA_FILE = path.join(__dirname, "..", "data", "users.json");

async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function getUsers() {
  await ensureDataFile();
  const rawUsers = await fs.readFile(DATA_FILE, "utf8");
  return JSON.parse(rawUsers);
}

async function saveUsers(users) {
  await fs.writeFile(DATA_FILE, JSON.stringify(users, null, 2), "utf8");
}

async function findUserByUsername(username) {
  const users = await getUsers();
  return users.find((user) => user.username.toLowerCase() === username.toLowerCase());
}

async function findUserById(id) {
  const users = await getUsers();
  return users.find((user) => user.id === id);
}

async function createUser({ username, passwordHash }) {
  const users = await getUsers();
  const user = {
    id: crypto.randomUUID(),
    username,
    passwordHash,
    createdAt: new Date().toISOString()
  };

  users.push(user);
  await saveUsers(users);
  return user;
}

function toPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    createdAt: user.createdAt
  };
}

module.exports = {
  createUser,
  findUserById,
  findUserByUsername,
  toPublicUser
};
