import { QueryInterface } from "sequelize";

export async function up(queryInterface: QueryInterface) {
  await queryInterface.sequelize.query(`
    ALTER TABLE listings
      ADD COLUMN max_capacity integer,
      ADD CONSTRAINT listings_max_capacity_check CHECK (max_capacity > 0);
  `);
}

export async function down(queryInterface: QueryInterface) {
  await queryInterface.sequelize.query(`
    ALTER TABLE listings DROP COLUMN max_capacity;
  `);
}
