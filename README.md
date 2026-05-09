# CannJudge Better 🚀

**CannJudge Better** 是一款为 [CannJudge](https://cannjudge.cn/) 平台量身定制的浏览器增强脚本。它通过自动化的数据处理与视觉优化，帮助开发者更高效地分析算法性能并记录实验结果。

---

## ✨ 核心特性

- **📊 性能量化**：自动计算相对于系统最优用时的 **倍数**，并引入基于对数衰减的 **性能得分**（100 分制）。
- **🎨 视觉强化**：根据表现自动进行 **冷暖对比染色**（绿/蓝/橙/红），一眼锁定性能瓶颈。
- **↕️ 全列排序**：支持所有列点击排序，智能识别并对齐微秒 ($\mu s$)、毫秒 ($ms$) 等时间单位。
- **📋 实验数据导出**：右上角提供“精简”与“全量”双模复制图标，格式完美适配 Excel，自动关联提交 ID。
- **🏗️ 动态适配**：适配单页应用 (SPA) 加载逻辑，支持空结果预加载布局。

---

## 📥 安装说明

1. 首先安装浏览器扩展 [Tampermonkey (油猴)](https://www.tampermonkey.net/)。
2. [👉 点击此处一键安装 CannJudge Better 👈](https://github.com/Jiuxiao-yunwai/CannJudge-Better/raw/refs/heads/main/cannjudge-better.user.js)

---

## 🧪 评分公式说明


$$Score = \max\left(0, \min\left(100, \frac{100}{1 + \log_{1.5}(\text{Ratio})}\right)\right)$$

---

## 👤 作者

Jiuxiao
