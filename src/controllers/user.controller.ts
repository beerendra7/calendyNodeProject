// controllers for user-related HTTP requests
import type { Request, Response } from "express";
import {
  findAllUsers,
  findUserById,
  addUser,
  modifyUser,
  removeUser,
} from "../services/user.service.js";
import { sendSuccess } from "../utils/apiRes.js";

export const getAllUsers = async (_req: Request, res: Response):Promise<any> => {
  const data = await findAllUsers();
  sendSuccess(res, data, 200, "Users fetched successfully");
};

export const getUserById = async (req: Request, res: Response) => {
  const data = await findUserById(req.userId);

  sendSuccess(res, data, 200, "User found successfully");
};

export const createUser = async (req: Request, res: Response) => {
  const userData = req.body;

  const data = await addUser(userData);

  sendSuccess(res, data, 201, "User created successfully");
};

export const updateUser = async (req: Request, res: Response) => {
  const userData = req.body;

  const data = await modifyUser(req.userId, userData);

  sendSuccess(res, data, 200, "User updated successfully");
};

export const deleteUser = async (req: Request, res: Response) => {
  const data = await removeUser(req.userId);

  sendSuccess(res, data, 200, "User deleted successfully");
};
