import "dotenv/config";
import { QueryInterface } from "sequelize";
import { SequelizeStorage, Umzug } from "umzug";
import { sequelize } from "./src/common/services/sequelize";

// Silence per-query SQL logging for the CLI only (`options` exists at runtime but isn't typed).
(sequelize as unknown as { options: { logging: boolean } }).options.logging =
  false;
const queryInterface = sequelize.getQueryInterface();

const migrationTemplate = `import { QueryInterface } from "sequelize";

export async function up(queryInterface: QueryInterface) {
  await queryInterface.sequelize.query(\`
    -- SQL here
  \`);
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.sequelize.query(\`
    -- SQL here
  \`);
}
`;

const umzug = new Umzug<QueryInterface>({
  migrations: {
    glob: "migrations/*.ts",
    resolve: ({ name, path }) => ({
      name,
      up: async () => (await import(path!)).up(queryInterface),
      down: async () => (await import(path!)).down(queryInterface),
    }),
  },
  context: queryInterface,
  // Applied migrations are recorded in the "SequelizeMeta" table.
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
  create: {
    folder: "migrations",
    template: (filepath) => [[filepath, migrationTemplate]],
  },
});

umzug
  .runAsCLI()
  .then(() => sequelize.close())
  .catch(async (err) => {
    console.error(err);
    await sequelize.close();
    process.exit(1);
  });
