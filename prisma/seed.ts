import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // إنشاء مستخدم تجريبي
  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      email: "demo@example.com",
      googleId: "demo-google-id",
      phone: "772583139",
    },
  });

  // إنشاء رسائل تجريبية
  await prisma.message.createMany({
    data: [
      { content: "Welcome to the chat!", user_id: user.id },
      { content: "This is a demo message", user_id: user.id },
    ],
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
