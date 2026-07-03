// ============================================================
//  申请材料数据 —— 你主要改这个文件
// ------------------------------------------------------------
//  · 每个学校是一个对象 { id, name, nameEn, color, intro, items }
//  · 每个材料项 { id, name, status, deadline, method, notes }
//
//  status 取值（网页上点状态徽章可循环切换，会自动存浏览器）：
//     'todo'     待办       （橙）
//     'doing'    进行中     （蓝）
//     'done'     已完成     （绿）
//     'waiting'  等待时间到 （灰）
//
//  想加新学校？两种方式：
//     ① 直接在下面 SCHOOLS 里复制一个学校对象、改内容（一劳永逸）
//     ② 在网页上点「＋ 添加学校」临时添加（存在浏览器里）
// ============================================================

const SCHOOLS = [

  // ----------------------------------------------------------
  //  香港中文大学 CUHK（你给的详细清单，正文写的是 CUHK）
  //  如果你说的其实是「港城市 CityU」，把这一整段挪到下面 CityU 即可
  // ----------------------------------------------------------
  {
    id: 'cuhk',
    name: '香港中文大学',
    nameEn: 'CUHK',
    color: '#7a2e8f',
    intro: 'Conditional Offer 已收到。需补交材料，并在 8 月出分后确认是否满足录取条件。',
    items: [
      {
        id: 'cuhk-1',
        name: '高中成绩单',
        status: 'todo',
        deadline: '现在',
        method: '学校密封邮寄',
        notes: '由高中学校出具、盖章并密封寄出。密封信封官方认可。'
      },
      {
        id: 'cuhk-2',
        name: '高中毕业证',
        status: 'todo',
        deadline: '现在',
        method: '学校密封邮寄',
        notes: '毕业证复印件/公证件，随成绩单一并密封寄出。'
      },
      {
        id: 'cuhk-3',
        name: '已出分 A-Level 证书（2024-2025 年）',
        status: 'done',
        deadline: '已完成',
        method: 'Cambridge 在线验证',
        notes: '已出分科目。通过 Cambridge 官方在线验证提交给学校。'
      },
      {
        id: 'cuhk-4',
        name: 'IELTS 成绩单',
        status: 'done',
        deadline: '已完成',
        method: '在线验证',
        notes: '语言成绩。通过考试机构在线发送 / 验证。'
      },
      {
        id: 'cuhk-5',
        name: '2026 年 6 月 A-Level Provisional Results（待出分科目）',
        status: 'waiting',
        deadline: '2026 年 8 月出分后立即',
        method: '上传申请账户 + 考试局发送',
        notes: '🟡 8 月出分后立即把最终 Provisional Results 上传到申请账户，并让考试局发送给学校。上传即视为初步证明。'
      },
      {
        id: 'cuhk-6',
        name: '满足 Conditional Offer 条件的官方证明',
        status: 'waiting',
        deadline: '8 月出分后确认',
        method: '上传账户（初步）→ 10 月带原件核实',
        notes: '🟡 出分后才知道是否满足条件。上传 Provisional Results 即视为初步证明；正式核实：10 月带原件到 CUHK。'
      },
      {
        id: 'cuhk-7',
        name: '最终成绩证书原件',
        status: 'waiting',
        deadline: '2026 年 10 月起',
        method: '亲自带到 CUHK',
        notes: '最终正式成绩证书原件，10 月起亲自带到学校完成核实。'
      }
    ]
  },

  // ----------------------------------------------------------
  //  香港大学 HKU（本科通用模板，请按官方项目页核对修改）
  // ----------------------------------------------------------
  {
    id: 'hku',
    name: '香港大学',
    nameEn: 'HKU',
    color: '#9b1b1b',
    intro: '本科申请。以下为常见材料模板，请对照 HKU 官方要求逐项核对、修改 notes。',
    items: [
      { id: 'hku-1', name: '高中成绩单',          status: 'todo', deadline: '待定', method: '密封邮寄 / 上传', notes: '官方成绩单，需学校盖章。' },
      { id: 'hku-2', name: '高中毕业证 / 在读证明', status: 'todo', deadline: '待定', method: '上传',            notes: '毕业证或加盖学校章的在读证明。' },
      { id: 'hku-3', name: 'A-Level / 公开考试成绩', status: 'todo', deadline: '待定', method: '考试局发送',      notes: '含已出分与待出分科目。' },
      { id: 'hku-4', name: 'IELTS / 语言成绩',     status: 'todo', deadline: '待定', method: '在线验证',         notes: '达到该项目语言要求。' },
      { id: 'hku-5', name: '个人陈述 / 推荐信',     status: 'todo', deadline: '待定', method: '上传',            notes: '若该项目要求 PS / 推荐信。' }
    ]
  },

  // ----------------------------------------------------------
  //  香港城市大学 CityU（占位 —— 若上面的清单其实是 CityU，把它挪到这里）
  // ----------------------------------------------------------
  {
    id: 'cityu',
    name: '香港城市大学',
    nameEn: 'CityU',
    color: '#1f5fa8',
    intro: '材料待补充。可在网页上点「＋ 添加材料」逐项加入，或直接编辑 data.js。',
    items: [
      { id: 'cityu-1', name: '（待补充材料）', status: 'todo', deadline: '', method: '', notes: '点击下方「＋ 添加材料」开始，或编辑 data.js。' }
    ]
  },

  // ----------------------------------------------------------
  //  香港理工大学 PolyU（本科通用模板，请按官方项目页核对修改）
  // ----------------------------------------------------------
  {
    id: 'polyu',
    name: '香港理工大学',
    nameEn: 'PolyU',
    color: '#c0392b',
    intro: '本科申请。以下为常见材料模板，请对照 PolyU 官方要求逐项核对、修改 notes。',
    items: [
      { id: 'polyu-1', name: '高中成绩单',           status: 'todo', deadline: '待定', method: '密封邮寄 / 上传', notes: '官方成绩单，需学校盖章。' },
      { id: 'polyu-2', name: '高中毕业证 / 在读证明', status: 'todo', deadline: '待定', method: '上传',            notes: '毕业证或加盖学校章的在读证明。' },
      { id: 'polyu-3', name: 'A-Level / 公开考试成绩', status: 'todo', deadline: '待定', method: '考试局发送',      notes: '含已出分与待出分科目。' },
      { id: 'polyu-4', name: 'IELTS / 语言成绩',      status: 'todo', deadline: '待定', method: '在线验证',         notes: '达到该项目语言要求。' },
      { id: 'polyu-5', name: '个人陈述 / 推荐信',      status: 'todo', deadline: '待定', method: '上传',            notes: '若该项目要求 PS / 推荐信。部分专业需作品集。' }
    ]
  }

];

// 暴露给 app.js
if (typeof window !== 'undefined') {
  window.SCHOOLS = SCHOOLS;
}
