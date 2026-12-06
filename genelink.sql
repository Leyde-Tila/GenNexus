-- Execute no banco gennexus (PostgreSQL). Não apaga dados existentes.
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    senha VARCHAR(60) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'usuario' CHECK (role IN ('usuario','admin')),
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS sessoes (
    id UUID PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    expira_em TIMESTAMPTZ NOT NULL
);
CREATE TABLE IF NOT EXISTS perfis_geneticos (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    nome VARCHAR(100) NOT NULL,
    pais VARCHAR(80) NOT NULL,
    consentimento BOOLEAN NOT NULL DEFAULT FALSE,
    data_cadastro TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS marcadores (
    id SERIAL PRIMARY KEY,
    perfil_id INTEGER NOT NULL REFERENCES perfis_geneticos(id) ON DELETE CASCADE,
    cromossomo INTEGER NOT NULL CHECK (cromossomo BETWEEN 1 AND 22),
    rsid VARCHAR(40) NOT NULL,
    posicao INTEGER NOT NULL CHECK (posicao > 0),
    genotipo VARCHAR(2) NOT NULL CHECK (genotipo ~ '^[ACGT]{2}$'),
    origem_a VARCHAR(40),
    origem_b VARCHAR(40),
    CHECK ((origem_a IS NULL) = (origem_b IS NULL)),
    UNIQUE(perfil_id, rsid),
    UNIQUE(perfil_id, cromossomo, posicao)
);
CREATE INDEX IF NOT EXISTS idx_perfis_usuario ON perfis_geneticos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_sessoes_usuario ON sessoes(usuario_id);

-- Atualização GenNexus: dados opcionais e comunicação privada.
CREATE TABLE IF NOT EXISTS contactos (
    usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
    telefone VARCHAR(30) NOT NULL DEFAULT '',
    whatsapp VARCHAR(30) NOT NULL DEFAULT '',
    email_contato VARCHAR(255) NOT NULL DEFAULT '',
    instagram VARCHAR(80) NOT NULL DEFAULT '',
    cidade VARCHAR(80) NOT NULL DEFAULT '',
    bio VARCHAR(500) NOT NULL DEFAULT '',
    aceita_contato BOOLEAN NOT NULL DEFAULT FALSE,
    compartilha_contato BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE IF NOT EXISTS conversas (
    id SERIAL PRIMARY KEY,
    perfil_a_id INTEGER NOT NULL REFERENCES perfis_geneticos(id) ON DELETE CASCADE,
    perfil_b_id INTEGER NOT NULL REFERENCES perfis_geneticos(id) ON DELETE CASCADE,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (perfil_a_id < perfil_b_id), UNIQUE (perfil_a_id, perfil_b_id)
);
CREATE TABLE IF NOT EXISTS mensagens (
    id SERIAL PRIMARY KEY,
    conversa_id INTEGER NOT NULL REFERENCES conversas(id) ON DELETE CASCADE,
    remetente_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    texto VARCHAR(2000) NOT NULL CHECK (length(trim(texto)) > 0),
    enviada_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_conversas_perfil_b ON conversas(perfil_b_id);
CREATE INDEX IF NOT EXISTS idx_mensagens_conversa ON mensagens(conversa_id,id);
