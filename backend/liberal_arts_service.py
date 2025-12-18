"""
通识教育服务
跨学科知识探索
"""

import os
import json
import google.generativeai as genai
from liberal_arts_prompts import PROMPT_REALITY_EXPLORATION
from demo_service import demo_service
from services import clean_json_string

def configure_genai():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not found")
    genai.configure(api_key=api_key)


async def analyze_from_multiple_perspectives(topic: str) -> dict:
    """
    从五大学科视角分析主题（优先使用 Demo 数据）
    
    Returns:
        {
            "perspectives": [...],
            "topic_classification": "..."
        }
    """
    
    # === Demo 模式：使用预设数据 ===
    if demo_service.has_liberal_arts_demo(topic):
        print(f"⚡ Using DEMO liberal arts data for: {topic}")
        demo_data = demo_service.get_liberal_arts_perspectives(topic)
        
        return {
            "nodes": [],
            "links": [],
            "suggested_expansions": demo_data["suggested_expansions"],
            "suggested_links": demo_data["suggested_links"],
            "topic_classification": "Reality Phenomenon",
            "perspectives_data": demo_data["perspectives"],
            "scene_data": demo_data.get("scene_data"),  # 新增：返回场景数据
            "status": "ready"
        }
    
    # === 实时生成模式 ===
    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = PROMPT_REALITY_EXPLORATION.format(topic=topic)
    
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        data = json.loads(clean_json_string(response.text))
        
        # 转换为图谱格式
        nodes = []
        links = []
        
        for idx, disc in enumerate(data.get("disciplines", [])):
            node_id = f"discipline-{idx}"
            nodes.append({
                "id": node_id,
                "label": disc["name"],
                "labelZh": disc["name"],
                "type": "discipline",
                "description": disc["core_concept"],
                "descriptionZh": disc["explanation"][:60] + "...",
                # Store full data
                "discipline_data": disc
            })
            
            links.append({
                "source": "root",
                "target": node_id,
                "relation": "perspective"
            })
        
        return {
            "nodes": [],  # 初始不显示
            "links": [],
            "suggested_expansions": nodes,  # 作为扩散建议
            "suggested_links": links,
            "scene_data": data,  # 完整场景数据
            "status": "ready"
        }
    except Exception as e:
        print(f"Liberal arts analysis failed: {e}")
        return {
            "nodes": [],
            "links": [],
            "suggested_expansions": [],
            "suggested_links": [],
            "status": "failed"
        }


async def converge_knowledge(topic: str, perspectives_data: list) -> dict:
    """
    汇聚多学科视角，生成整合内容（优先使用 Demo 数据）
    
    Returns:
        整合的知识总结
    """
    
    # === Demo 模式：使用预设汇聚数据 ===
    if demo_service.has_liberal_arts_demo(topic):
        print(f"⚡ Using DEMO convergence data for: {topic}")
        convergence_data = demo_service.get_convergence_data(topic)
        
        if convergence_data:
            return {
                "convergence_data": convergence_data,
                "status": "ready"
            }
    
    # === 实时生成模式 ===
    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    # 提取各学科的分析
    perspectives_dict = {}
    for p in perspectives_data:
        perspectives_dict[p["discipline"].lower()] = p.get("analysis_zh", "")
    
    prompt = PROMPT_KNOWLEDGE_CONVERGENCE.format(
        topic=topic,
        physics=perspectives_dict.get("physics", "无"),
        literature=perspectives_dict.get("literature", "无"),
        psychology=perspectives_dict.get("psychology", "无"),
        history=perspectives_dict.get("history", "无"),
        philosophy=perspectives_dict.get("philosophy", "无")
    )
    
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        data = json.loads(clean_json_string(response.text))
        return {
            "convergence_data": data,
            "status": "ready"
        }
    except Exception as e:
        print(f"Knowledge convergence failed: {e}")
        return {
            "convergence_data": None,
            "status": "failed"
        }

