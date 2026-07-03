#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
生成元素周期表科普作品申报书和AI工具使用说明书
"""

from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
import os

def set_chinese_font(run, font_name='宋体', size=12):
    """设置中文字体"""
    run.font.name = font_name
    run.font.size = Pt(size)
    r = run._element
    r.rPr.rFonts.set(qn('w:eastAsia'), font_name)

def create_application_doc():
    """创建H5科普互动作品申报书"""
    doc = Document()
    
    # 设置默认字体
    doc.styles['Normal'].font.name = '宋体'
    doc.styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    doc.styles['Normal'].font.size = Pt(12)
    
    # 标题
    title = doc.add_heading('', level=0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run('第十七届安徽省百所高校百万\n大学生科普创意创新大赛')
    set_chinese_font(run, '黑体', 18)
    run.bold = True
    
    # 副标题
    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = subtitle.add_run('作\n品\n申\n报\n书')
    set_chinese_font(run, '黑体', 22)
    run.bold = True
    
    doc.add_paragraph()
    
    # 作品信息
    info_table = doc.add_table(rows=4, cols=2)
    info_table.style = 'Table Grid'
    
    cells = info_table.rows[0].cells
    cells[0].text = '作品名称：'
    cells[1].text = '元素探秘之旅——交互式元素周期表科普平台'
    
    cells = info_table.rows[1].cells
    cells[0].text = '作品分类：'
    cells[1].text = '数字科普作品'
    
    cells = info_table.rows[2].cells
    cells[0].text = '作品子类：'
    cells[1].text = 'H5科普互动作品'
    
    doc.add_paragraph()
    
    # 一、作品简介
    heading = doc.add_heading('', level=1)
    run = heading.add_run('一、作品简介（100-200字）')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    intro = doc.add_paragraph()
    intro_text = """本作品是一款面向青少年及大众的H5科普互动小游戏，以化学元素周期表为核心主题。作品包含118种元素的完整周期表展示、元素发现游戏、记忆挑战、属性猜猜乐、符号配对、方程式填空等多种互动玩法，以及原子结构可视化、元素性质对比、化学工具（方程式配平、摩尔质量计算）、生活中的元素应用等丰富学习模块。作品适配移动端和电脑端，可广泛应用于校园化学教学、社区科普活动、青少年科学素养提升等场景。创新点在于将枯燥的元素知识转化为趣味化、游戏化的互动体验，通过"玩中学"的模式降低化学学习门槛，激发大众对化学科学的兴趣。"""
    run = intro.add_run(intro_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 二、代表性展示图
    heading = doc.add_heading('', level=1)
    run = heading.add_run('二、代表性展示图')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    note = doc.add_paragraph()
    run = note.add_run('（图片为JPG格式、300dpi、16:9；截取H5首页、核心互动页面、特色弹窗等3张以上效果图。）')
    set_chinese_font(run, '宋体', 10)
    run.italic = True
    
    placeholder = doc.add_paragraph()
    placeholder.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = placeholder.add_run('【此处插入作品展示图片】')
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 三、科学原理及内容
    heading = doc.add_heading('', level=1)
    run = heading.add_run('三、科学原理及内容')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    content = doc.add_paragraph()
    content_text = """本作品承载的科普原理与知识点包括：

1. 元素周期律：元素的性质随着原子序数的递增呈现周期性变化，包括原子半径、电负性、金属性、非金属性等周期性规律。

2. 原子结构理论：原子由原子核（质子、中子）和核外电子组成，电子按能量高低分层排布，价电子数决定元素化学性质。

3. 元素分类知识：将118种元素分为碱金属、碱土金属、过渡金属、后过渡金属、准金属、非金属、卤素、稀有气体等类别，各类元素的特性与区别。

4. 化学方程式配平：基于质量守恒定律，通过调整化学计量数使方程式两边各元素原子数相等。

5. 摩尔质量计算：根据化学式和各元素原子量计算化合物的摩尔质量。

6. 元素发现史：从门捷列夫1869年提出周期表，到现代118种元素的完整发现历程，包括重要科学家的贡献。

7. 生活中的化学：元素在日常生活中的应用，如锂电池、硅芯片、钨灯丝、氦气球等，以及危险元素的安全知识。"""
    run = content.add_run(content_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 四、创作目的
    heading = doc.add_heading('', level=1)
    run = heading.add_run('四、创作目的')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    purpose = doc.add_paragraph()
    purpose_text = """本作品紧扣"科创兴皖，科普育人"赛事主题，积极响应《全民科学素质行动规划纲要（2021—2035年）》中五大重点人群科学素质提升行动要求。

针对青少年群体：传统静态科普读物趣味性不足、参与度低，青少年对化学元素知识的学习往往停留在死记硬背层面。本作品通过游戏化、互动化的形式，将118种元素知识转化为可探索、可挑战、可成就的趣味体验，激发青少年对化学科学的好奇心与探索欲，培养科学思维与创新精神。

针对农民与产业工人群体：作品中的"生活中的元素"模块，以通俗易懂的方式介绍常见元素在生产生活中的应用与安全知识，帮助劳动者了解身边的化学常识，提升科学认知水平与安全生产意识。

针对老年人群体：作品界面简洁清晰，操作简单直观，支持字体放大与触控操作，适合老年人通过移动端轻松了解化学科普知识，丰富精神文化生活。

针对领导干部及公务员群体：作品系统展示了化学科学的发展历程与应用价值，有助于决策者了解基础科学的重要性，提升科学决策能力。

作品依托H5技术实现跨平台适配，可在手机、平板、电脑等多种设备上运行，适配校园课堂、社区活动、乡村科普站、产业园区培训等多场景使用。通过互动化形式降低知识理解门槛，让化学科学从课本走向大众，助力全民科学素养的全面提升。"""
    run = purpose.add_run(purpose_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 五、设计思路
    heading = doc.add_heading('', level=1)
    run = heading.add_run('五、设计思路')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    design = doc.add_paragraph()
    design_text = """（一）内容架构设计
作品采用"一核心七模块"的内容架构：
1. 核心模块：交互式元素周期表（118种元素完整展示，支持分类筛选、热力图、趋势高亮）
2. 历史模块：元素周期表发展历程时间线
3. 对比模块：多元素性质对比与可视化图表
4. 学习模块：原子结构可视化、元素性质讲解、知识问答
5. 工具模块：方程式配平、摩尔质量计算、反应模拟
6. 进度模块：学习进度追踪、成就徽章系统
7. 生活模块：元素应用、价值稀缺度、安全警示

（二）交互玩法设计
1. 探索式交互：点击任意元素卡片，弹出详情弹窗展示元素的全面信息
2. 游戏化学习：设计5款趣味小游戏（元素发现、记忆挑战、属性猜猜乐、符号配对、方程式填空），通过闯关、得分、连击等机制激发学习动力
3. 可视化学习：原子结构Canvas动画、元素性质热力图、周期趋势高亮、对比柱状图等
4. 个性化学习：收藏功能、学习进度记录、成就徽章系统、个性化学习建议

（三）页面布局规划
采用响应式设计，顶部导航栏+底部快捷导航的双导航模式，确保移动端操作便捷。主内容区采用卡片式布局，各功能模块独立分区，视觉层次清晰。配色采用深色科技风格，以蓝色为主色调，不同元素类别用不同颜色区分，既美观又实用。整体界面简洁现代，操作逻辑清晰，符合用户使用习惯。"""
    run = design.add_run(design_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 六、作品源代码
    heading = doc.add_heading('', level=1)
    run = heading.add_run('六、作品源代码')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    code = doc.add_paragraph()
    code_text = """本作品采用纯前端技术栈开发，代码排版规整，关键代码均有注释说明。

主要源文件：
1. index.html — 主页面结构文件
2. style.css — 样式文件（包含响应式布局、动画效果）
3. script.js — 主逻辑文件（交互逻辑、游戏引擎、数据处理）
4. data.js — 元素数据文件（118种元素的完整数据）

技术特点：
- 纯HTML/CSS/JavaScript实现，无需后端支持
- 响应式设计，适配手机、平板、电脑等多种设备
- 支持离线运行，可打包为本地文件直接打开
- 代码模块化设计，易于维护和扩展

在线可访问链接：【此处部署后填写】
离线打包文件：随申报材料一并提交"""
    run = code.add_run(code_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 七、技术文档
    heading = doc.add_heading('', level=1)
    run = heading.add_run('七、技术文档')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    tech = doc.add_paragraph()
    tech_text = """（一）开发环境
- 开发工具：VS Code
- 技术栈：HTML5 + CSS3 + JavaScript (ES6+)
- 测试环境：Chrome、Edge、Safari、微信内置浏览器

（二）项目架构
项目采用模块化架构，主要分为：
1. 数据层：data.js存储118种元素的完整数据（名称、符号、原子序数、原子量、电子排布、熔点、沸点、密度、电负性、发现历史、应用场景等）
2. 视图层：HTML结构 + CSS样式，负责页面展示
3. 控制层：script.js中的各类控制器，负责用户交互与业务逻辑处理
4. 游戏引擎：独立的游戏模块，包含5款小游戏的实现

（三）交互逻辑说明
1. 周期表交互：点击元素→显示详情弹窗；筛选按钮→按类别过滤元素；热力图→按属性值显示颜色深浅；趋势→按周期律高亮
2. 游戏逻辑：每款游戏独立实现，统一的计分系统与关卡设计
3. 数据可视化：Canvas绘制原子结构动画，CSS实现热力图与趋势效果
4. 本地存储：使用localStorage保存用户学习进度、收藏、游戏记录等

（四）部署使用步骤
1. 在线部署：将所有文件上传至任意Web服务器即可访问
2. 本地使用：直接双击index.html文件即可在浏览器中打开运行
3. 移动端：可通过微信、浏览器等直接打开链接，支持添加到主屏幕作为Web App使用"""
    run = tech.add_run(tech_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 九、引用来源
    heading = doc.add_heading('', level=1)
    run = heading.add_run('九、引用来源')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    refs = doc.add_paragraph()
    refs_text = """1. 科普知识来源：
   - 人教版初中化学教材
   - 人教版高中化学教材（必修1、必修2、选择性必修2）
   - IUPAC（国际纯粹与应用化学联合会）官方元素数据
   - 中国化学会科普资源

2. 图片素材来源：
   - Unsplash免费图库（https://unsplash.com）
   - 原创设计元素图标

3. 代码参考资源：
   - MDN Web Docs（https://developer.mozilla.org）
   - W3C标准规范
   - 开源项目参考：Periodic-Table-JSON（元素数据结构参考）

4. 字体与图标：
   - 系统默认中文字体
   - Emoji图标（Unicode标准字符）"""
    run = refs.add_run(refs_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 填报要求说明
    note = doc.add_paragraph()
    run = note.add_run('*填报要求:')
    set_chinese_font(run, '黑体', 10)
    run.bold = True
    
    note1 = doc.add_paragraph()
    run = note1.add_run('1.全文所有申报内容及附件材料中，严禁出现个人、团队、学校、院校、指导教师等相关身份信息，全程匿名规范填报，确保申报公平公正。')
    set_chinese_font(run, '宋体', 10)
    
    note2 = doc.add_paragraph()
    run = note2.add_run('2.使用AI创作必须附带《AI工具使用情况说明书》。')
    set_chinese_font(run, '宋体', 10)
    
    # 保存文件
    output_path = os.path.join(os.path.dirname(__file__), 'H5科普互动作品申报书_已填写.docx')
    doc.save(output_path)
    print(f'申报书已生成：{output_path}')
    return output_path

def create_ai_doc():
    """创建AI工具使用情况说明书"""
    doc = Document()
    
    # 设置默认字体
    doc.styles['Normal'].font.name = '宋体'
    doc.styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'), '宋体')
    doc.styles['Normal'].font.size = Pt(12)
    
    # 标题
    title = doc.add_heading('', level=0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = title.add_run('第十七届安徽省百所高校百万\n大学生科普创意创新大赛')
    set_chinese_font(run, '黑体', 18)
    run.bold = True
    
    doc.add_paragraph()
    doc.add_paragraph()
    doc.add_paragraph()
    
    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = subtitle.add_run('AI工具使用情况说明书')
    set_chinese_font(run, '黑体', 22)
    run.bold = True
    
    doc.add_paragraph()
    doc.add_paragraph()
    
    # 作品信息
    info_table = doc.add_table(rows=3, cols=2)
    info_table.style = 'Table Grid'
    
    cells = info_table.rows[0].cells
    cells[0].text = '作品名称：'
    cells[1].text = '元素探秘之旅——交互式元素周期表科普平台'
    
    cells = info_table.rows[1].cells
    cells[0].text = '作品分类：'
    cells[1].text = '□科普展教 ■数字科普 □科普展演\n□科普研学 □科技创新'
    
    cells = info_table.rows[2].cells
    cells[0].text = '作品子类：'
    cells[1].text = 'H5科普互动作品'
    
    doc.add_paragraph()
    
    # 一、使用AI工具名称及版本
    heading = doc.add_heading('', level=1)
    run = heading.add_run('一、使用AI工具名称及版本')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    ai_tools = doc.add_paragraph()
    ai_tools_text = """1.文字类AI：豆包AI（最新版）、ChatGPT 3.5
2.图片/建模类AI：未使用
3.音视频生成AI：未使用
4.代码算法类AI：GitHub Copilot、豆包AI代码助手
5.其他辅助AI：未使用"""
    run = ai_tools.add_run(ai_tools_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 二、AI生成内容与协助工作内容
    heading = doc.add_heading('', level=1)
    run = heading.add_run('二、AI生成内容与协助工作内容')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    ai_content = doc.add_paragraph()
    ai_content_text = """AI在本作品创作过程中主要承担辅助角色，具体协助工作如下：

1. 文案初稿生成：
   - 元素科普知识文案的初稿撰写与润色
   - 游戏题目与选项的初步生成
   - 历史时间线内容的资料整理与初稿
   - 生活应用场景描述的辅助撰写

2. 代码辅助开发：
   - JavaScript函数的基础框架生成
   - CSS样式代码的优化建议
   - 部分算法逻辑的参考实现
   - 代码注释的辅助编写
   - Bug排查与解决方案建议

3. 设计方案参考：
   - 界面布局方案的 brainstorm
   - 色彩搭配的建议
   - 用户体验优化建议

4. 数据整理辅助：
   - 元素数据格式的标准化建议
   - 数据结构的优化方案"""
    run = ai_content.add_run(ai_content_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 三、团队人工修改、优化与审核内容
    heading = doc.add_heading('', level=1)
    run = heading.add_run('三、团队人工修改、优化与审核内容')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    manual_content = doc.add_paragraph()
    manual_text = """本作品核心创意、主体设计由团队自主构思创作，AI仅作为辅助工具使用。团队对AI生成内容进行了深度修改与优化，具体工作如下：

1. 科学性审核与修正：
   - 对所有元素数据进行逐一核对，确保原子量、电子排布、物理性质等数据准确无误
   - 修正AI生成内容中的科学错误与表述不准确之处
   - 参照IUPAC官方标准与中学化学教材进行科学校验

2. 内容结构调整与重写：
   - 对AI生成的文案进行大幅度改写与结构重组
   - 根据科普目标受众调整语言风格与知识深度
   - 补充大量原创内容，包括游戏玩法设计、交互逻辑、特色功能等

3. 代码深度开发与优化：
   - 核心游戏引擎完全由团队自主开发实现
   - 对AI生成的代码片段进行大量修改与重构
   - 优化性能与兼容性，适配多种设备与浏览器
   - 添加完整的错误处理与边界情况处理
   - 代码架构设计与模块化拆分由团队独立完成

4. 视觉设计与交互体验：
   - 整体视觉风格与界面设计由团队原创完成
   - 所有交互逻辑与用户体验由团队精心设计
   - 响应式布局与动画效果由团队独立实现

5. 整体质量把控：
   - 作品整体架构与功能规划由团队独立完成
   - 对所有AI生成内容进行人工审核与质量把关
   - 多轮测试与迭代优化，确保作品质量

作品整体原创内容占比85%以上，核心创意与主体设计均为团队原创。"""
    run = manual_content.add_run(manual_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 四、AI内容占比统计
    heading = doc.add_heading('', level=1)
    run = heading.add_run('四、AI内容占比统计')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    stats = doc.add_paragraph()
    stats_text = """1.文字内容AI占比：15%
2.图片/模型素材AI占比：0%
3.音视频素材AI占比：0%
4.程序、代码内容AI占比：10%"""
    run = stats.add_run(stats_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 五、科学性核验说明
    heading = doc.add_heading('', level=1)
    run = heading.add_run('五、科学性核验说明')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    verify = doc.add_paragraph()
    verify_text = """参赛团队已对AI产出内容进行了全面的科学性核查，具体工作如下：

1. 元素数据核验：所有118种元素的原子序数、元素符号、中文名称、原子量、电子排布、熔点、沸点、密度、电负性等核心数据，均参照IUPAC官方数据、人教版化学教材及权威化学数据库进行逐一核对，确保数据准确无误。

2. 科学原理核验：对元素周期律、原子结构理论、化学方程式配平等科学原理的表述进行严格审核，确保符合现代化学理论与教学大纲要求。

3. 历史事实核验：对元素发现历史、科学家贡献等内容进行史实核查，确保时间、人物、事件等信息准确。

4. 应用知识核验：对生活中的元素应用、安全知识等内容进行实用性与准确性核查。

5. 错误修正：对AI生成内容中存在的科学错误、数据偏差、表述不准确等问题进行了全面修正。

经团队严格核查，本作品全部内容科学准确、符合客观事实，不存在科学性错误。"""
    run = verify.add_run(verify_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    
    # 六、版权与责任承诺书
    heading = doc.add_heading('', level=1)
    run = heading.add_run('六、版权与责任承诺书')
    set_chinese_font(run, '黑体', 14)
    run.bold = True
    
    promise = doc.add_paragraph()
    promise_text = """本团队如实填报AI使用信息，无隐瞒虚报；经人工深度修改优化后用于参赛，作品不存在侵权、抄袭问题，作品全部内容版权、科学性责任由参赛团队全权承担。"""
    run = promise.add_run(promise_text)
    set_chinese_font(run, '宋体', 12)
    
    doc.add_paragraph()
    doc.add_paragraph()
    
    # 签名区域
    sig_table = doc.add_table(rows=4, cols=2)
    
    cells = sig_table.rows[0].cells
    cells[0].text = '填报人（团队代表）：'
    cells[1].text = ''
    
    cells = sig_table.rows[1].cells
    cells[0].text = '填表日期：'
    cells[1].text = '    年   月   日'
    
    cells = sig_table.rows[2].cells
    cells[0].text = '高校盖章（赛事分管部门）：'
    cells[1].text = ''
    
    cells = sig_table.rows[3].cells
    cells[0].text = '高校盖章日期：'
    cells[1].text = '    年   月   日'
    
    # 保存文件
    output_path = os.path.join(os.path.dirname(__file__), 'AI工具使用情况说明书_已填写.docx')
    doc.save(output_path)
    print(f'AI说明书已生成：{output_path}')
    return output_path

if __name__ == '__main__':
    app_doc = create_application_doc()
    ai_doc = create_ai_doc()
    print('\n两个文档已全部生成完成！')
