import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

async function main() {
  const existingProject = await prisma.project.findFirst({
    where: { name: "Demo Project" },
  });

  if (!existingProject) {
    const apiKey = crypto.randomBytes(32).toString("hex");
    const project = await prisma.project.create({
      data: {
        name: "Demo Project",
        apiKey,
      },
    });
    console.log(`Created Demo Project with ID: ${project.id}`);
    console.log(`API Key: ${apiKey}`);
  } else {
    console.log("Demo Project already exists.");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
