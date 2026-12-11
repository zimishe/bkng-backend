import { Model } from "sequelize";
import { IUserAttributes, UserModel } from "../models/users";
import { cacheGet, cacheSet } from "./redis";

const USER_CACHE_TTL_SECONDS = 300; // 5 minutes
const userKey = (userId: string) => `user:${userId}`;

export const createUserData = async (data: {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
}) => {
  const newUser = await UserModel.create(data);

  return newUser;
};

export const findUserDataByEmail = async (
  email: string,
): Promise<Model<IUserAttributes> | null> => {
  const existingUser = await UserModel.findOne({
    where: { email },
  });

  return existingUser;
};

export const findUserDataById = async (
  userId: string,
): Promise<Model<IUserAttributes> | null> => {
  const cached = await cacheGet(userKey(userId));

  if (cached) {
    // Rebuild a model instance from the cached JSON, so callers can still use getDataValue()
    return UserModel.build(cached, { isNewRecord: false });
  }

  const existingUser = await UserModel.findOne({
    where: { id: userId },
    attributes: { exclude: ["passwordHash"] },
  });

  if (existingUser) {
    await cacheSet(userKey(userId), existingUser, USER_CACHE_TTL_SECONDS);
  }

  return existingUser;
};
