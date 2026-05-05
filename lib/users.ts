import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "crypto";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash" | "passwordSalt">;

declare global {
  // eslint-disable-next-line no-var
  var __MAJLIS_USERS__: User[] | undefined;
}

function getStore(): User[] {
  if (!globalThis.__MAJLIS_USERS__) {
    globalThis.__MAJLIS_USERS__ = seed();
  }
  return globalThis.__MAJLIS_USERS__;
}

function seed(): User[] {
  return [
    makeUser({
      name: "Mohamad Ali",
      email: "mohamad@majlis.com",
      phone: "+96599887766",
      password: "demo1234",
    }),
    makeUser({
      name: "Aisha Al-Subaie",
      email: "aisha@example.com",
      phone: "+96522445566",
      password: "demo1234",
    }),
  ];
}

function hash(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString("hex");
}

function makeUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}): User {
  const salt = randomBytes(16).toString("hex");
  return {
    id: randomUUID(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim(),
    passwordSalt: salt,
    passwordHash: hash(input.password, salt),
    createdAt: new Date().toISOString(),
  };
}

export function findUserByEmail(email: string): User | undefined {
  const e = email.trim().toLowerCase();
  return getStore().find((u) => u.email === e);
}

export function findUserById(id: string): User | undefined {
  return getStore().find((u) => u.id === id);
}

export function verifyPassword(user: User, password: string): boolean {
  const candidate = hash(password, user.passwordSalt);
  const a = Buffer.from(candidate, "hex");
  const b = Buffer.from(user.passwordHash, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export interface CreateUserInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export function createUser(input: CreateUserInput): User {
  const u = makeUser(input);
  getStore().push(u);
  return u;
}

export function toPublic(user: User): PublicUser {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, passwordSalt, ...rest } = user;
  return rest;
}

export function validateSignup(input: Partial<CreateUserInput>): string[] {
  const errors: string[] = [];
  if (!input.name || input.name.trim().length < 2) {
    errors.push("Please provide your full name.");
  }
  if (!input.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.push("Please provide a valid email address.");
  }
  if (!input.password || input.password.length < 8) {
    errors.push("Password must be at least 8 characters.");
  }
  if (input.phone && !/^[+\d\s-]{6,20}$/.test(input.phone.trim())) {
    errors.push("Please provide a valid phone number.");
  }
  return errors;
}
