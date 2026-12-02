import { QueryInterface } from "sequelize";

// Baseline: the schema as it existed before migrations were introduced.
// Databases that already have it (local dev, Supabase prod) just record this
// migration as applied; empty databases get the full schema created.
export async function up(queryInterface: QueryInterface) {
  const sequelize = queryInterface.sequelize;

  const [[{ exists }]] = (await sequelize.query(
    "SELECT to_regclass('public.users') IS NOT NULL AS exists",
  )) as [{ exists: boolean }[], unknown];

  if (exists) {
    console.log("Schema already present, skipping baseline.");
    return;
  }

  await sequelize.query(`CREATE EXTENSION IF NOT EXISTS btree_gist`);

  // Postgres 18+ has uuidv7() built in. Older versions (e.g. Supabase) need this fallback.
  await sequelize.query(`
    DO $$
    BEGIN
      IF to_regprocedure('uuidv7()') IS NULL THEN
        CREATE FUNCTION public.uuidv7() RETURNS uuid
          LANGUAGE sql
          AS $fn$
            select encode(
              set_bit(
                set_bit(
                  overlay(uuid_send(gen_random_uuid())
                          placing substring(int8send(floor(extract(epoch from clock_timestamp()) * 1000)::bigint) from 3)
                          from 1 for 6),
                  52, 1),
                53, 1),
              'hex')::uuid;
          $fn$;
      END IF;
    END
    $$;
  `);

  await sequelize.query(`
    CREATE TABLE users (
      id uuid DEFAULT uuidv7() PRIMARY KEY,
      first_name text NOT NULL,
      last_name text NOT NULL,
      email text NOT NULL,
      phone text,
      created_at timestamptz DEFAULT now() NOT NULL,
      updated_at timestamptz DEFAULT now() NOT NULL,
      password_hash text NOT NULL,
      CONSTRAINT users_email_unique UNIQUE (email),
      CONSTRAINT users_email_format CHECK (email ~ '^[^@]+@[^@]+\\.[^@]+$'),
      CONSTRAINT users_email_lowercase CHECK (email = lower(email)),
      CONSTRAINT users_first_name_length CHECK (char_length(first_name) BETWEEN 1 AND 100),
      CONSTRAINT users_last_name_length CHECK (char_length(last_name) BETWEEN 1 AND 100),
      CONSTRAINT users_phone_e164 CHECK (phone ~ '^\\+[1-9][0-9]{6,14}$')
    );

    CREATE TABLE offers (
      id uuid DEFAULT uuidv7() PRIMARY KEY,
      title text NOT NULL,
      description text,
      discount_type text NOT NULL,
      discount_value numeric(12,2) NOT NULL,
      start_date timestamptz DEFAULT now() NOT NULL,
      end_date timestamptz NOT NULL,
      status text NOT NULL,
      created_at timestamptz DEFAULT now() NOT NULL,
      updated_at timestamptz DEFAULT now() NOT NULL,
      CONSTRAINT offers_discount_type_check CHECK (discount_type IN ('percentage', 'fixed_amount')),
      CONSTRAINT offers_status_check CHECK (status IN ('active', 'inactive')),
      CONSTRAINT offers_valid_dates CHECK (start_date < end_date),
      CONSTRAINT offers_check CHECK (
        (discount_type = 'percentage' AND discount_value > 0 AND discount_value <= 100)
        OR (discount_type = 'fixed_amount' AND discount_value > 0)
      )
    );

    CREATE TABLE listings (
      id uuid DEFAULT uuidv7() PRIMARY KEY,
      title text NOT NULL,
      description text,
      country text NOT NULL,
      city text NOT NULL,
      address1 text,
      address2 text,
      zip text,
      price numeric(12,2) NOT NULL,
      currency char(3) NOT NULL,
      owner_id uuid NOT NULL,
      offer_id uuid,
      created_at timestamptz DEFAULT now() NOT NULL,
      updated_at timestamptz DEFAULT now() NOT NULL,
      CONSTRAINT listings_price_check CHECK (price >= 0),
      CONSTRAINT listings_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES users(id),
      CONSTRAINT listings_offer_id_fkey FOREIGN KEY (offer_id) REFERENCES offers(id)
    );

    CREATE TABLE bookings (
      id uuid DEFAULT uuidv7() PRIMARY KEY,
      listing_id uuid NOT NULL,
      guest_id uuid NOT NULL,
      guests_count integer NOT NULL,
      status text NOT NULL,
      check_in date NOT NULL,
      check_out date NOT NULL,
      created_at timestamptz DEFAULT now() NOT NULL,
      updated_at timestamptz DEFAULT now() NOT NULL,
      CONSTRAINT bookings_guests_count_check CHECK (guests_count > 0),
      CONSTRAINT bookings_status_check CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
      CONSTRAINT bookings_valid_dates CHECK (check_in < check_out),
      CONSTRAINT bookings_listing_id_fkey FOREIGN KEY (listing_id) REFERENCES listings(id),
      CONSTRAINT bookings_guest_id_fkey FOREIGN KEY (guest_id) REFERENCES users(id),
      CONSTRAINT bookings_no_overlap EXCLUDE USING gist (
        listing_id WITH =,
        daterange(check_in, check_out, '[)') WITH &&
      ) WHERE (status IN ('pending', 'confirmed'))
    );
  `);
}

// Dropping every table would destroy all data, so the baseline is intentionally not reversible.
export async function down() {
  throw new Error("The baseline migration cannot be reverted.");
}
