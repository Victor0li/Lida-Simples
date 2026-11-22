
-- ============================================
-- LIDA
-- BANCO DE DADOS POSTGRESQL
-- ============================================


-- 1. USUARIO

CREATE TABLE usuario (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    telefone VARCHAR(20) NOT NULL
);


-- 2. PROPRIEDADE

CREATE TABLE propriedade (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER NOT NULL,
    nome VARCHAR(150) NOT NULL,
    municipio VARCHAR(100),
    estado VARCHAR(2),

    FOREIGN KEY (usuario_id) REFERENCES usuario(id)
);


-- 3. ANIMAL

CREATE TABLE animal (
    id SERIAL PRIMARY KEY,
    propriedade_id INTEGER NOT NULL,
    identificacao VARCHAR(100) NOT NULL,
    sexo VARCHAR(10) NOT NULL,
    raca VARCHAR(100),
    status VARCHAR(20) DEFAULT 'ATIVO',

    FOREIGN KEY (propriedade_id) REFERENCES propriedade(id),

    UNIQUE (propriedade_id, identificacao)
);


-- 5. PESAGEM

CREATE TABLE pesagem (
    id SERIAL PRIMARY KEY,
    animal_id INTEGER NOT NULL,
    data DATE NOT NULL,
    peso_kg DECIMAL(10,2) NOT NULL,

    FOREIGN KEY (animal_id) REFERENCES animal(id)
);


-- 6. PRODUTO SANITARIO

CREATE TABLE produto_sanitario (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    fabricante VARCHAR(150),
    carencia_dias INTEGER NOT NULL DEFAULT 0
);


-- 7. MANEJO

CREATE TABLE manejo (
    id SERIAL PRIMARY KEY,
    animal_id INTEGER NOT NULL,
    produto_sanitario_id INTEGER,
    data DATE NOT NULL,
    prazo DATE,
    tipo VARCHAR(20) NOT NULL,
    descricao TEXT,

    FOREIGN KEY (animal_id) REFERENCES animal(id),
    FOREIGN KEY (produto_sanitario_id)
        REFERENCES produto_sanitario(id)
);


-- 8. ALIMENTO

CREATE TABLE alimento (
    id SERIAL PRIMARY KEY,
    propriedade_id INTEGER NOT NULL,
    nome VARCHAR(150) NOT NULL,
    unidade VARCHAR(10) NOT NULL,
    quantidade_disponivel DECIMAL(12,3) DEFAULT 0,

    FOREIGN KEY (propriedade_id) REFERENCES propriedade(id)
);


-- 9. REGISTRO ALIMENTAR

CREATE TABLE registro_alimentar (
    id SERIAL PRIMARY KEY,
    animal_id INTEGER NOT NULL,
    alimento_id INTEGER NOT NULL,
    data DATE NOT NULL,
    quantidade DECIMAL(12,3) NOT NULL,

    FOREIGN KEY (animal_id) REFERENCES animal(id),
    FOREIGN KEY (alimento_id) REFERENCES alimento(id)
);


-- 10. CONTROLE DE CARENCIA

CREATE TABLE controle_carencia (
    id SERIAL PRIMARY KEY,
    animal_id INTEGER NOT NULL,
    produto_sanitario_id INTEGER NOT NULL,
    manejo_id INTEGER NOT NULL UNIQUE,
    data_inicio DATE NOT NULL,
    data_fim DATE NOT NULL,
    status VARCHAR(20) NOT NULL,

    FOREIGN KEY (animal_id) REFERENCES animal(id),
    FOREIGN KEY (produto_sanitario_id)
        REFERENCES produto_sanitario(id),
    FOREIGN KEY (manejo_id) REFERENCES manejo(id)
);
