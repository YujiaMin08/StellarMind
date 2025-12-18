"""
简化版动画生成服务（临时替代方案）
使用 Gemini 生成简单的 HTML 动画
"""

import google.generativeai as genai
import os

async def generate_simple_animation(topic: str) -> str:
    """
    生成简单的 HTML 动画（不依赖 Fogsight）
    """
    
    genai.configure(api_key=os.getenv("GEMINI_API_KEY", "AIzaSyDgsbbMcUHVbzDTmRx8iPZQ-jK6p004Hjo"))
    
    model = genai.GenerativeModel('gemini-2.0-flash-exp')
    
    prompt = f"""
请为知识点 "{topic}" 生成一个简单但精美的 HTML 动画讲解页面。

要求：
1. 完整的 HTML 文件（包含 DOCTYPE、head、body）
2. 使用 CSS 动画和过渡效果
3. 包含中文讲解文字
4. 简洁、现代的设计风格
5. 不依赖外部 JavaScript 库（纯 CSS + 简单 JS）
6. 适合在 iframe 中显示
7. 背景色使用浅色（#f5f5f5 或白色）

请直接输出完整的 HTML 代码，无需任何解释。
"""
    
    response = model.generate_content(prompt)
    html = response.text
    
    # 清理可能的 markdown 代码块标记
    html = html.replace('```html', '').replace('```', '').strip()
    
    return html


