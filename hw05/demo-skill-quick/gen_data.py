"""Quick-demo data (fixed seed, stdlib only): 150 accounts + 150 profile rows."""
import csv, random
from pathlib import Path
random.seed(2026)
d = Path(__file__).resolve().parent / "data"; d.mkdir(exist_ok=True)
N = 150
with (d / "users.csv").open("w", encoding="utf-8", newline="") as f:
    w = csv.writer(f); w.writerow(["name", "email", "password"])
    for i in range(1, N + 1): w.writerow([f"Demo User {i:04d}", f"demo{i:04d}@eshop.test", "Demo@1234"])
streets = ["Nguyễn Huệ, Quận 1", "Lê Lợi, Quận 1", "Trần Hưng Đạo, Quận 5", "Điện Biên Phủ, Bình Thạnh", "Phan Xích Long, Phú Nhuận"]
with (d / "profiles.csv").open("w", encoding="utf-8", newline="") as f:
    w = csv.writer(f, quoting=csv.QUOTE_ALL); w.writerow(["shipping_address", "phone", "amount"])
    for _ in range(N): w.writerow([f"{random.randint(1, 999)} {random.choice(streets)}, TP.HCM", f"09{random.randint(10000000, 99999999)}", random.choice([4000000, 6000000, 10000000, 28000000])])
print("wrote users.csv and profiles.csv,", N, "rows each")
