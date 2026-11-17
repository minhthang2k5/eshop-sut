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
