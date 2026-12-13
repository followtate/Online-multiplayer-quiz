import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signAccessToken = (payload) =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1d" });

export const verifyAccessToken = (token) => jwt.verify(token, env.JWT_SECRET);
