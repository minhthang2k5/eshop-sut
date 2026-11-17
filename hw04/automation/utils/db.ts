/**
 * Fixture DB cho các case BVA cần bộ sản phẩm có kiểm soát (ví dụ chỉ có 1 sản phẩm tên "a").
 * Ghi thẳng vào backend/database.sqlite (backend đọc DB ở mỗi request nên thấy ngay dữ liệu mới),
 * và luôn trả về hàm khôi phục để gọi trong finally.
 */
import { createRequire } from 'node:module';
import path from 'node:path';

const DB_PATH = path.resolve(__dirname, '../../../backend/database.sqlite');
const requireFromBackend = createRequire(path.resolve(__dirname, '../../../backend/package.json'));
// sqlite3 được cài trong backend/, không thêm phụ thuộc mới cho bộ test.
const sqlite3 = requireFromBackend('sqlite3');

export interface ProductRow {
  id?: number;
  name: string;
  price: number;
  description?: string;
  imageUrl?: string | null;
  category_id?: number;
}

function open(): any {
  return new sqlite3.Database(DB_PATH);
}
function all(db: any, sql: string, params: unknown[] = []): Promise<any[]> {
  return new Promise((resolve, reject) => db.all(sql, params, (e: Error | null, rows: any[]) => (e ? reject(e) : resolve(rows))));
}
function run(db: any, sql: string, params: unknown[] = []): Promise<void> {
  return new Promise((resolve, reject) => db.run(sql, params, (e: Error | null) => (e ? reject(e) : resolve())));
}
function close(db: any): Promise<void> {
  return new Promise((resolve) => db.close(() => resolve()));
}

async function insertAll(db: any, rows: ProductRow[]): Promise<void> {
  for (const r of rows) {
    await run(
      db,
      'INSERT INTO products (id, name, price, description, imageUrl, category_id) VALUES (?, ?, ?, ?, ?, ?)',
      [r.id ?? null, r.name, r.price, r.description ?? '', r.imageUrl ?? null, r.category_id ?? 1],
    );
  }
}

/** Thay toàn bộ bảng products bằng `rows`. Trả về hàm khôi phục dữ liệu cũ. */
export async function replaceProducts(rows: ProductRow[]): Promise<() => Promise<void>> {
  const db = open();
  const backup = await all(db, 'SELECT * FROM products ORDER BY id');
  await run(db, 'DELETE FROM products');
  await insertAll(db, rows);
  await close(db);

  return async () => {
    const restoreDb = open();
    await run(restoreDb, 'DELETE FROM products');
    await insertAll(restoreDb, backup);
    await close(restoreDb);
  };
}

// ---------------------------------------------------------------- FR-19: bảng users

export interface UserRow {
  id?: number;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'user' | string;
  phone?: string | null;
  shipping_address?: string | null;
}

async function insertRows(db: any, table: string, rows: Record<string, unknown>[]): Promise<void> {
  for (const r of rows) {
    const cols = Object.keys(r).filter((k) => r[k] !== undefined);
    await run(db, `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`, cols.map((k) => r[k]));
  }
}

/**
 * Giữ lại các user có id trong `keepIds` (ví dụ Admin đang đăng nhập), xóa các user khác và chèn `rows`.
 * Trả về hàm khôi phục toàn bộ bảng users như trước (giữ nguyên id, số lần đăng nhập sai...).
 */
export async function replaceUsers(rows: UserRow[], keepIds: number[]): Promise<() => Promise<void>> {
  const db = open();
  const backup = await all(db, 'SELECT * FROM users ORDER BY id');
  await run(db, 'BEGIN');
  await run(db, `DELETE FROM users WHERE id NOT IN (${keepIds.map(() => '?').join(', ') || 'NULL'})`, keepIds);
  await insertRows(db, 'users', rows as unknown as Record<string, unknown>[]);
  await run(db, 'COMMIT');
  await close(db);
  return async () => {
    const r = open();
    await run(r, 'BEGIN');
    await run(r, 'DELETE FROM users');
    await insertRows(r, 'users', backup);
    await run(r, 'COMMIT');
    await close(r);
  };
}

/** Đọc bảng users trực tiếp từ DB (oracle độc lập với API đang kiểm thử). */
export async function readUsers(): Promise<{ id: number; email: string; role: string }[]> {
  const db = open();
  const rows = await all(db, 'SELECT id, email, role FROM users ORDER BY id');
  await close(db);
  return rows;
}

/**
 * Lỗi DB thật cho thao tác xóa: trigger chặn DELETE user có email `email` (SQLite RAISE ABORT).
 * Trả về hàm gỡ trigger.
 */
export async function blockUserDelete(email: string): Promise<() => Promise<void>> {
  const db = open();
  const safe = email.replace(/'/g, "''");
  await run(db, `CREATE TRIGGER fr19_block_delete BEFORE DELETE ON users WHEN OLD.email = '${safe}' BEGIN SELECT RAISE(ABORT, 'fr19 fixture: delete blocked'); END`);
  await close(db);
  return async () => {
    const r = open();
    await run(r, 'DROP TRIGGER IF EXISTS fr19_block_delete');
    await close(r);
  };
}

/**
 * Lỗi DB thật cho thao tác đọc: tạm đổi tên bảng users nên mọi truy vấn users đều lỗi.
 * Trả về hàm đổi tên lại. Chỉ gọi sau khi đã lấy token (đăng nhập cũng đọc bảng users).
 */
export async function breakUsersTable(): Promise<() => Promise<void>> {
  const db = open();
  await run(db, 'ALTER TABLE users RENAME TO users_fr19_broken');
  await close(db);
  return async () => {
    const r = open();
    await run(r, 'ALTER TABLE users_fr19_broken RENAME TO users');
    await close(r);
  };
}
