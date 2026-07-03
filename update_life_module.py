
# -*- coding: utf-8 -*-
import re

with open(r'd:\zhuomian\元素2\test\index_(1).html', 'r', encoding='utf-8') as f:
    html = f.read()

# 找到 applications-grid 开始标签
start_marker = '<div class="applications-grid" id="applications-grid">'
end_marker = '</div>\n            </div>\n\n            <div id="value-tab" class="life-tab-content hidden">'

start_idx = html.find(start_marker)
end_idx = html.find(end_marker, start_idx)

if start_idx == -1 or end_idx == -1:
    print(f"Error: start={start_idx}, end={end_idx}")
    exit(1)

# 新的网格内容（空的，由JS动态生成） + 无结果提示 + 趣味知识标签页
new_content = '''<div class="applications-grid" id="applications-grid">
                    <div class="loading-placeholder">
                        <div class="loading-spinner"></div>
                        <p>加载中...</p>
                    </div>
                </div>
                <div id="no-results" class="no-results hidden">
                    <span class="no-results-icon">🔍</span>
                    <h4>没有找到相关元素</h4>
                    <p>试试其他关键词吧</p>
                </div>
            </div>

            <!-- 趣味知识标签页 -->
            <div id="fun-facts-tab" class="life-tab-content hidden">
                <div class="fun-facts-section">
                    <div class="fun-facts-header">
                        <h3>💡 元素趣味知识</h3>
                        <p>探索化学元素的冷知识，发现意想不到的奇妙事实</p>
                    </div>
                    <div class="fun-facts-controls">
                        <button class="fun-fact-btn" id="random-fact-btn">
                            <span class="btn-icon">🎲</span>
                            <span>随机一条</span>
                        </button>
                        <div class="fun-fact-category-filter">
                            <button class="fact-cat-btn active" data-fact-cat="all">全部</button>
                            <button class="fact-cat-btn" data-fact-cat="human">人体奥秘</button>
                            <button class="fact-cat-btn" data-fact-cat="history">历史趣闻</button>
                            <button class="fact-cat-btn" data-fact-cat="science">科学惊奇</button>
                            <button class="fact-cat-btn" data-fact-cat="nature">自然奇观</button>
                        </div>
                    </div>
                    <div id="fun-facts-container" class="fun-facts-grid"></div>
                </div>
            </div>

            <div id="value-tab" class="life-tab-content hidden">'''

# 替换
new_html = html[:start_idx] + new_content + html[end_idx + len(end_marker):]

with open(r'd:\zhuomian\元素2\test\index_(1).html', 'w', encoding='utf-8') as f:
    f.write(new_html)

print("Done! Updated life module HTML structure.")

