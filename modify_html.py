# 修改HTML文件，添加元素图片功能
import os

html_path = r'D:\zhuomian\元素2\test\index_(1).html'

# 读取HTML文件
with open(html_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. 添加element-images.js的引入
old_script = '<script src="data_(1).js"></script>'
new_script = '<script src="element-images.js"></script>\n    <script src="data_(1).js"></script>'
content = content.replace(old_script, new_script)

# 2. 在原子结构可视化模块中添加切换按钮和图片显示区域
# 找到原子结构模块的位置
old_atom_select = '<select id="atom-element-select"></select>'
new_atom_select = '''<select id="atom-element-select"></select>
                          
                          <!-- 视图切换按钮 -->
                          <div class="view-toggle" style="display: flex; gap: 8px; margin: 12px 0;">
                              <button id="view-image-btn" class="view-toggle-btn active" style="flex: 1; padding: 8px 16px; background: var(--accent-blue); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px;">实物图片</button>
                              <button id="view-structure-btn" class="view-toggle-btn" style="flex: 1; padding: 8px 16px; background: var(--bg-dark); color: var(--text-secondary); border: 1px solid var(--border-color); border-radius: 6px; cursor: pointer; font-size: 14px;">原子结构</button>
                          </div>'''

content = content.replace(old_atom_select, new_atom_select)

# 3. 在canvas前面添加图片显示区域
old_canvas = '<canvas id="atom-canvas"></canvas>'
new_canvas = '''<div id="atom-image-container" style="width: 100%; height: 300px; display: flex; align-items: center; justify-content: center; background: var(--bg-dark); border-radius: 8px; overflow: hidden;">
                                  <img id="atom-image" src="" alt="元素实物图片" style="max-width: 100%; max-height: 100%; object-fit: contain; display: none;">
                                  <div id="atom-image-placeholder" style="color: var(--text-secondary); text-align: center; padding: 20px;">
                                      <p style="font-size: 48px; margin: 0 0 10px 0;">🔬</p>
                                      <p>选择元素查看实物图片</p>
                                  </div>
                              </div>
                              <canvas id="atom-canvas" style="display: none;"></canvas>'''

content = content.replace(old_canvas, new_canvas)

# 写入修改后的文件
with open(html_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("HTML文件修改完成！")
