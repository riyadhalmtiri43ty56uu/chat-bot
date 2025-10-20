import { prisma } from "../utils/prismaClient";

export const createUser = async (userData: any) => {
  const { name, phone, email, googleId } = userData;
  const user = await prisma.user.create({
    data: {
      name,
      phone,
      email,
      googleId,
    },
  });

  return user;
};
