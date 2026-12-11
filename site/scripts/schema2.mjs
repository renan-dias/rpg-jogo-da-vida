import { neon } from '@neondatabase/serverless';
import fs from 'fs';
for (const l of fs.readFileSync('.env.local','utf8').split('\n')) { const m=l.match(/^([A-Z_]+)="?(.*?)"?$/); if(m) process.env[m[1]]??=m[2]; }
const sql = neon(process.env.DATABASE_URL);
await sql`CREATE SEQUENCE IF NOT EXISTS seqg`;
await sql`CREATE TABLE IF NOT EXISTS jogadores (sala text NOT NULL, id text NOT NULL, token text NOT NULL, dados jsonb NOT NULL, seq bigint NOT NULL DEFAULT nextval('seqg'), PRIMARY KEY (sala, id))`;
await sql`CREATE INDEX IF NOT EXISTS jogadores_seq ON jogadores(sala, seq)`;
await sql`ALTER TABLE posts ADD COLUMN IF NOT EXISTS seq bigint NOT NULL DEFAULT nextval('seqg')`;
await sql`CREATE INDEX IF NOT EXISTS posts_seq ON posts(sala, seq)`;
console.log('ok');
