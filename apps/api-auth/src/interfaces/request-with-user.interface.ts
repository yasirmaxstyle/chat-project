import { Request } from "express";
import { User } from "../users/schemas/users.schema";

export interface RequestWithUser extends Request {
  user: User;
}