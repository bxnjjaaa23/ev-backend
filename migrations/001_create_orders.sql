-- Migration: create orders and order_detail tables
-- Run with: psql -h $DB_HOST -U $DB_USER -d $DB_NAME -p $DB_PORT -f 001_create_orders.sql

CREATE TABLE IF NOT EXISTS ordenes (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL,
  total NUMERIC(12,2) NOT NULL,
  fecha TIMESTAMP WITHOUT TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orden_detalle (
  id SERIAL PRIMARY KEY,
  orden_id INTEGER NOT NULL REFERENCES ordenes(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario NUMERIC(12,2) NOT NULL
);
