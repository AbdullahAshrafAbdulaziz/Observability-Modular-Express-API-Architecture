import type { NextFunction, Request, Response } from 'express';
import { userService } from '../services/user.service';
import { HttpError } from '../utils/http-error';
import type { CreateUserDTO, UpdateUserDTO } from '../types/user.types';

/**
 * Controller layer: translates HTTP <-> service calls.
 * No business rules live here — they belong to UserService.
 */

function requireId(req: Request): string {
  const id = req.params.id;
  if (!id) {
    throw HttpError.badRequest("Route parameter 'id' is required.");
  }
  return id;
}

export function listUsers(_req: Request, res: Response, next: NextFunction): void {
  try {
    const users = userService.findAll();
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
}

export function getUser(req: Request, res: Response, next: NextFunction): void {
  try {
    res.status(200).json({ success: true, data: userService.findById(requireId(req)) });
  } catch (err) {
    next(err);
  }
}

export function createUser(req: Request, res: Response, next: NextFunction): void {
  try {
    const created = userService.create(req.body as CreateUserDTO);
    res.status(201).location(`/api/users/${created.id}`).json({ success: true, data: created });
  } catch (err) {
    next(err);
  }
}

export function updateUser(req: Request, res: Response, next: NextFunction): void {
  try {
    const updated = userService.update(requireId(req), req.body as UpdateUserDTO);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
}

export function deleteUser(req: Request, res: Response, next: NextFunction): void {
  try {
    userService.remove(requireId(req));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
