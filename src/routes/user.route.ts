import { Router } from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  deleteUser,
  updateUser,
} from "../controllers/user.controller.js";
import { validate } from "../middlewares/validate.js";
import { createUserSchema, updateUserSchema } from "../dtos/user.dto.js";
import { userAuth } from "../middlewares/userAuth.js";

const userRouter: Router = Router();


userRouter.get("/all", getAllUsers);
userRouter.post("/", validate(createUserSchema), createUser);
userRouter.get("/:id", userAuth, getUserById);
userRouter.patch("/:id", userAuth, validate(updateUserSchema), updateUser);
userRouter.delete("/:id", userAuth, deleteUser);

export default userRouter;
