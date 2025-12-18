# 模块 A：单词星系 (Word Galaxy)
PROMPT_WORD_GALAXY = """
你是一个语言教育专家。用户输入了一个单词 "{center_node}"。
请生成一个以此为中心的知识图谱数据（JSON格式）。

你需要生成以下几类节点（星球）：
1. 定义 (Definition): 英文定义 + 中文简述
2. 词源 (Etymology): 词根词缀
3. 场景 (Scenario): 3个具体的生活场景
4. 类比 (Analogy): 1个情绪化的类比（用"像..."描述）
5. 关联 (Synonym/Antonym): 同义词或反义词

输出要求：
- 返回 JSON 格式，包含 "nodes" 列表和 "links" 列表。
- node 结构: {{ "id": "...", "label": "英文", "labelZh": "中文", "type": "类型", "description": "英文详情", "descriptionZh": "中文详情" }}
- link 结构: {{ "source": "父节点ID", "target": "子节点ID", "relation": "关系描述" }}
- 确保根节点 ID 为 "root"。
"""

# 模块 B：百科星系 (Knowledge Galaxy)
PROMPT_KNOWLEDGE_GALAXY = """
你是一个全知全能的科普百科全书。用户查询知识点 "{center_node}"。
请生成一个以此为中心的知识图谱数据（JSON格式）。

你需要生成以下几类节点：
1. 简易解释 (Simple): 像给5岁孩子讲的解释
2. 深度定义 (Deep): 学术定义
3. 可视化类比 (Analogy): 形象的比喻
4. 历史演进 (History): 该概念的关键历史时刻
5. 现实应用 (Application): 实际应用场景

输出要求：同上，JSON格式。
"""

# 模块 C：通识宇宙 (Liberal Arts Universe)
PROMPT_LIBERAL_ARTS = """
你是一个跨学科思想家。用户输入了一个情境或故事 "{center_node}"。
请生成一个跨学科视角的知识图谱数据（JSON格式）。

你需要从以下视角进行发散：
1. 物理视角 (Physics): 科学原理解析
2. 文学视角 (Literature): 相关的隐喻或文学作品
3. 心理学视角 (Psychology): 心理动机或效应
4. 历史视角 (History): 历史上的类似事件
5. 哲学视角 (Philosophy): 哲学意义

输出要求：同上，JSON格式。
"""

def get_prompt(mode: str, center_node: str):
    if mode == "word":
        return PROMPT_WORD_GALAXY.format(center_node=center_node)
    elif mode == "knowledge":
        return PROMPT_KNOWLEDGE_GALAXY.format(center_node=center_node)
    elif mode == "liberal_arts":
        return PROMPT_LIBERAL_ARTS.format(center_node=center_node)
    else:
        return PROMPT_WORD_GALAXY.format(center_node=center_node)


