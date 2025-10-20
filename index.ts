import { PrismaClient, User } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {}

main()
  .catch((error) => {
    console.log(error.message);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
