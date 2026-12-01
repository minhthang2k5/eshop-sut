"""Generate the CSV test data for HW05 (WF3 — cart + coupon purchase).

Usage:  python hw05/scripts/gen_data.py [--users 10000] [--lockout 300]   -> data used by Load/Spike/Soak
        python hw05/scripts/gen_data.py --stress [--users 32000] [--lockout 1000]   -> separate larger pools for Stress
        python hw05/scripts/gen_data.py --soak [--users 40000] [--lockout 1000]   -> separate larger pools for Soak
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
    ap.add_argument("--lockout", type=int, default=None)
    ap.add_argument("--soak", action="store_true",
                    help="write only users_soak.csv / lockout_users_soak.csv (40,000 shoppers: 1,000 VU for 12 minutes)")
    ap.add_argument("--stress", action="store_true",
                    help="write only users_stress.csv / lockout_users_stress.csv (larger pools, different emails)")
    args = ap.parse_args()
    rnd = random.Random(SEED)
    DATA.mkdir(parents=True, exist_ok=True)

    if args.stress:
        # Stress runs ~30,000 iterations at a 2,200 VU peak; every iteration needs a fresh shopper
        # (a coupon can be used only 1-2 times per user), so the pools are larger and use other
        # e-mail prefixes. The Load data files are left untouched so the recorded Load run stays reproducible.
        n_users = args.users if args.users != 10000 else 32000
        n_lock = args.lockout or 1000
        write("users_stress.csv", ["name", "email", "password"],
              [[f"Stress User {i:05d}", f"stress{i:05d}@eshop.test", PASSWORD] for i in range(1, n_users + 1)])
        write("lockout_users_stress.csv", ["name", "email", "password", "wrong_password"],
              [[f"Stress Lockout {i:04d}", f"slock{i:04d}@eshop.test", PASSWORD, WRONG_PASSWORD]
               for i in range(1, n_lock + 1)])
        return
    if args.soak:
        # Soak holds 1,000 VU for 12 minutes: ~35,000 iterations, one fresh shopper each (coupon limit 1-2 per user).
        n_users = args.users if args.users != 10000 else 40000
        n_lock = args.lockout or 1000
        write("users_soak.csv", ["name", "email", "password"],
              [[f"Soak User {i:05d}", f"soak{i:05d}@eshop.test", PASSWORD] for i in range(1, n_users + 1)])
        write("lockout_users_soak.csv", ["name", "email", "password", "wrong_password"],
              [[f"Soak Lockout {i:04d}", f"klock{i:04d}@eshop.test", PASSWORD, WRONG_PASSWORD]
               for i in range(1, n_lock + 1)])
        return
    args.lockout = args.lockout or 300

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
