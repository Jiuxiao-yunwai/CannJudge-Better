// ==UserScript==
// @name         CannJudge Better
// @namespace    https://github.com/Jiuxiao-yunwai/CannJudge-Better
// @version      2.9
// @description  提升 CannJudge 评测体验：自动计算倍数与得分、高区分度颜色提示、全列排序、实验数据一键导出（Excel 友好）。
// @author       Jiuxiao & Gemini
// @match        *://cannjudge.cn/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=cannjudge.cn
// @grant        none
// @run-at       document-idle
// @license      MIT
// @updateURL    https://raw.githubusercontent.com/Jiuxiao-yunwai/CannJudge-Better/main/cannjudge-better.user.js
// @downloadURL  https://raw.githubusercontent.com/Jiuxiao-yunwai/CannJudge-Better/main/cannjudge-better.user.js
// ==/UserScript==

(function() {
    'use strict';

    const ICON_COPY_COMPACT = `<svg viewBox="0 0 1024 1024" width="16" height="16"><path d="M720 192h-544A80 80 0 0 0 96 272v600A80 80 0 0 0 176 952h544a80 80 0 0 0 80-80V272a80 80 0 0 0-80-80z m16 680a16 16 0 0 1-16 16h-544a16 16 0 0 1-16-16V272a16 16 0 0 1 16-16h544a16 16 0 0 1 16 16z" fill="#666"></path><path d="M848 72h-544a32 32 0 0 0 0 64h544a16 16 0 0 1 16 16v600a32 32 0 0 0 64 0V152a80 80 0 0 0-80-80z" fill="#666"></path><path d="M256 448h384a32 32 0 0 0 0-64H256a32 32 0 0 0 0 64zM256 608h384a32 32 0 0 0 0-64H256a32 32 0 0 0 0 64z" fill="#666"></path></svg>`;
    const ICON_COPY_FULL = `<svg viewBox="0 0 1024 1024" width="16" height="16"><path d="M720 192h-544A80 80 0 0 0 96 272v600A80 80 0 0 0 176 952h544a80 80 0 0 0 80-80V272a80 80 0 0 0-80-80z m16 680a16 16 0 0 1-16 16h-544a16 16 0 0 1-16-16V272a16 16 0 0 1 16-16h544a16 16 0 0 1 16 16z" fill="#666"></path><path d="M848 72h-544a32 32 0 0 0 0 64h544a16 16 0 0 1 16 16v600a32 32 0 0 0 64 0V152a80 80 0 0 0-80-80z" fill="#666"></path><path d="M256 416h384a32 32 0 0 0 0-64H256a32 32 0 0 0 0 64zM256 544h384a32 32 0 0 0 0-64H256a32 32 0 0 0 0 64zM256 672h384a32 32 0 0 0 0-64H256a32 32 0 0 0 0 64z" fill="#666"></path></svg>`;
    const ICON_SUCCESS = `<svg viewBox="0 0 1024 1024" width="16" height="16"><path d="M414.7 753.1L188.8 527.2l56.5-56.5 169.4 169.4 366.5-366.5 56.5 56.5z" fill="#43A047"></path></svg>`;

    function parseTimeToMs(timeStr) {
        if (!timeStr) return 0;
        const match = timeStr.trim().match(/([\d.]+)\s*(μs|ms|s)/);
        if (!match) return parseFloat(timeStr) || 0;
        const value = parseFloat(match[1]), unit = match[2];
        if (unit === 's') return value * 1000;
        if (unit === 'ms') return value;
        if (unit === 'μs') return value / 1000;
        return value;
    }

    function getSubmissionID() {
        const meta = document.querySelector('.open-submission-meta-line');
        if (!meta) return 'N/A';
        const match = meta.textContent.match(/提交\s*ID[：:]\s*(\d+)/);
        return match ? match[1] : 'N/A';
    }

    function copyProcess(isCompact, btn) {
        const table = document.querySelector('.open-submission-result-table');
        const tbody = table?.querySelector('tbody');
        if (!tbody || tbody.querySelector('.empty')) return;
        const subID = getSubmissionID();
        const rows = Array.from(tbody.rows).filter(r => r.cells.length >= 5);
        const headers = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent.trim());
        const sortedRows = rows.sort((a, b) => (parseInt(a.cells[0]?.textContent) || 0) - (parseInt(b.cells[0]?.textContent) || 0));
        let text = `ID:${subID}\n`;
        if (isCompact) {
            text += ["序号", "用时", "最优用时"].join('\t') + '\n';
            sortedRows.forEach(r => text += [r.cells[0].textContent.trim(), r.cells[3].textContent.trim(), r.cells[4].textContent.trim()].join('\t') + '\n');
        } else {
            text += headers.join('\t') + '\n';
            sortedRows.forEach(r => text += Array.from(r.cells).map(c => c.textContent.trim()).join('\t') + '\n');
        }
        navigator.clipboard.writeText(text).then(() => {
            const old = btn.innerHTML; btn.innerHTML = ICON_SUCCESS;
            setTimeout(() => btn.innerHTML = old, 1000);
        });
    }

    function runEnhanceScript() {
        const table = document.querySelector('.open-submission-result-table');
        if (!table) return;

        const thead = table.querySelector('thead tr');
        const tbody = table.querySelector('tbody');
        const card = table.closest('.card');
        if (!thead || !tbody) return;

        // --- 1. 结构初始化 (不论是否有数据都执行) ---

        // 修改原表头名称
        Array.from(thead.cells).forEach(th => {
            const txt = th.textContent.trim();
            if (txt === "测试点") th.textContent = "序号";
            if (txt === "输出错误占比") th.textContent = "错误占比";
        });

        // 注入“倍数”和“得分”表头
        if (!thead.querySelector('.extra-ratio-header')) {
            const hR = document.createElement('th'); hR.className = 'extra-ratio-header'; hR.textContent = '倍数';
            const hS = document.createElement('th'); hS.className = 'extra-score-header'; hS.textContent = '得分';
            thead.append(hR, hS);
        }

        // 注入复制按钮组
        if (card && !document.querySelector('#extra-copy-container')) {
            card.style.position = 'relative';
            const container = document.createElement('div');
            container.id = 'extra-copy-container';
            container.style.cssText = 'position: absolute; top: 12px; right: 15px; display: flex; gap: 10px; align-items: center;';
            const btnStyle = `display: flex; align-items: center; justify-content: center; width: 28px; height: 28px; background: transparent; border: 1px solid #ddd; border-radius: 4px; cursor: pointer;`;
            const btnC = document.createElement('button'); btnC.innerHTML = ICON_COPY_COMPACT; btnC.style.cssText = btnStyle; btnC.title = '精简复制';
            btnC.onclick = () => copyProcess(true, btnC);
            const btnF = document.createElement('button'); btnF.innerHTML = ICON_COPY_FULL; btnF.style.cssText = btnStyle; btnF.title = '全量复制';
            btnF.onclick = () => copyProcess(false, btnF);
            [btnC, btnF].forEach(b => {
                b.onmouseover = () => b.style.borderColor = '#999';
                b.onmouseout = () => b.style.borderColor = '#ddd';
            });
            container.append(btnC, btnF); card.append(container);
        }

        // 设置表格基础样式
        const commonStyle = 'text-align: center !important; vertical-align: middle !important; white-space: nowrap; padding: 6px 4px;';
        table.style.width = '100%'; table.style.tableLayout = 'auto';

        // --- 2. 处理空行 Colspan ---
        const emptyCell = tbody.querySelector('td.empty');
        if (emptyCell) {
            emptyCell.colSpan = thead.cells.length; // 此时 thead.cells.length 已经是 7 了
        }

        // --- 3. 数据行处理 (只有当存在非空行时才标记为已增强) ---
        let total = 0, count = 0;
        const rows = Array.from(tbody.rows);
        let hasRealData = false;

        rows.forEach(row => {
            if (row.querySelector('.empty')) return;
            const cells = row.cells;

            // 如果这一行还没有被我们处理过（没有“倍数”和“得分”单元格）
            if (cells.length === 5) {
                hasRealData = true;
                const t = parseTimeToMs(cells[3].textContent), ot = parseTimeToMs(cells[4].textContent);
                Array.from(cells).forEach(c => c.style.cssText += commonStyle);

                if (ot > 0) {
                    const ratio = t / ot;
                    const score = Math.max(0, Math.min(100, 100 / (1 + (Math.log(ratio) / Math.log(1.5)))));
                    total += score; count++;

                    const cR = document.createElement('td'); cR.textContent = ratio.toFixed(2) + 'x'; cR.style.cssText = commonStyle;
                    const cS = document.createElement('td'); cS.textContent = score.toFixed(1); cS.style.cssText = commonStyle;
                    row.append(cR, cS);

                    let color = score < 60 ? '#880E4F' : score < 75 ? '#E65100' : score < 85 ? '#BF360C' : score < 95 ? '#1565C0' : '#2E7D32';
                    row.style.fontWeight = '900';
                    Array.from(row.cells).forEach(c => {
                        c.style.setProperty('color', color, 'important');
                        c.querySelectorAll('*').forEach(e => e.style.setProperty('color', color, 'important'));
                    });
                }
            } else if (cells.length > 5) {
                // 如果已经处理过了，为了统计平均分，依然需要提取数据
                hasRealData = true;
                const s = parseFloat(cells[6].textContent);
                if (!isNaN(s)) { total += s; count++; }
            }
        });

        // --- 4. 标题 ID 与平均分 (实时刷新) ---
        const h3 = document.querySelector('.open-submission-result-card h3') || document.querySelector('h3');
        if (h3) {
            const id = getSubmissionID();
            if (!h3.querySelector('.extra-id-prefix')) {
                const s = document.createElement('span'); s.className = 'extra-id-prefix'; s.textContent = `#${id} `;
                s.style.cssText = 'color: #999; font-size: 0.9em; margin-right: 4px;'; h3.prepend(s);
            }
            if (count > 0) {
                const avg = (total / count).toFixed(2);
                let aS = h3.querySelector('.extra-avg-display');
                if (!aS) {
                    aS = document.createElement('span'); aS.className = 'extra-avg-display';
                    aS.style.cssText = 'margin-left: 8px; font-size: 0.85em; color: #666; font-weight: normal;'; h3.append(aS);
                }
                aS.textContent = `(平均分: ${avg})`;
            }
        }

        // --- 5. 表头排序与宽度控制 ---
        Array.from(thead.cells).forEach((th, i) => {
            th.style.cssText += commonStyle; th.style.cursor = 'pointer'; th.style.userSelect = 'none';
            const txt = th.textContent.trim();
            if (txt === "序号") th.style.minWidth = '3ch';
            else if (txt === "错误占比") th.style.minWidth = '7ch';

            // 绑定点击事件 (只绑定一次)
            if (!th.dataset.sortBound) {
                th.dataset.sortBound = "true";
                let asc = true;
                th.onclick = () => {
                    const rArr = Array.from(tbody.rows).filter(r => !r.querySelector('.empty'));
                    rArr.sort((a, b) => {
                        const vA = a.cells[i]?.textContent.trim(), vB = b.cells[i]?.textContent.trim();
                        if (vA?.match(/[\d.]+\s*(μs|ms|s)/) || vB?.match(/[\d.]+\s*(μs|ms|s)/)) return asc ? parseTimeToMs(vA) - parseTimeToMs(vB) : parseTimeToMs(vB) - parseTimeToMs(vA);
                        const nA = parseFloat(vA?.replace(/[^\d.-]/g, '')), nB = parseFloat(vB?.replace(/[^\d.-]/g, ''));
                        if (!isNaN(nA) && !isNaN(nB)) return asc ? nA - nB : nB - nA;
                        return asc ? vA.localeCompare(vB) : vB.localeCompare(vA);
                    });
                    asc = !asc; rArr.forEach(r => tbody.append(r));
                };
            }
        });
    }

    // 轮询检查
    setInterval(runEnhanceScript, 800);
})();
