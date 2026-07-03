# 修改JS文件，添加元素图片显示功能
import os

js_path = r'D:\zhuomian\元素2\test\script_(1).js'

# 读取JS文件
with open(js_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. 在initLearnSelects函数中添加视图切换按钮的事件监听器
# 找到initLearnSelects函数的结尾
old_init_end = '''        atomSelect.addEventListener('change', (e) => {
              const element = elementsData.find(elem => elem.number === parseInt(e.target.value));
              if (element) {
                  renderAtomStructure(element);
              }
          });'''

new_init_end = '''        atomSelect.addEventListener('change', (e) => {
              const element = elementsData.find(elem => elem.number === parseInt(e.target.value));
              if (element) {
                  renderAtomStructure(element);
              }
          });
          
          // 视图切换按钮事件
          const viewImageBtn = document.getElementById('view-image-btn');
          const viewStructureBtn = document.getElementById('view-structure-btn');
          
          if (viewImageBtn && viewStructureBtn) {
              viewImageBtn.addEventListener('click', () => {
                  switchAtomView('image');
              });
              
              viewStructureBtn.addEventListener('click', () => {
                  switchAtomView('structure');
              });
          }'''

content = content.replace(old_init_end, new_init_end)

# 2. 添加当前视图状态变量和切换函数
# 在renderAtomStructure函数前面添加
old_render_start = '    // ==================== 原子结构可视化 ====================\n    function renderAtomStructure(element) {'

new_render_start = '''    // ==================== 原子结构可视化 ====================
    let currentAtomView = 'image'; // 当前视图：image 或 structure
    
    // 切换视图
    function switchAtomView(view) {
        currentAtomView = view;
        const imageContainer = document.getElementById('atom-image-container');
        const canvas = document.getElementById('atom-canvas');
        const viewImageBtn = document.getElementById('view-image-btn');
        const viewStructureBtn = document.getElementById('view-structure-btn');
        
        if (view === 'image') {
            imageContainer.style.display = 'flex';
            canvas.style.display = 'none';
            viewImageBtn.classList.add('active');
            viewImageBtn.style.background = 'var(--accent-blue)';
            viewImageBtn.style.color = 'white';
            viewStructureBtn.classList.remove('active');
            viewStructureBtn.style.background = 'var(--bg-dark)';
            viewStructureBtn.style.color = 'var(--text-secondary)';
            // 停止动画
            if (atomAnimationId) {
                cancelAnimationFrame(atomAnimationId);
                atomAnimationId = null;
            }
        } else {
            imageContainer.style.display = 'none';
            canvas.style.display = 'block';
            viewStructureBtn.classList.add('active');
            viewStructureBtn.style.background = 'var(--accent-blue)';
            viewStructureBtn.style.color = 'white';
            viewImageBtn.classList.remove('active');
            viewImageBtn.style.background = 'var(--bg-dark)';
            viewImageBtn.style.color = 'var(--text-secondary)';
            // 重新开始动画
            if (currentAtomElement) {
                startAtomAnimation(currentAtomElement);
            }
        }
    }
    
    // 显示元素实物图片
    function showElementImage(element) {
        const img = document.getElementById('atom-image');
        const placeholder = document.getElementById('atom-image-placeholder');
        
        if (hasElementImage(element.number)) {
            const imgUrl = getElementImageUrl(element.number);
            img.src = imgUrl;
            img.style.display = 'block';
            placeholder.style.display = 'none';
            img.onerror = function() {
                img.style.display = 'none';
                placeholder.style.display = 'block';
                placeholder.innerHTML = '<p style="font-size: 48px; margin: 0 0 10px 0;">📷</p><p>暂无实物图片</p>';
            };
        } else {
            img.style.display = 'none';
            placeholder.style.display = 'block';
            placeholder.innerHTML = '<p style="font-size: 48px; margin: 0 0 10px 0;">⚛️</p><p>该元素暂无实物图片</p><p style="font-size: 12px; color: var(--text-tertiary); margin-top: 8px;">可切换到"原子结构"视图查看</p>';
        }
    }
    
    function renderAtomStructure(element) {'''

content = content.replace(old_render_start, new_render_start)

# 3. 在renderAtomStructure函数中添加图片显示逻辑
# 找到函数中更新信息的部分，在前面添加图片显示
old_info_update = '''        document.getElementById('atom-name').textContent = element.name;
        document.getElementById('atom-number').textContent = element.number;
        document.getElementById('atom-configuration').textContent = element.electronConfig;
        document.getElementById('atom-protons').textContent = element.number;
        document.getElementById('atom-neutrons').textContent = Math.round(element.mass) - element.number;
        document.getElementById('atom-electrons').textContent = element.number;'''

new_info_update = '''        // 更新元素信息
        document.getElementById('atom-name').textContent = element.name;
        document.getElementById('atom-number').textContent = element.number;
        document.getElementById('atom-configuration').textContent = element.electronConfig;
        document.getElementById('atom-protons').textContent = element.number;
        document.getElementById('atom-neutrons').textContent = Math.round(element.mass) - element.number;
        document.getElementById('atom-electrons').textContent = element.number;
        
        // 显示实物图片
        showElementImage(element);
        
        // 如果当前是图片视图，检查是否有图片，没有的话自动切换到原子结构
        if (currentAtomView === 'image' && !hasElementImage(element.number)) {
            // 自动切换到原子结构视图
            switchAtomView('structure');
        }'''

content = content.replace(old_info_update, new_info_update)

# 写入修改后的文件
with open(js_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("JS文件修改完成！")
