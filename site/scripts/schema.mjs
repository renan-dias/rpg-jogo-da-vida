import { neon } from '@neondatabase/serverless';
import fs from 'fs';
for (const l of fs.readFileSync('.env.local','utf8').split('\n')) { const m=l.match(/^([A-Z_]+)="?(.*?)"?$/); if(m) process.env[m[1]]??=m[2]; }
const sql = neon(process.env.DATABASE_URL);
await sql`CREATE TABLE IF NOT EXISTS salas (codigo text PRIMARY KEY, estado jsonb NOT NULL, versao int NOT NULL DEFAULT 1, criado timestamptz DEFAULT now(), atualizado timestamptz DEFAULT now())`;
await sql`CREATE TABLE IF NOT EXISTS eventos (id bigserial PRIMARY KEY, sala text NOT NULL, alvo text NOT NULL, dados jsonb NOT NULL, criado timestamptz DEFAULT now())`;
await sql`CREATE INDEX IF NOT EXISTS eventos_sala ON eventos(sala, id)`;
await sql`CREATE TABLE IF NOT EXISTS fotos (sala text, chave text, dados text, PRIMARY KEY(sala, chave))`;
await sql`CREATE TABLE IF NOT EXISTS posts (id bigserial PRIMARY KEY, sala text NOT NULL, app text NOT NULL, autor jsonb NOT NULL, texto text, imagem text, curtidas jsonb DEFAULT '[]', reposts jsonb DEFAULT '[]', comentarios jsonb DEFAULT '[]', apagado boolean DEFAULT false, criado timestamptz DEFAULT now(), atualizado timestamptz DEFAULT now())`;
await sql`CREATE INDEX IF NOT EXISTS posts_sala ON posts(sala, atualizado)`;
console.log('schema ok');
