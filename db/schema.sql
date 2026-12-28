CREATE TABLE IF NOT EXISTS requests (
  id           BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ref          TEXT NOT NULL UNIQUE,
  business     TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email        TEXT NOT NULL,
  phone        TEXT,
  kind         TEXT NOT NULL CHECK (kind IN ('one_page','business_site','online_shop','web_app')),
  details      TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'new'
               CHECK (status IN ('new','contacted','quoted','accepted','building','live','declined')),
  quote_cents  INTEGER CHECK (quote_cents > 0),
  is_demo      BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Every status change is recorded, so the client's tracking page can show a history.
CREATE TABLE IF NOT EXISTS events (
  id         BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id BIGINT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  status     TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS requests_list_idx ON requests (is_demo, created_at DESC);
CREATE INDEX IF NOT EXISTS events_request_idx ON events (request_id, created_at);
