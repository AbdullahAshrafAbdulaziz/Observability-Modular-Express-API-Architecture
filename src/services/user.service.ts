import { randomUUID } from 'node:crypto';
import { HttpError } from '../utils/http-error';
import type { CreateUserDTO, UpdateUserDTO, User } from '../types/user.types';

/**
 * Service layer: owns all business rules and data access for users.
 * Controllers never touch the store directly.
 *
 * The store is an in-memory Map — swapping it for a real database means
 * changing this file only.
 */
class UserService {
  private readonly store = new Map<string, User>();

  constructor(seed: CreateUserDTO[] = []) {
    for (const entry of seed) {
      this.create(entry);
    }
  }

  findAll(): User[] {
    return [...this.store.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  findById(id: string): User {
    const user = this.store.get(id);
    if (!user) {
      throw HttpError.notFound(`User '${id}' not found.`);
    }
    return user;
  }

  create(payload: CreateUserDTO): User {
    const name = this.requireString(payload?.name, 'name');
    const email = this.requireEmail(payload?.email);

    if (this.emailTaken(email)) {
      throw HttpError.conflict(`Email '${email}' is already registered.`);
    }

    const now = new Date().toISOString();
    const user: User = { id: randomUUID(), name, email, createdAt: now, updatedAt: now };

    this.store.set(user.id, user);
    return user;
  }

  update(id: string, payload: UpdateUserDTO): User {
    const existing = this.findById(id);

    if (payload?.name === undefined && payload?.email === undefined) {
      throw HttpError.badRequest("Provide at least one of 'name' or 'email'.");
    }

    const name =
      payload.name === undefined ? existing.name : this.requireString(payload.name, 'name');
    const email = payload.email === undefined ? existing.email : this.requireEmail(payload.email);

    if (email !== existing.email && this.emailTaken(email)) {
      throw HttpError.conflict(`Email '${email}' is already registered.`);
    }

    const updated: User = { ...existing, name, email, updatedAt: new Date().toISOString() };
    this.store.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    this.findById(id);
    this.store.delete(id);
  }

  private emailTaken(email: string): boolean {
    return [...this.store.values()].some((user) => user.email === email);
  }

  private requireString(value: unknown, field: string): string {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw HttpError.badRequest(`Field '${field}' must be a non-empty string.`);
    }
    return value.trim();
  }

  private requireEmail(value: unknown): string {
    const email = this.requireString(value, 'email').toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw HttpError.badRequest("Field 'email' must be a valid email address.");
    }
    return email;
  }
}

/** Single shared instance, seeded with mock data for demo purposes. */
export const userService = new UserService([
  { name: 'Ada Lovelace', email: 'ada@example.com' },
  { name: 'Alan Turing', email: 'alan@example.com' },
]);
