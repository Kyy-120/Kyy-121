
# -*- coding: utf-8 -*-
with open(r'd:\zhuomian\元素2\test\style_(1).css', 'r', encoding='utf-8') as f:
    css = f.read()

# 找到生活模块CSS的开始和结束位置
start_marker = '/* ==================== 生活中的元素 ==================== */'
# 找到下一个大的注释分隔符作为结束（比如底部导航或者其他模块）
# 找到生活模块CSS的开始位置
start_marker = '/* ==================== 生活中的元素 ==================== */'
start_idx = css.find(start_marker)

if start_idx == -1:
    print(f"Error: start marker not found")
    exit(1)

# 找到文件末尾，因为生活模块在CSS的后面部分
# 我们用文件末尾作为结束点
end_idx = len(css)

# 新的生活模块CSS - 科技感现代风格
new_css = '''/* ==================== 生活中的元素 ==================== */
.life-search-container {
    margin-bottom: 20px;
}

.life-search-box {
    position: relative;
    display: flex;
    align-items: center;
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 0 16px;
    transition: all var(--transition-normal);
}

.life-search-box:focus-within {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1), 0 0 20px rgba(99, 102, 241, 0.15);
}

.life-search-box .search-icon {
    font-size: 18px;
    margin-right: 10px;
    opacity: 0.6;
}

.life-search-box input {
    flex: 1;
    padding: 14px 0;
    background: transparent;
    border: none;
    outline: none;
    color: var(--text-primary);
    font-size: 15px;
}

.life-search-box input::placeholder {
    color: var(--text-muted);
}

.search-clear-btn {
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 14px;
    cursor: pointer;
    padding: 4px 8px;
    border-radius: var(--radius-full);
    transition: all var(--transition-fast);
    opacity: 0;
    pointer-events: none;
}

.search-clear-btn.visible {
    opacity: 1;
    pointer-events: auto;
}

.search-clear-btn:hover {
    background: var(--bg-hover);
    color: var(--text-primary);
}

/* 分类导航 */
.life-category-nav {
    display: flex;
    gap: 8px;
    margin-bottom: 24px;
    overflow-x: auto;
    padding-bottom: 4px;
    scrollbar-width: none;
}

.life-category-nav::-webkit-scrollbar {
    display: none;
}

.category-item {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding: 12px 16px;
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: all var(--transition-fast);
    min-width: 72px;
}

.category-item:hover {
    border-color: var(--primary-color);
    transform: translateY(-2px);
}

.category-item.active {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15));
    border-color: var(--primary-color);
    box-shadow: 0 0 20px rgba(99, 102, 241, 0.2);
}

.category-item.active .category-name {
    color: var(--primary-color);
    font-weight: 600;
}

.category-icon {
    font-size: 24px;
}

.category-name {
    font-size: 12px;
    color: var(--text-secondary);
    white-space: nowrap;
}

.life-tabs {
    display: flex;
    gap: 4px;
    margin-bottom: 24px;
    background: var(--bg-card);
    padding: 6px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
    position: sticky;
    top: 0;
    z-index: 10;
    backdrop-filter: blur(10px);
}

.life-tab-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 10px 12px;
    background: transparent;
    border: none;
    color: var(--text-secondary);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    border-radius: var(--radius-sm);
    transition: all var(--transition-fast);
}

.life-tab-btn:hover {
    color: var(--text-primary);
    background: var(--bg-hover);
}

.life-tab-btn.active {
    background: linear-gradient(135deg, var(--primary-color), var(--accent-purple));
    color: white;
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.life-tab-btn .tab-icon {
    font-size: 16px;
}

.life-tab-content {
    animation: fadeInUp 0.4s ease;
}

.life-tab-content.hidden {
    display: none;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(15px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* 元素应用 */
.applications-header {
    margin-bottom: 20px;
}

.applications-header h3 {
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 6px;
    color: var(--text-primary);
    background: linear-gradient(135deg, var(--text-primary), var(--primary-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.applications-header p {
    color: var(--text-secondary);
    font-size: 14px;
}

.applications-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
}

@media (min-width: 640px) {
    .applications-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (min-width: 1024px) {
    .applications-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

@media (min-width: 1280px) {
    .applications-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 18px;
    }
}

.application-card {
    background: var(--bg-card);
    border-radius: var(--radius-md);
    overflow: hidden;
    border: 1px solid var(--border-color);
    transition: all var(--transition-normal);
    cursor: pointer;
    position: relative;
}

.application-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, var(--card-accent, var(--primary-color)), var(--card-accent-secondary, var(--accent-purple)));
    opacity: 0;
    transition: opacity var(--transition-normal);
}

.application-card:hover {
    border-color: var(--card-accent, var(--primary-color));
    transform: translateY(-4px);
    box-shadow: 0 12px 32px var(--card-glow, rgba(99, 102, 241, 0.2));
}

.application-card:hover::before {
    opacity: 1;
}

.app-image {
    width: 100%;
    height: 150px;
    overflow: hidden;
    position: relative;
}

.app-image::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 50%;
    background: linear-gradient(transparent, var(--bg-card));
    pointer-events: none;
}

.app-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.5s ease;
}

.application-card:hover .app-image img {
    transform: scale(1.08);
}

.app-content {
    padding: 14px;
}

.app-element {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
}

.app-element .element-box {
    width: 48px;
    height: 48px;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    font-weight: 700;
    color: white;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.app-element h3 {
    font-size: 16px;
    margin-bottom: 2px;
    font-weight: 600;
    color: var(--text-primary);
}

.app-element .element-number {
    color: var(--text-muted);
    font-size: 12px;
}

.app-usage h4 {
    font-size: 14px;
    margin-bottom: 6px;
    color: var(--text-primary);
    font-weight: 600;
}

.app-usage p {
    color: var(--text-secondary);
    line-height: 1.6;
    font-size: 13px;
    margin-bottom: 12px;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.app-details {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.app-tag {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
    padding: 4px 10px;
    border-radius: var(--radius-full);
    font-size: 11px;
    color: var(--primary-color);
    border: 1px solid rgba(99, 102, 241, 0.2);
    font-weight: 500;
}

/* 加载和空状态 */
.loading-placeholder {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    color: var(--text-secondary);
}

.loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--border-color);
    border-top-color: var(--primary-color);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin-bottom: 12px;
}

@keyframes spin {
    to { transform: rotate(360deg); }
}

.no-results {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    text-align: center;
}

.no-results.hidden {
    display: none;
}

.no-results-icon {
    font-size: 48px;
    margin-bottom: 12px;
    opacity: 0.5;
}

.no-results h4 {
    font-size: 18px;
    color: var(--text-primary);
    margin-bottom: 6px;
}

.no-results p {
    color: var(--text-secondary);
    font-size: 14px;
}

/* 趣味知识 */
.fun-facts-header {
    margin-bottom: 20px;
}

.fun-facts-header h3 {
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 6px;
    color: var(--text-primary);
    background: linear-gradient(135deg, var(--text-primary), var(--accent-purple));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.fun-facts-header p {
    color: var(--text-secondary);
    font-size: 14px;
}

.fun-facts-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 20px;
    align-items: center;
}

.fun-fact-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 18px;
    background: linear-gradient(135deg, var(--primary-color), var(--accent-purple));
    color: white;
    border: none;
    border-radius: var(--radius-sm);
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition-fast);
    box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

.fun-fact-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(99, 102, 241, 0.4);
}

.fun-fact-btn:active {
    transform: translateY(0);
}

.fun-fact-btn .btn-icon {
    font-size: 16px;
}

.fun-fact-category-filter {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
}

.fact-cat-btn {
    padding: 6px 14px;
    background: transparent;
    border: 1px solid var(--border-color);
    color: var(--text-secondary);
    border-radius: var(--radius-full);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all var(--transition-fast);
}

.fact-cat-btn:hover {
    color: var(--text-primary);
    border-color: var(--primary-color);
}

.fact-cat-btn.active {
    background: var(--primary-color);
    color: white;
    border-color: var(--primary-color);
}

.fun-facts-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
}

@media (min-width: 768px) {
    .fun-facts-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

.fun-fact-card {
    background: var(--bg-card);
    border-radius: var(--radius-md);
    padding: 20px;
    border: 1px solid var(--border-color);
    transition: all var(--transition-normal);
    position: relative;
    overflow: hidden;
}

.fun-fact-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 4px;
    height: 100%;
    background: linear-gradient(180deg, var(--primary-color), var(--accent-purple));
}

.fun-fact-card:hover {
    border-color: var(--primary-color);
    transform: translateX(4px);
    box-shadow: -4px 0 20px rgba(99, 102, 241, 0.15);
}

.fact-category-badge {
    display: inline-block;
    padding: 3px 10px;
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(139, 92, 246, 0.15));
    color: var(--primary-color);
    border-radius: var(--radius-full);
    font-size: 11px;
    font-weight: 600;
    margin-bottom: 12px;
}

.fun-fact-card h4 {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 10px;
}

.fun-fact-card p {
    color: var(--text-secondary);
    font-size: 14px;
    line-height: 1.7;
}

.fact-element-tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: 12px;
    padding: 4px 10px;
    background: var(--bg-hover);
    border-radius: var(--radius-sm);
    font-size: 12px;
    color: var(--text-muted);
}

/* 价值稀缺度 */
.value-section {
    padding: 0;
}

.value-intro {
    margin-bottom: 24px;
}

.value-intro h3 {
    font-size: 20px;
    margin-bottom: 6px;
    font-weight: 600;
    color: var(--text-primary);
    background: linear-gradient(135deg, var(--text-primary), #f59e0b);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.value-intro p {
    color: var(--text-secondary);
    font-size: 14px;
}

.value-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 14px;
    margin-bottom: 28px;
}

@media (min-width: 640px) {
    .value-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

@media (min-width: 1024px) {
    .value-grid {
        grid-template-columns: repeat(3, 1fr);
    }
}

.value-card {
    background: var(--bg-card);
    padding: 22px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
    transition: all var(--transition-normal);
    position: relative;
    overflow: hidden;
}

.value-card::after {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 100%;
    height: 100%;
    background: radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%);
    pointer-events: none;
}

.value-card:hover {
    border-color: var(--primary-color);
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(99, 102, 241, 0.15);
}

.value-card.premium {
    border-color: #f59e0b;
    background: linear-gradient(135deg, var(--bg-card), rgba(245, 158, 11, 0.05));
}

.value-card.premium:hover {
    box-shadow: 0 12px 32px rgba(245, 158, 11, 0.2);
}

.value-element {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 18px;
}

.value-element .element-box {
    width: 52px;
    height: 52px;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    font-weight: 700;
    color: white;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.value-element h4 {
    font-size: 18px;
    font-weight: 600;
    color: var(--text-primary);
}

.value-stats {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.value-stat {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.stat-label {
    font-size: 13px;
    color: var(--text-muted);
}

.stat-value {
    font-size: 15px;
    font-weight: 600;
    color: var(--text-primary);
}

.value-card.premium .stat-value {
    color: #f59e0b;
}

.value-source {
    margin-top: 16px;
    padding-top: 12px;
    border-top: 1px solid var(--border-color);
    font-size: 11px;
    color: var(--text-muted);
    font-style: italic;
}

.value-chart {
    background: var(--bg-card);
    padding: 24px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
}

.value-chart h4 {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 20px;
}

.chart-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.chart-bar {
    display: grid;
    grid-template-columns: 80px 1fr 100px;
    align-items: center;
    gap: 12px;
}

.chart-label {
    font-size: 13px;
    color: var(--text-secondary);
    font-weight: 500;
}

.chart-bar-fill {
    height: 24px;
    border-radius: var(--radius-full);
    min-width: 4px;
    transition: width 1s ease;
    position: relative;
    overflow: hidden;
}

.chart-bar-fill::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    animation: shimmer 2s infinite;
}

@keyframes shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
}

.chart-value {
    font-size: 12px;
    color: var(--text-muted);
    text-align: right;
    font-family: 'Courier New', monospace;
}

/* 安全警示 */
.safety-intro {
    margin-bottom: 24px;
}

.safety-intro h3 {
    font-size: 20px;
    margin-bottom: 6px;
    font-weight: 600;
    color: var(--text-primary);
    background: linear-gradient(135deg, var(--text-primary), #ef4444);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.safety-intro p {
    color: var(--text-secondary);
    font-size: 14px;
}

.safety-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
}

@media (min-width: 768px) {
    .safety-grid {
        grid-template-columns: repeat(2, 1fr);
    }
}

.safety-card {
    background: var(--bg-card);
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
    overflow: hidden;
    transition: all var(--transition-normal);
}

.safety-card:hover {
    transform: translateY(-2px);
}

.safety-card.danger {
    border-color: rgba(239, 68, 68, 0.3);
}

.safety-card.danger:hover {
    box-shadow: 0 8px 24px rgba(239, 68, 68, 0.15);
}

.safety-card.toxic {
    border-color: rgba(34, 197, 94, 0.3);
}

.safety-card.toxic:hover {
    box-shadow: 0 8px 24px rgba(34, 197, 94, 0.15);
}

.safety-card.radioactive {
    border-color: rgba(245, 158, 11, 0.3);
}

.safety-card.radioactive:hover {
    box-shadow: 0 8px 24px rgba(245, 158, 11, 0.15);
}

.safety-card.corrosive {
    border-color: rgba(139, 92, 246, 0.3);
}

.safety-card.corrosive:hover {
    box-shadow: 0 8px 24px rgba(139, 92, 246, 0.15);
}

.safety-header {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 18px 20px;
    background: linear-gradient(135deg, var(--bg-dark), var(--bg-card));
    border-bottom: 1px solid var(--border-color);
}

.safety-card.danger .safety-header {
    background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), var(--bg-card));
}

.safety-card.toxic .safety-header {
    background: linear-gradient(135deg, rgba(34, 197, 94, 0.1), var(--bg-card));
}

.safety-card.radioactive .safety-header {
    background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), var(--bg-card));
}

.safety-card.corrosive .safety-header {
    background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), var(--bg-card));
}

.safety-icon {
    font-size: 32px;
}

.safety-header h4 {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 2px;
}

.safety-type {
    font-size: 12px;
    color: var(--text-muted);
}

.safety-content {
    padding: 18px 20px;
}

.safety-warning,
.safety-precaution,
.safety-emergency {
    margin-bottom: 16px;
}

.safety-content > div:last-child {
    margin-bottom: 0;
}

.safety-warning h5,
.safety-precaution h5,
.safety-emergency h5 {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 6px;
}

.safety-warning h5::before {
    content: '⚠️';
}

.safety-precaution h5::before {
    content: '🛡️';
}

.safety-emergency h5::before {
    content: '🚨';
}

.safety-warning p,
.safety-emergency p {
    color: var(--text-secondary);
    font-size: 13px;
    line-height: 1.7;
    margin-bottom: 6px;
}

.safety-precaution ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

.safety-precaution li {
    padding: 4px 0;
    color: var(--text-secondary);
    font-size: 13px;
    line-height: 1.6;
}

/* 生活详情弹窗 */
.life-detail-content {
    max-width: 600px;
    max-height: 85vh;
    overflow-y: auto;
}

.life-detail-hero {
    position: relative;
    height: 200px;
    margin: -24px -24px 0;
    overflow: hidden;
}

.life-detail-hero img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.life-detail-hero::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 60%;
    background: linear-gradient(transparent, var(--bg-card));
}

.life-detail-body-content {
    padding: 24px;
    position: relative;
    margin-top: -40px;
}

.life-detail-element-row {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 20px;
}

.life-detail-element-box {
    width: 64px;
    height: 64px;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    font-weight: 700;
    color: white;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

.life-detail-element-info h3 {
    font-size: 24px;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 2px;
}

.life-detail-element-info p {
    color: var(--text-muted);
    font-size: 14px;
}

.life-detail-section {
    margin-bottom: 20px;
}

.life-detail-section h4 {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.life-detail-section p {
    color: var(--text-secondary);
    font-size: 14px;
    line-height: 1.8;
}

.life-detail-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 10px;
}

.life-detail-tag {
    padding: 6px 14px;
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
    border: 1px solid rgba(99, 102, 241, 0.2);
    color: var(--primary-color);
    border-radius: var(--radius-full);
    font-size: 13px;
    font-weight: 500;
}

.life-detail-applications {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
}

.life-detail-app-item {
    display: flex;
    gap: 12px;
    padding: 14px;
    background: var(--bg-dark);
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-color);
}

.life-detail-app-icon {
    font-size: 24px;
    flex-shrink: 0;
}

.life-detail-app-text h5 {
    font-size: 14px;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 4px;
}

.life-detail-app-text p {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.6;
}

'''

# 替换
new_css_full = css[:start_idx] + new_css + css[end_idx:]

with open(r'd:\zhuomian\元素2\test\style_(1).css', 'w', encoding='utf-8') as f:
    f.write(new_css_full)

print("Done! Updated life module CSS with tech-style design.")
print(f"Replaced from line ~{css[:start_idx].count(chr(10))} to ~{css[:end_idx].count(chr(10))}")

