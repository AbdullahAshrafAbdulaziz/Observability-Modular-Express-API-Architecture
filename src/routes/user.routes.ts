import { Router } from 'express';
import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from '../controllers/user.controller';

/**
 * Routing layer for /api/users — maps URLs to controller functions only.
 */
export const userRouter = Router();

userRouter.get('/', listUsers);
userRouter.get('/:id', getUser);
userRouter.post('/', createUser);
userRouter.put('/:id', updateUser);
userRouter.patch('/:id', updateUser);
userRouter.delete('/:id', deleteUser);
