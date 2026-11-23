/**
 * 招聘漏斗看板 · 数据文件
 * -------------------------------------------------------------
 * 数据来源：飞书招聘 People 系统（https://people.bytedance.net/hire）
 * 采集位置：候选人 → 社会招聘 → 社招流程 → 招聘中的职位 →「全部」职位分组
 * 采集方式：浏览器登录后读取看板顶部各阶段标签的实时人数
 * 快照时间：2026-11-20
 *
 * 刷新方法：用同一账号登录 People 系统，进入「候选人」页面，
 *           把顶部各阶段标签上的最新人数替换到下方 systemStages，
 *           并更新 meta.snapshotDate，刷新浏览器即可，无需改动 index.html。
 *
 * 口径说明：各阶段为「当前所处阶段」的在池申请单，互斥且合计 = 全部申请量；
 *           「已入职」为历史累计值，「已终止」含各环节淘汰/撤回/拒绝 Offer。
 */
window.RECRUIT_DATA = {
  meta: {
    source: '飞书招聘 People（people.bytedance.net）',
    scope: '社会招聘 · 社招流程 · 招聘中的职位 · 全部职位',
    snapshotDate: '2026-11-20',
    extractPath: 'People 系统 → 招聘 → 候选人 → 阶段标签人数',
    funnelType: '当前在池阶段分布快照（非历史累计进入量）'
  },

  // 系统原生细分阶段（看板原始口径，互斥，合计 = all）
  systemStages: [
    { key: 'screening',   name: '简历筛选', count: 3687,  group: '筛选评估' },
    { key: 'evaluating',  name: '简历评估', count: 2318,  group: '筛选评估' },
    { key: 'evalPassed',  name: '评估通过', count: 680,   group: '筛选评估' },
    { key: 'interview',   name: '面试中',   count: 238,   group: '面试' },
    { key: 'finalPassed', name: '终面通过', count: 69,    group: '面试' },
    { key: 'offer',       name: 'Offer 沟通', count: 59,  group: 'Offer 与入职' },
    { key: 'preOnboard',  name: '待入职',   count: 16,    group: 'Offer 与入职' },
    { key: 'onboarded',   name: '已入职',   count: 435,   group: '结果（累计）', cumulative: true },
    { key: 'terminated',  name: '已终止',   count: 95626, group: '结果（累计）', cumulative: true }
  ],

  // 标准六阶段映射（按用户选择的标准招聘漏斗）
  // basis: snapshot=当前在池快照；cumulative=历史累计
  standardStages: [
    { key: 's1', name: '简历投递', count: 103128, basis: 'snapshot',   mappedFrom: '全部申请单总量' },
    { key: 's2', name: '简历筛选', count: 3687,  basis: 'snapshot',   mappedFrom: '系统阶段「简历筛选」' },
    { key: 's3', name: '初试',     count: 238,   basis: 'snapshot',   mappedFrom: '系统阶段「面试中」（含初试/复试在途）' },
    { key: 's4', name: '复试',     count: 69,    basis: 'snapshot',   mappedFrom: '系统阶段「终面通过」' },
    { key: 's5', name: 'Offer',    count: 75,    basis: 'snapshot',   mappedFrom: 'Offer 沟通 59 + 待入职 16' },
    { key: 's6', name: '入职',     count: 435,   basis: 'cumulative', mappedFrom: '系统阶段「已入职」历史累计' }
  ],

  // 简历筛选阶段的来源构成（People 首页招聘总览口径，与筛选阶段 3,687 同范围）
  channels: [
    { name: '内推', count: 163 },
    { name: '猎头', count: 1 },
    { name: '其他渠道（主动投递/官网等）', count: 3523 }
  ],

  // 总量
  totals: { all: 103128 },

  // ============================================================
  // 渠道质量漏斗（深度分析用）
  // 来源：People → 报表中心 → 预置报表「渠道质量分析」
  // 口径：按操作时间统计的「进入各阶段」累计申请单数（标准递进漏斗，AND 口径）
  // 窗口：2026-11-01 至 2026-11-20；范围：社招流程 / 我的全部职位 / 开放中
  // ============================================================
  channelFunnel: {
    window: '2026-11-01 至 2026-11-20',
    caliber: '按操作时间统计的进入各阶段累计申请单数（标准递进漏斗口径）',
    // 总计行（系统权威值）
    total: { screening: 4613, evaluation: 2018, evalPassed: 437, offer: 7, onboarded: 17 },
    // 命名渠道明细（总览表 14 行中的非零/有效行）
    channels: [
      { type: '人才库',   name: '人才库',                 screening: 1907, evaluation: 1419, evalPassed: 319 },
      { type: '网络渠道', name: '脉脉',                   screening: 879,  evaluation: 26,   evalPassed: 7 },
      { type: '网络渠道', name: '猎聘',                   screening: 427,  evaluation: 179,  evalPassed: 31 },
      { type: '网络渠道', name: 'Boss直聘',               screening: 376,  evaluation: 169,  evalPassed: 29 },
      { type: '招聘官网', name: '中文招聘官网',           screening: 360,  evaluation: 4,    evalPassed: 1 },
      { type: 'AI 推荐',  name: 'AI 推荐',                screening: 298,  evaluation: 186,  evalPassed: 39 },
      { type: '内部推荐', name: '字节跳动内推',           screening: 196,  evaluation: 27,   evalPassed: 9 },
      { type: '网络渠道', name: 'LinkedIn',               screening: 157,  evaluation: 1,    evalPassed: 0 },
      { type: '猎头渠道', name: '上海博赫（合作猎头）',   screening: 1,    evaluation: 1,    evalPassed: 2 }
    ],
    // Offer 发放（各渠道 offer 量排名页签，月度共 7 个）
    offerByType: [
      { name: '人才库', count: 4 },
      { name: '网络渠道', count: 2 },
      { name: '内部推荐', count: 1 }
    ],
    // 入职（各渠道入职量排名页签，月度共 17 个，含员工转岗）
    onboardByType: [
      { name: '人才库', count: 11 },
      { name: '网络渠道', count: 2 },
      { name: '内部推荐', count: 2 },
      { name: '员工转岗', count: 2 }
    ],
    reconcileNote: '命名渠道筛选量合计 4,601 与系统总计 4,613 差 12、评估量差 6，差异来自报表中折叠的「其它」零展示分桶；评估通过合计 437 与总计完全勾稽。'
  },

  // 看板内「数据刷新」说明
  refreshSteps: [
    '浏览器打开 https://people.bytedance.net/hire/application 并完成飞书登录',
    '左侧选择「社会招聘 → 社招流程 → 招聘中的职位 → 全部」',
    '读取看板顶部各阶段标签上的人数（简历筛选 / 简历评估 / … / 已终止）',
    '用新人数替换 data.js 中 systemStages 的 count，并同步更新 standardStages 与 meta.snapshotDate',
    '刷新本页面，漏斗、转化率、KPI 与表格全部自动重算'
  ]
};
