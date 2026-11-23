import json
import statistics
import openpyxl

SRC = "/Users/bytedance/.trae-cn/attachments/c68dae36-ffd0-4e35-96b8-4bef4257ddc3_19073d6b-4232-49d3-ac5b-146a1a9e0373_数据11.20所有.xlsx"
OUT = "/Users/bytedance/Documents/Trae-CN/temp_20261120_01/recruitment-funnel/personal-data.js"
NAME = "马依晴"

wb = openpyxl.load_workbook(SRC, data_only=True)
ws = wb.active
rows = list(ws.iter_rows(values_only=True))
header, total_row, hr_rows = rows[0], rows[1], rows[2:]
idx = {h: i for i, h in enumerate(header)}

def g(row, key):
    v = row[idx[key]]
    return v

me = next(r for r in hr_rows if r[0] == NAME)

def num(v):
    if isinstance(v, (int, float)):
        return round(v, 6)
    return v

me_full = {h: num(v) for h, v in zip(header, me)}
team_full = {h: num(v) for h, v in zip(header, total_row)}

# 基准：在有最小样本量的活跃 HR 中计算中位数与她的分位
def benchmark(rate_key, denom_key, min_n):
    pool = []
    for r in hr_rows:
        denom = g(r, denom_key)
        rate = g(r, rate_key)
        if isinstance(denom, (int, float)) and denom >= min_n and isinstance(rate, (int, float)):
            pool.append((r[0], rate, denom))
    vals = sorted(x[1] for x in pool)
    med = statistics.median(vals)
    my_rate = g(me, rate_key)
    below = sum(1 for v in vals if v < my_rate)
    rank_asc = below + 1  # 从小到大的名次
    return {
        "sampleSize": len(pool),
        "median": round(med, 6),
        "p25": round(vals[max(0, int(len(vals) * 0.25) - 1)], 6),
        "p75": round(vals[min(len(vals) - 1, int(len(vals) * 0.75))], 6),
        "myRate": round(my_rate, 6) if isinstance(my_rate, (int, float)) else None,
        "percentile": round(below / len(vals) * 100, 1),  # 低于她的人占比=她的分位
        "rankDesc": len(vals) - below,                    # 从高到低名次
        "minDenom": min_n
    }

benchmarks = {
    "筛选通过率": benchmark("筛选通过率", "筛选简历", 20),
    "评估通过率": benchmark("评估通过率", "安排评估", 20),
    "1 面通过率": benchmark("1 面通过率", "1 面完成", 10),
    "2 面通过率": benchmark("2 面通过率", "2 面完成", 5),
    "Offer 接受率": benchmark("Offer 接受率", "发放 Offer 的投递数", 3)
}

payload = {
    "meta": {
        "name": NAME,
        "sourceFile": "数据11.20所有.xlsx",
        "snapshotDate": "2026-11-20",
        "caliber": "按操作时间统计的个人各环节实际发生量（事件口径）；大盘为全团队 132 位 HR 总计行",
        "note": "面试 2 面及以后样本量小（个位数），率值波动大，仅作参考；Offer/入职为 0 受跨期时滞影响，不代表最终零产出"
    },
    "me": me_full,
    "team": team_full,
    "benchmarks": benchmarks
}

with open(OUT, "w", encoding="utf-8") as f:
    f.write("/**\n * 马依晴个人诊断数据 · 由 数据11.20所有.xlsx 自动提取（复跑 extract_personal.py 刷新）\n */\n")
    f.write("window.PERSONAL_DATA = ")
    f.write(json.dumps(payload, ensure_ascii=False, separators=(",", ":")))
    f.write(";\n")

print("written", OUT)
for k, v in benchmarks.items():
    print(k, "=> 她:", v["myRate"], "| 中位:", v["median"], "| 分位:", v["percentile"], "| 样本HR:", v["sampleSize"], "| 降序名次:", v["rankDesc"])
