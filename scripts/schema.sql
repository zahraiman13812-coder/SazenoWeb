CREATE TABLE IF NOT EXISTS sz_admin (id int PRIMARY KEY CHECK(id=1), email text NOT NULL,password text NOT NULL);
CREATE TABLE IF NOT EXISTS sz_session (token text PRIMARY KEY, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS sz_limit (key text PRIMARY KEY, hits int NOT NULL, expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS sz_site (id int PRIMARY KEY CHECK(id=1), data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS sz_item (id serial PRIMARY KEY, data jsonb NOT NULL);
CREATE TABLE IF NOT EXISTS sz_lead (id uuid PRIMARY KEY, created timestamptz DEFAULT now(), data jsonb NOT NULL, status text DEFAULT 'جدید', note text DEFAULT '');
CREATE TABLE IF NOT EXISTS sz_media (id uuid PRIMARY KEY, mime text NOT NULL, content bytea NOT NULL);
