# CannJudge Better 🚀

**CannJudge Better** 是一款为 [CannJudge](https://cannjudge.cn/) 平台量身定制的浏览器增强脚本。它通过自动化的数据处理、性能量化与视觉优化，显著提升算法调优与实验记录的效率。

---

## ✨ 核心特性

- **⏱️ 提交倒计时装饰**：在提交按钮上实时显示 180s 冷却倒计时。采用非侵入式设计，仅作提醒，**不禁用点击功能**，完美缓解提交焦虑。
- **📊 性能深度量化**：自动计算相对于系统最优用时的 **倍数** ($Current / Optimal$)，并引入基于对数衰减的 **性能得分**（100 分制）。
- **🎨 极致视觉反馈**：根据表现自动进行 **冷暖色谱染色**（绿/蓝/橙/红），并在标题处实时统计所有测试点的 **平均分**。
- **↕️ 交互式数据处理**：支持所有列点击排序，智能识别并对齐微秒 ($\mu s$)、毫秒 ($ms$) 等多种时间单位。
- **📋 实验数据一键导出**：右上角提供“精简”与“全量”双模复制图标，格式完美适配 Excel，自动关联提交 ID 方便版本比对。
- **🏗️ 动态适配布局**：适配单页应用 (SPA) 加载逻辑，支持空结果预加载布局，确保界面始终整洁。

---

## 📥 安装说明

1. 首先安装浏览器扩展 [Tampermonkey (油猴)](https://www.tampermonkey.net/)。
2. [👉 点击此处一键安装 CannJudge Better 👈](https://github.com/Jiuxiao-yunwai/CannJudge-Better/raw/refs/heads/main/cannjudge-better.user.js)

---

## 🧪 评分公式说明

$$Score = \max\left(0, \min\left(100, \frac{100}{1 + \log_{1.5}(\text{Ratio})}\right)\right)$$

*注：Ratio = 当前用时 / 最优用时。*

---

## 👤 作者

**Jiuxiao** & **Gemini** (AI Collaborator)

---

## 📜 开源协议
本项目基于 [MIT License](LICENSE) 协议开源。
