# Định dạng spec luồng (`*.spec.json`)

Một spec mô tả **một hành trình người dùng**; cùng spec được ghép với nhiều profile để ra các test plan Load/Stress/Spike/Soak.

```jsonc
{
  "name": "WF3 cart + coupon",              // tên thread group
  "server": {"protocol": "http", "host": "localhost", "port": 3000,
             "connect_timeout_ms": 5000, "response_timeout_ms": 30000},
                                             // host/port đổi được lúc chạy: -Jhost=... -Jport=...
  "data_dir": "../data",                     // tương đối với file spec
  "headers": {"Content-Type": "application/json"},
  "token_var": "token",                      // biến dùng cho bước "auth": true
  "think_time_ms": {"min": 1000, "max": 3000},   // mặc định cho mọi bước (Uniform Random Timer)
  "on_sample_error": "startnextloop",        // lỗi ở một bước -> bỏ phần còn lại của vòng
  "slo": {"p95_ms": 2000, "error_rate": 0.01},   // tùy chọn: p99_ms, min_throughput
  "csv": [                                   // CSV Data Set dùng chung cho mọi VU (All threads)
    {"file": "users.csv", "vars": ["u_name", "email", "password"]},
    {"file": "addresses.csv", "vars": ["shipping_address"], "quoted": true}
  ],
  "setup": [                                 // setUp Thread Group, chạy 1 lần / mỗi dòng CSV, trước tải chính
    {"csv": {"file": "users.csv", "vars": ["u_name", "email", "password"]}, "threads": 5,
     "steps": [{"label": "SETUP register", "method": "POST", "path": "/api/register",
                "body": {"name": "${u_name}", "email": "${email}", "password": "${password}"}}]}
  ],
  "steps": [ /* xem bên dưới */ ]
}
```

## Một bước (`steps[]`)

| Trường | Ý nghĩa |
|---|---|
| `label` | Tên sampler, nên đánh số theo thứ tự (`01 Login`). Label bắt đầu bằng `SETUP` bị loại khỏi HTML report và `jtl_stats.py` |
| `group` | `auth` / `read` / `transactional` — để báo cáo theo nhóm endpoint |
| `method`, `path` | HTTP method và đường dẫn (có thể chứa `${var}`) |
| `params` | Query string cho GET, tự URL-encode |
| `body` | JSON object hoặc chuỗi JSON thô (dùng chuỗi khi cần số không có ngoặc kép, ví dụ `"price": ${p_price}`) |
| `auth` | `true` → thêm `Authorization: Bearer ${token}` |
| `extract` | `[{"var": "token", "path": "$.token", "default": "NOT_FOUND"}]` (JSON Extractor) |
| `pre` / `post` | Đoạn Groovy cho JSR223 Pre/PostProcessor (dùng `vars.get/put`, `prev`) |
| `expect_status` | Danh sách mã HTTP hợp lệ, mặc định `[200]`. Mã ngoài danh sách → mẫu lỗi; mã trong danh sách (kể cả 4xx) → mẫu thành công |
| `expect_json` | Mặc định `true`: phản hồi phải là JSON |
| `assert` | Đoạn Groovy kiểm tra nghiệp vụ. Có sẵn: `json` (đã parse), `status` (int), `body`, `vars`, `fail("lý do")` |
| `think_time_ms` | Ghi đè think-time của bước (`{"min":0,"max":0}` để tắt) |
| `if` | Điều kiện If Controller, ví dụ `${__groovy(vars.get("coupon_ok") == "true")}` |
| `percent` | Chỉ chạy bước ở X% số vòng lặp (Throughput Controller) |

## Profile (`profiles/*.json`)

```jsonc
{
  "type": "load",                  // smoke | load | stress | spike | soak | breakpoint
  "listener": "aggregate",         // aggregate | summary | tree | graph | table | response_time_graph
  "start": 0,                      // số VU tại t = 0 (spike thường bắt đầu ở mức nền)
  "stages": [                      // giống k6 options.stages; đường tuyến tính giữa các mốc
    {"duration": "2m", "target": 50}, {"duration": "5m", "target": 50}, {"duration": "2m", "target": 0}
  ],
  "think_time_ms": {"min": 0, "max": 0},   // tùy chọn: ghi đè think-time của spec (smoke nhanh, isolation)
  "max_groups": 24,                // số thread group tối đa dùng để xấp xỉ đường cong
  "rationale": "vì sao chọn các con số này"
}
```
Profile `smoke` dùng `threads` + `loops` thay cho `stages`.

**Cách xấp xỉ đường cong bằng JMeter thuần:** VU thứ *k* bắt đầu khi đường `target` chạm *k* và dừng khi đường rơi xuống dưới *k*. Các VU có thời điểm dừng giống nhau được gom vào một Thread Group (delay = lúc bắt đầu, ramp-up = độ rộng cửa sổ bắt đầu, duration = tới lúc dừng). `build_jmx.py` in bảng các batch để kiểm tra.
