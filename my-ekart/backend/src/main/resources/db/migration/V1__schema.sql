-- My-Ekart schema (Phase 20). Money is stored in paise (BIGINT), never as a
-- floating-point number. Every table has created_at for support and audits.

CREATE TABLE category (
  id          VARCHAR(40) PRIMARY KEY,
  name        VARCHAR(80)  NOT NULL,
  description VARCHAR(200) NOT NULL
);

CREATE TABLE product (
  id           UUID PRIMARY KEY,
  slug         VARCHAR(120) NOT NULL UNIQUE,
  name         VARCHAR(160) NOT NULL,
  category_id  VARCHAR(40)  NOT NULL REFERENCES category (id),
  description  VARCHAR(500) NOT NULL,
  price_paise  BIGINT       NOT NULL CHECK (price_paise > 0),
  mrp_paise    BIGINT       NOT NULL CHECK (mrp_paise >= price_paise),
  rating       NUMERIC(2,1) NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  review_count INTEGER      NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  stock        INTEGER      NOT NULL CHECK (stock >= 0),
  active       BOOLEAN      NOT NULL DEFAULT TRUE,
  image        VARCHAR(200) NOT NULL,
  created_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  version      BIGINT       NOT NULL DEFAULT 0  -- optimistic locking (@Version)
);
CREATE INDEX product_category_idx ON product (category_id) WHERE active;

-- Customers and staff in one table; staff have a role, customers do not.
CREATE TABLE app_user (
  id            UUID PRIMARY KEY,
  email         VARCHAR(200) NOT NULL UNIQUE,
  full_name     VARCHAR(120) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,          -- bcrypt
  role          VARCHAR(30)  CHECK (role IN ('ADMIN', 'CATALOG_MANAGER', 'CATALOG_EDITOR', 'SUPPORT')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE cart_line (
  id         UUID PRIMARY KEY,
  cart_id    UUID    NOT NULL,
  product_id UUID    NOT NULL REFERENCES product (id),
  quantity   INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 10),
  UNIQUE (cart_id, product_id)
);

CREATE SEQUENCE order_number_seq START 130000;

CREATE TABLE customer_order (
  id           UUID PRIMARY KEY,
  number       VARCHAR(20) NOT NULL UNIQUE,
  user_id      UUID        NOT NULL REFERENCES app_user (id),
  cart_id      UUID,
  status       VARCHAR(20) NOT NULL CHECK (status IN
                 ('PENDING_PAYMENT', 'PAID', 'PAYMENT_FAILED', 'PLACED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED')),
  total_paise  BIGINT      NOT NULL CHECK (total_paise > 0),
  item_count   INTEGER     NOT NULL CHECK (item_count > 0),
  shipping_address JSONB   NOT NULL,
  placed_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX customer_order_user_idx ON customer_order (user_id, placed_at DESC);

CREATE TABLE order_line (
  order_id    UUID    NOT NULL REFERENCES customer_order (id) ON DELETE CASCADE,
  product_id  UUID    NOT NULL REFERENCES product (id),
  name        VARCHAR(160) NOT NULL,              -- copied: products change, orders must not
  price_paise BIGINT  NOT NULL,
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_id)
);

-- Idempotency keys: the PRIMARY KEY makes two concurrent requests with the
-- same key impossible to both succeed. Rows expire after 24 hours.
CREATE TABLE idempotency_key (
  user_id         UUID        NOT NULL REFERENCES app_user (id),
  key             VARCHAR(64) NOT NULL,
  fingerprint     CHAR(64)    NOT NULL,           -- SHA-256 of the request
  response_status INTEGER,                        -- NULL while the first request is running
  response_body   JSONB,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key)
);

CREATE TABLE payment_session (
  id         VARCHAR(40) PRIMARY KEY,             -- the provider's id
  order_id   UUID        NOT NULL UNIQUE REFERENCES customer_order (id),
  amount_paise BIGINT    NOT NULL,
  status     VARCHAR(12) NOT NULL CHECK (status IN ('open', 'succeeded', 'failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Webhook events already processed: providers deliver at least once.
CREATE TABLE processed_event (
  id           VARCHAR(60) PRIMARY KEY,
  type         VARCHAR(40) NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Append-only audit log. The application role gets INSERT and SELECT only.
CREATE TABLE audit_entry (
  id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at     TIMESTAMPTZ  NOT NULL DEFAULT now(),
  actor  VARCHAR(120) NOT NULL,
  action VARCHAR(40)  NOT NULL,
  target VARCHAR(200) NOT NULL,
  detail VARCHAR(500) NOT NULL
);

CREATE TABLE review (
  id         UUID PRIMARY KEY,
  product_id UUID        NOT NULL REFERENCES product (id),
  author     VARCHAR(80) NOT NULL,
  rating     SMALLINT    NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title      VARCHAR(120) NOT NULL,
  body       VARCHAR(2000) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX review_product_idx ON review (product_id, created_at DESC);
