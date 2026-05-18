/**
 * One-shot admin seeding script.
 *
 * Usage:
 *   npx ts-node src/seed.ts
 *
 * Override defaults with env vars:
 *   ADMIN_USERNAME=pierre ADMIN_PASSWORD=secret npx ts-node src/seed.ts
 *
 * Delete this file once you no longer need it.
 */
import "reflect-metadata";
import { DataSource } from "typeorm";
import * as bcrypt from "bcryptjs";
import { User } from "./auth/user.entity";

const username = process.env.ADMIN_USERNAME ?? "danitombo@gmail.com";
const password = process.env.ADMIN_PASSWORD ?? "Polelogistique2024@!";

const ds = new DataSource({
  type: "better-sqlite3",
  database: "polo.sqlite",
  entities: [User],
  synchronize: true,
});

async function main() {
  await ds.initialize();
  const repo = ds.getRepository(User);

  const existing = await repo.findOneBy({ username });
  if (existing) {
    console.log(
      `User "${username}" already exists — updating password and setting isAdmin=true.`,
    );
    existing.passwordHash = await bcrypt.hash(password, 10);
    existing.isAdmin = true;
    await repo.save(existing);
    console.log("Done.");
  } else {
    const passwordHash = await bcrypt.hash(password, 10);
    await repo.save({ username, passwordHash, isAdmin: true });
    console.log(`Admin user "${username}" created successfully.`);
  }

  await ds.destroy();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
