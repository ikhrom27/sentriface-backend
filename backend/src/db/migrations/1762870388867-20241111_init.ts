import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init20241111_1762870388867 implements MigrationInterface {
  name = 'Init20241111_1762870388867';

  public async up(q: QueryRunner): Promise<void> {
    await q.query(`
      -- ========================================
      -- USERS TABLE
      -- ========================================
      CREATE TABLE IF NOT EXISTS users (
        id BIGSERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'operator',
        created_at TIMESTAMPTZ DEFAULT now(),
        updated_at TIMESTAMPTZ DEFAULT now()
      );

      -- ========================================
      -- CAMERAS TABLE
      -- ========================================
      CREATE TABLE IF NOT EXISTS cameras (
        id BIGSERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        rtsp_url TEXT NOT NULL,
        location TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ DEFAULT now(),
        updated_at TIMESTAMPTZ DEFAULT now()
      );

      -- ========================================
      -- PARTITIONED EVENTS TABLE (PARENT)
      -- ========================================
      CREATE TABLE IF NOT EXISTS events (
        id BIGSERIAL,
        camera_id BIGINT NOT NULL REFERENCES cameras(id),
        user_id BIGINT NULL REFERENCES users(id),
        similarity REAL NULL,
        ts TIMESTAMPTZ NOT NULL DEFAULT now(),
        snapshot_path TEXT NULL,
        metadata JSONB,
        PRIMARY KEY (id, ts)
      )
      PARTITION BY RANGE (ts);

      -- ========================================
      -- FUNCTION: Ensure monthly partition exists
      -- ========================================
      CREATE OR REPLACE FUNCTION ensure_month_partition(p_ts timestamptz)
      RETURNS void LANGUAGE plpgsql AS $$
      DECLARE
        start_ts date := date_trunc('month', p_ts)::date;
        end_ts   date := (date_trunc('month', p_ts) + interval '1 month')::date;
        part_name text := 'events_' || to_char(start_ts, 'YYYY_MM');
      BEGIN
        IF NOT EXISTS (
          SELECT 1
          FROM pg_class c
          JOIN pg_namespace n ON n.oid = c.relnamespace
          WHERE c.relkind = 'r'
          AND c.relname = part_name
        ) THEN
          EXECUTE format($create$
            CREATE TABLE %I PARTITION OF events
            FOR VALUES FROM (%L) TO (%L)
          $create$, part_name, start_ts, end_ts);

          EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_ts ON %I (ts DESC);', part_name, part_name);
          EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_cam_ts ON %I (camera_id, ts DESC);', part_name, part_name);
        END IF;
      END;
      $$;

      -- ========================================
      -- TRIGGER: auto-route insert to correct partition
      -- ========================================
      CREATE OR REPLACE FUNCTION events_insert_trigger()
      RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        PERFORM ensure_month_partition(NEW.ts);

        EXECUTE format(
          'INSERT INTO %I VALUES ($1.*)',
          'events_' || to_char(date_trunc('month', NEW.ts), 'YYYY_MM')
        ) USING NEW;

        RETURN NULL;
      END;
      $$;

      DROP TRIGGER IF EXISTS trg_events_partition ON events;

      CREATE TRIGGER trg_events_partition
      BEFORE INSERT ON events
      FOR EACH ROW EXECUTE PROCEDURE events_insert_trigger();

      -- ========================================
      -- VIEW: merge all partitions for reading
      -- ========================================
      CREATE OR REPLACE VIEW events_view AS
      SELECT
        id,
        camera_id,
        user_id,
        similarity,
        ts,
        snapshot_path,
        metadata
      FROM events;
    `);
  }

  public async down(q: QueryRunner): Promise<void> {
    await q.query(`
      DROP VIEW IF EXISTS events_view;
      DROP TRIGGER IF EXISTS trg_events_partition ON events;
      DROP FUNCTION IF EXISTS events_insert_trigger();
      DROP FUNCTION IF EXISTS ensure_month_partition(timestamptz);
      DROP TABLE IF EXISTS events CASCADE;
      DROP TABLE IF EXISTS cameras CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);
  }
}
