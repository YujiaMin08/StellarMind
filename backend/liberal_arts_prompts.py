"""
通识教育模块 Prompt 模板
面向「现实世界理解」的学习模块
"""

PROMPT_REALITY_EXPLORATION = """
你是一个通识教育专家。用户提出了一个现实问题："{topic}"

请进行跨学科深度解析，并返回 JSON 格式：

{{
  "scene_title": "场景标题（生动有趣）",
  "core_question": "一句话问题总结",
  "visual_explanation": {{
    "summary": "现象的整体解释（因果链：宏观 -> 微观 -> 结果）",
    "steps": ["关键步骤1", "关键步骤2", "关键步骤3"]
  }},
  "disciplines": [
    {{
      "name": "学科名称（如：物理学-热学）",
      "code": "unique_id_for_discipline",
      "core_concept": "核心概念",
      "explanation": "该学科视角的解释",
      "key_formula_or_fact": "关键公式或结论"
    }}
  ]
}}

要求：
1. 分析 3-5 个最相关的学科视角（如物理、化学、生物、心理等）。
2. 内容通俗易懂，适合大众科普。
3. 语言：中文。
"""

PROMPT_KNOWLEDGE_CONVERGENCE = """
(保留原有，或根据新需求调整)
"""
