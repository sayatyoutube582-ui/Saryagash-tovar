/**
 * Create or reset an admin account from the command line.
 *   npm run admin:create -- owner@example.com "Strong-Password-123" "Name" [OWNER|MANAGER]
 * Resetting a password also signs the user out of all sessions.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const [emailRaw, password, name = "Admin", roleRaw = "OWNER"] = process.argv.slice(2);
  const email = (emailRaw || "").trim().toLowerCase();
  if (!email || !password) {
    console.error('Usage: npm run admin:create -- <email> "<password>" ["Name"] [OWNER|MANAGER]');
    process.exit(1);
  }
  if (password.length < 10) throw new Error("Password must be at least 10 characters");
  const role = roleRaw === "MANAGER" ? "MANAGER" : "OWNER";
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.adminUser.upsert({
    where: { email },
    create: { email, name, passwordHash, role },
    update: { passwordHash, isActive: true, sessionVersion: { increment: 1 } },
  });
  console.log(`✔ Admin ready: ${user.email} (${user.role})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
