"""Generate the CSV test data for HW05 (WF3 — cart + coupon purchase).

Usage:  python hw05/scripts/gen_data.py [--users 10000] [--lockout 300]
Output: hw05/data/*.csv  (UTF-8, header row, comma separated)

All accounts are fake test accounts on the local SUT (domain eshop.test).
They are created by the JMeter setUp Thread Group through POST /api/register,
because the backend drops and re-seeds its database on every start.
"""
from __future__ import annotations

import argparse
import csv
import random
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"
PASSWORD = "Perf@1234"          # test-only password for generated accounts
WRONG_PASSWORD = "Wrong@0000"    # used for the failed-login (lockout) requests
SEED = 23120354                  # fixed seed -> the same files every time


def write(name: str, header: list[str], rows: list[list]) -> None:
    path = DATA / name
    with path.open("w", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)
    print(f"{path.relative_to(DATA.parent.parent)}: {len(rows)} rows")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--users", type=int, default=10000)
    ap.add_argument("--lockout", type=int, default=300)
    args = ap.parse_args()
    rnd = random.Random(SEED)
    DATA.mkdir(parents=True, exist_ok=True)

    # Shoppers: one row per account, recycled by JMeter when the file ends.
    write("users.csv", ["name", "email", "password"],
          [[f"Perf User {i:04d}", f"perf{i:04d}@eshop.test", PASSWORD] for i in range(1, args.users + 1)])

    # Accounts that only receive wrong-password logins (keeps shoppers unlocked).
    write("lockout_users.csv", ["name", "email", "password", "wrong_password"],
          [[f"Lockout User {i:02d}", f"lock{i:02d}@eshop.test", PASSWORD, WRONG_PASSWORD]
           for i in range(1, args.lockout + 1)])

    # Search keywords and the minimum number of products each must return (seed data has 5 products).
    write("search_terms.csv", ["keyword", "min_results"], [
        ["iPhone", 1], ["Samsung", 1], ["MacBook", 1], ["AirPods", 1], ["Keychron", 1],
        ["Pro", 3], ["iphone", 1], ["Tai nghe", 1], ["Bàn phím", 1], ["Galaxy", 1],
        ["M3", 1], ["Q1", 1], ["xyz-khong-ton-tai", 0],
    ])

    # Two products per iteration: product ids 1..5 with a quantity of 1..2.
    ids = [1, 2, 3, 4, 5]
    pairs = []
    for _ in range(50):
        a, b = rnd.sample(ids, 2)
        pairs.append([a, rnd.randint(1, 2), b, rnd.randint(1, 2)])
    write("cart_items.csv", ["product_id_1", "qty_1", "product_id_2", "qty_2"], pairs)

    # Coupon mix for one checkout. expected: valid -> 200 (or 400 "đã đạt giới hạn" for a returning user),
    # expired -> 400, not_found -> 404. Weights: SAVE10 30%, BIGBUY 25%, VIP100 25%, EXPIRED 10%, NOPE 10%.
    coupons = (["SAVE10", "valid"],) * 6 + (["BIGBUY", "valid"],) * 5 + (["VIP100", "valid"],) * 5 \
        + (["EXPIRED", "expired"],) * 2 + (["NOPE2026", "not_found"],) * 2
    coupons = [list(c) for c in coupons]
    rnd.shuffle(coupons)
    write("coupons.csv", ["code", "expected"], coupons)

    streets = ["Nguyễn Văn Cừ", "Lê Lợi", "Trần Hưng Đạo", "Võ Văn Kiệt", "Hai Bà Trưng",
               "Điện Biên Phủ", "Cách Mạng Tháng 8", "Nguyễn Thị Minh Khai", "Pasteur", "Lý Thường Kiệt"]
    districts = ["Quận 1", "Quận 3", "Quận 5", "Quận 10", "Bình Thạnh", "Phú Nhuận", "Tân Bình", "Gò Vấp"]
    write("addresses.csv", ["shipping_address"],
          [[f"{rnd.randint(1, 999)} {rnd.choice(streets)}, {rnd.choice(districts)}, TP.HCM"] for _ in range(30)])


if __name__ == "__main__":
    main()
