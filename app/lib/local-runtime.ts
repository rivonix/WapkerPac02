import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

type SqlValue = string | number | bigint | Uint8Array | null;

type NodeSqliteStatement = {
  all: (...params: SqlValue[]) => Record<string, unknown>[];
  get: (...params: SqlValue[]) => Record<string, unknown> | undefined;
  run: (...params: SqlValue[]) => { changes?: number | bigint; lastInsertRowid?: number | bigint };
};

type NodeSqliteDatabase = {
  exec: (sql: string) => void;
  prepare: (sql: string) => NodeSqliteStatement;
  close: () => void;
};

type NodeSqliteModule = {
  DatabaseSync: new (location: string) => NodeSqliteDatabase;
};

export type LocalD1Result<T = Record<string, unknown>> = {
  results: T[];
  success: boolean;
  meta: { changes: number };
};

export type LocalD1PreparedStatement = {
  sql: string;
  params: SqlValue[];
  bind: (...values: unknown[]) => LocalD1PreparedStatement;
  all: <T = Record<string, unknown>>() => Promise<LocalD1Result<T>>;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  run: () => Promise<LocalD1Result<never>>;
};

export type LocalD1Database = {
  prepare: (sql: string) => LocalD1PreparedStatement;
  batch: <T = Record<string, unknown>>(statements: LocalD1PreparedStatement[]) => Promise<LocalD1Result<T>[]>;
};

export type LocalR2HttpMetadata = {
  contentType?: string;
  cacheControl?: string;
};

export type LocalR2PutOptions = {
  httpMetadata?: LocalR2HttpMetadata;
  customMetadata?: Record<string, string>;
};

export type LocalR2Object = {
  key: string;
  body: Uint8Array<ArrayBuffer>;
  httpEtag: string;
  httpMetadata?: LocalR2HttpMetadata;
  customMetadata?: Record<string, string>;
  arrayBuffer: () => Promise<ArrayBuffer>;
  writeHttpMetadata: (headers: Headers) => void;
};

export type LocalR2Bucket = {
  put: (key: string, value: Uint8Array | ArrayBuffer | string, options?: LocalR2PutOptions) => Promise<void>;
  get: (key: string) => Promise<LocalR2Object | null>;
  delete: (key: string) => Promise<void>;
};

type StoredMeta = {
  key: string;
  httpEtag: string;
  httpMetadata?: LocalR2HttpMetadata;
  customMetadata?: Record<string, string>;
};

function normalizeParam(value: unknown): SqlValue {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') return value;
  if (value instanceof Uint8Array) return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  return String(value);
}

function loadSqliteModule(): NodeSqliteModule {
  const proc = process as NodeJS.Process & {
    getBuiltinModule?: (id: string) => unknown;
  };
  const mod = proc.getBuiltinModule?.('node:sqlite') as NodeSqliteModule | undefined;
  if (!mod?.DatabaseSync) {
    throw new Error('Node.js built-in node:sqlite module is unavailable in this runtime.');
  }
  return mod;
}

function openSqlite(dbPath: string): NodeSqliteDatabase {
  const { DatabaseSync } = loadSqliteModule();
  if (dbPath !== ':memory:') {
    try {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
      const db = new DatabaseSync(dbPath);
      db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
      return db;
    } catch {
      // Fall back to in-memory SQLite if the filesystem is read-only.
    }
  }
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA busy_timeout = 5000;');
  return db;
}

function cloneRows<T>(rows: Record<string, unknown>[]): T[] {
  return rows.map((row) => ({ ...row }) as T);
}

export function createLocalD1(dbPath = path.join(/*turbopackIgnore: true*/ process.cwd(), '.data', 'wapkerpac.sqlite')): LocalD1Database {
  const sqlite = openSqlite(dbPath);

  const executeStatement = <T = Record<string, unknown>>(
    sql: string,
    params: SqlValue[],
  ): LocalD1Result<T> => {
    const trimmed = sql.trim().toUpperCase();
    const stmt = sqlite.prepare(sql);
    const isRead = trimmed.startsWith('SELECT') || trimmed.startsWith('PRAGMA') || trimmed.startsWith('WITH');
    if (isRead) {
      const rows = stmt.all(...params);
      return { results: cloneRows<T>(rows), success: true, meta: { changes: 0 } };
    }
    const result = stmt.run(...params);
    return {
      results: [],
      success: true,
      meta: { changes: Number(result.changes ?? 0) },
    };
  };

  const makeStatement = (sql: string, params: SqlValue[] = []): LocalD1PreparedStatement => ({
    sql,
    params,
    bind: (...values: unknown[]) => makeStatement(sql, values.map(normalizeParam)),
    all: async <T = Record<string, unknown>>() => {
      const rows = sqlite.prepare(sql).all(...params);
      return { results: cloneRows<T>(rows), success: true, meta: { changes: 0 } };
    },
    first: async <T = Record<string, unknown>>() => {
      const row = sqlite.prepare(sql).get(...params);
      return row ? ({ ...row } as T) : null;
    },
    run: async () => {
      const result = sqlite.prepare(sql).run(...params);
      return { results: [], success: true, meta: { changes: Number(result.changes ?? 0) } };
    },
  });

  return {
    prepare: (sql: string) => makeStatement(sql),
    batch: async <T = Record<string, unknown>>(statements: LocalD1PreparedStatement[]) => {
      const results: LocalD1Result<T>[] = [];
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        for (const stmt of statements) {
          results.push(executeStatement<T>(stmt.sql, stmt.params));
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (error) {
        try {
          sqlite.exec('ROLLBACK');
        } catch {
          // Ignore rollback failure when transaction is already closed.
        }
        throw error;
      }
    },
  };
}

function toBytes(value: Uint8Array | ArrayBuffer | string): Uint8Array {
  if (typeof value === 'string') return new TextEncoder().encode(value);
  if (value instanceof Uint8Array) return new Uint8Array(value);
  return new Uint8Array(value);
}

function keyDigest(key: string): string {
  return crypto.createHash('sha256').update(key).digest('hex');
}

function makeR2Object(bytes: Uint8Array, meta: StoredMeta): LocalR2Object {
  const buffer = new ArrayBuffer(bytes.byteLength);
  const copy = new Uint8Array(buffer);
  copy.set(bytes);
  return {
    key: meta.key,
    body: copy,
    httpEtag: meta.httpEtag,
    httpMetadata: meta.httpMetadata,
    customMetadata: meta.customMetadata,
    arrayBuffer: async () => buffer.slice(0),
    writeHttpMetadata: (headers: Headers) => {
      if (meta.httpMetadata?.contentType) headers.set('content-type', meta.httpMetadata.contentType);
      if (meta.httpMetadata?.cacheControl) headers.set('cache-control', meta.httpMetadata.cacheControl);
    },
  };
}

export function createLocalR2(dirPath = path.join(/*turbopackIgnore: true*/ process.cwd(), '.data', 'files')): LocalR2Bucket {
  const memory = new Map<string, { bytes: Uint8Array; meta: StoredMeta }>();
  let useDisk = true;
  try {
    fs.mkdirSync(dirPath, { recursive: true });
  } catch {
    useDisk = false;
  }

  return {
    put: async (key: string, value: Uint8Array | ArrayBuffer | string, options?: LocalR2PutOptions) => {
      const bytes = toBytes(value);
      const httpEtag = `"${crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 32)}"`;
      const meta: StoredMeta = {
        key,
        httpEtag,
        httpMetadata: options?.httpMetadata,
        customMetadata: options?.customMetadata,
      };
      if (useDisk) {
        try {
          const hash = keyDigest(key);
          fs.writeFileSync(path.join(dirPath, `${hash}.bin`), bytes);
          fs.writeFileSync(path.join(dirPath, `${hash}.json`), JSON.stringify(meta));
          return;
        } catch {
          useDisk = false;
        }
      }
      memory.set(key, { bytes, meta });
    },
    get: async (key: string) => {
      if (useDisk) {
        const hash = keyDigest(key);
        const dataFile = path.join(dirPath, `${hash}.bin`);
        const metaFile = path.join(dirPath, `${hash}.json`);
        if (fs.existsSync(dataFile) && fs.existsSync(metaFile)) {
          const bytes = new Uint8Array(fs.readFileSync(dataFile));
          const meta = JSON.parse(fs.readFileSync(metaFile, 'utf-8')) as StoredMeta;
          return makeR2Object(bytes, meta);
        }
      }
      const entry = memory.get(key);
      return entry ? makeR2Object(entry.bytes, entry.meta) : null;
    },
    delete: async (key: string) => {
      if (useDisk) {
        const hash = keyDigest(key);
        for (const ext of ['.bin', '.json']) {
          const target = path.join(dirPath, `${hash}${ext}`);
          if (fs.existsSync(target)) {
            try {
              fs.unlinkSync(target);
            } catch {
              // Ignore unlink races.
            }
          }
        }
      }
      memory.delete(key);
    },
  };
}

type LocalRuntimeEnv = {
  DB: LocalD1Database;
  FILES: LocalR2Bucket;
};

const globalStore = globalThis as typeof globalThis & {
  __wapkerpacLocalEnv?: LocalRuntimeEnv;
};

export const env: LocalRuntimeEnv =
  globalStore.__wapkerpacLocalEnv ??
  (globalStore.__wapkerpacLocalEnv = {
    DB: createLocalD1(),
    FILES: createLocalR2(),
  });
