import json
import openpyxl

SRC = "/Users/bytedance/.trae-cn/attachments/c68dae36-ffd0-4e35-96b8-4bef4257ddc3_19073d6b-4232-49d3-ac5b-146a1a9e0373_数据11.20所有.xlsx"
OUT = "/Users/bytedance/Documents/Trae-CN/temp_20261120_01/recruitment-funnel/team-data.js"

wb = openpyxl.load_workbook(SRC, data_only=True)
ws = wb.active
rows = list(ws.iter_rows(values_only=True))
header, total_row, hr_rows = rows[0], rows[1], rows[2:]

def num(v):
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return round(v, 6)
    return v

# 团队总计：全字段
team = {h: num(v) for h, v in zip(header, total_row)}

# HR 明细：关键字段
keep = [
    '新建投递', '终止的投递', '筛选简历', '筛选通过', '筛选通过率', '完成筛选平均耗时（天）',
    '安排评估', '评估通过', '评估通过率', '安排面试人数',
    '1 面完成', '1 面通过', '1 面通过率', '2 面通过', '2 面通过率',
    '3 面通过', '3 面通过率', '4 面通过', '4 面通过率', '5 面及以上通过', '5 面及以上通过率',
    '申请 Offer 的投递数', '发放 Offer 的投递数', '接受 Offer 的投递数', 'Offer 接受率',
    '拒绝 Offer 的投递数', '待入职', '已入职', '入职率',
    '简历筛选 - Offer 转化率', '简历筛选 - 入职转化率'
]
hrs = []
for r in hr_rows:
    item = {'name': r[0]}
    for k in keep:
        item[k] = num(r[header.index(k)])
    hrs.append(item)

payload = {
    'meta': {
        'sourceFile': '数据11.20所有.xlsx',
        'source': '飞书招聘 People · 招聘工作量统计导出（全团队）',
        'snapshotDate': '2026-11-20',
        'caliber': '按操作时间统计的各环节实际发生量（事件口径），非在池快照；跨环节含不同批次候选人，部分相邻步骤非严格单调',
        'hrCount': len(hrs),
        'reconcile': '总计行为系统官方口径；个人行合计在筛选/评估环节略高于总计（跨 HR 交接重复计数），投递、Offer、入职完全勾稽'
    },
    'team': team,
    'hrs': hrs
}

with open(OUT, 'w', encoding='utf-8') as f:
    f.write('/**\n')
    f.write(' * 团队与 HR 分析数据 · 由 数据11.20所有.xlsx 自动提取（勿手改，重新导出后跑提取脚本覆盖）\n')
    f.write(' * 提取时间：2026-11-20\n */\n')
    f.write('window.TEAM_DATA = ')
    f.write(json.dumps(payload, ensure_ascii=False, separators=(',', ':')))
    f.write(';\n')

print('written', OUT)
print('team keys:', len(team), '| hr rows:', len(hrs))
