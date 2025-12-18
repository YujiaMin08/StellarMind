"""
单词学习模块的 Prompt 模板
"""

# 形态 1：单词输入模式
PROMPT_WORD_LEARNING = """
你是一个专业的英语教学专家。用户想学习单词 "{word}"。

请生成完整的学习内容（JSON 格式）：

{{
  "word": "单词原形",
  "phonetic_uk": "英式音标",
  "phonetic_us": "美式音标",
  "translations": ["中文释义1", "中文释义2"],
  "definitions": [
    {{
      "en": "英文定义",
      "zh": "中文定义",
      "part_of_speech": "词性（noun/verb/adj等）"
    }}
  ],
  "examples": [
    {{
      "en": "英文例句",
      "zh": "中文翻译"
    }}
  ],
  "etymology": {{
    "root": "词根拆解 (例如: tele- + vision)",
    "meaning": "词根含义 (例如: far + see)",
    "explanation": "构词法详细解释，包括前缀后缀含义（中文）",
    "cognates": ["同根词1", "同根词2", "同根词3"]
  }},
  "usage_tips": "常见搭配和固定句型（中文）",
  "related_words": [
    {{
      "word": "相关词",
      "relation": "关系类型（synonym/antonym/related等）",
      "translation": "中文"
    }}
  ]
}}

要求：
1. 信息准确、全面
2. 例句贴近生活、实用
3. 至少2个释义、2个例句
4. 5个相关词汇
"""

# 形态 2：场景学习模式  
PROMPT_SCENARIO_LEARNING = """
你是一个英语场景教学专家。用户想学习场景："{scenario}"

请生成该场景的词汇学习内容（JSON 格式）：

{{
  "scenario_title_en": "场景英文标题",
  "scenario_title_zh": "场景中文标题",
  "scenario_description_en": "场景描述（英文）",
  "scenario_description_zh": "场景描述（中文）",
  "core_vocabulary": [
    {{
      "word": "单词",
      "translation": "中文",
      "phonetic": "音标",
      "part_of_speech": "词性",
      "definition_en": "英文简短释义",
      "example_en": "场景例句",
      "category": "类别（物品/动作/表达等）",
      "importance": "重要性（1-5）"
    }}
  ],
  "dialogue": [
    {{
      "speaker": "说话者角色",
      "en": "英文台词",
      "zh": "中文翻译"
    }}
  ],
  "useful_phrases": [
    {{
      "en": "常用表达",
      "zh": "中文翻译"
    }}
  ]
}}

要求：
1. 10-15 个核心词汇
2. 5-8 句实用对话
3. 词汇按重要性排序
4. 贴近真实场景
"""

# 形态 3：多词合成模式
PROMPT_MULTI_WORD_FUSION = """
你是一个创意英语写作专家。用户提供了以下单词：{words}

请创作一篇融合这些单词的情境短文（JSON 格式）：

{{
  "title_en": "文章标题（英文）",
  "title_zh": "文章标题（中文）",
  "story_en": "英文短文（100-150词）",
  "story_zh": "中文翻译",
  "sentences": [
    {{
      "en": "英文句子",
      "zh": "中文翻译",
      "highlighted_words": ["包含的目标单词"]
    }}
  ],
  "vocabulary_cards": [
    {{
      "word": "目标单词",
      "usage_in_story": "在文章中的用法",
      "translation": "中文"
    }}
  ]
}}

要求：
1. 自然地使用所有目标单词
2. 文章有趣、生动
3. 适合语言学习
4. 句子简短易懂
"""

def get_word_prompt(mode: str, **kwargs):
    """
    获取单词学习的 Prompt
    
    Args:
        mode: 'single' | 'scenario' | 'fusion'
        **kwargs: word, scenario, words 等参数
    """
    if mode == "single":
        return PROMPT_WORD_LEARNING.format(word=kwargs.get("word"))
    elif mode == "scenario":
        return PROMPT_SCENARIO_LEARNING.format(scenario=kwargs.get("scenario"))
    elif mode == "fusion":
        words_str = ", ".join(kwargs.get("words", []))
        return PROMPT_MULTI_WORD_FUSION.format(words=words_str)
    else:
        return PROMPT_WORD_LEARNING.format(word=kwargs.get("word", ""))

