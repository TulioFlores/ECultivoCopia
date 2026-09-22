CREATE TABLE IF NOT EXISTS push_tokens (
  token TEXT PRIMARY KEY,
  usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS push_tokens_usuario_idx ON push_tokens(usuario_id);
CREATE TABLE IF NOT EXISTS push_cooldowns (
  dispositivo_id UUID NOT NULL REFERENCES dispositivos(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  enviado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (dispositivo_id, titulo)
);
