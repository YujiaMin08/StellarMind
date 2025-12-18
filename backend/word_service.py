"""
单词学习服务
包含三种模式：单词输入、场景学习、多词合成
"""

import os
import json
import google.generativeai as genai
from word_prompts import get_word_prompt
from demo_word_data import get_demo_word_data
from demo_scenario_data import get_demo_scenario_data
from services import clean_json_string

def configure_genai():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not found")
    genai.configure(api_key=api_key)


async def learn_single_word(word: str) -> dict:
    """
    单词输入模式（优先使用 Demo 数据）
    
    Returns:
        完整的单词学习数据
    """
    # === 优先使用 Demo 数据（展示模式）===
    try:
        demo_result = await get_demo_word_data(word)
        if demo_result.get("word_data"):
            print(f"⚡ Using DEMO word data for: {word}")
            return demo_result
    except Exception as demo_error:
        print(f"Demo data load failed: {demo_error}")
        pass
    
    # === 实时生成（需要 API 配额）===
    try:
        configure_genai()
        model = genai.GenerativeModel('gemini-2.0-flash')
        
        prompt = get_word_prompt("single", word=word)
        
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        data = json.loads(clean_json_string(response.text))
        return {
            "word_data": data,
            "status": "ready"
        }
    except Exception as e:
        print(f"Word learning failed: {e}")
        # 最后降级到 Demo
        return await get_demo_word_data(word)


async def learn_scenario(scenario: str) -> dict:
    """
    场景学习模式（优先使用 Demo 数据）
    
    Returns:
        场景词汇星系数据
    """
    # === Demo 模式：使用预设数据 ===
    try:
        demo_result = await get_demo_scenario_data(scenario)
        if demo_result:
            print(f"⚡ Using DEMO scenario data for: {scenario}")
            scenario_data = demo_result["scenario_data"]
            
            # 构建节点和连接（与实时生成逻辑一致）
            nodes = []
            links = []
            
            nodes.append({
                "id": "scenario-root",
                "label": scenario_data["scenario_title_en"],
                "labelZh": scenario_data["scenario_title_zh"],
                "type": "scenario",
                "description": scenario_data["scenario_description_en"],
                "descriptionZh": scenario_data["scenario_description_zh"]
            })
            
            for idx, vocab in enumerate(scenario_data["core_vocabulary"]):
                node_id = f"word-{idx}"
                nodes.append({
                    "id": node_id,
                    "label": vocab["word"],
                    "labelZh": vocab["translation"],
                    "type": vocab["category"],
                    "description": vocab.get("phonetic", ""),
                    "descriptionZh": f"重要性: {vocab.get('importance', 3)}"
                })
                
                links.append({
                    "source": "scenario-root",
                    "target": node_id,
                    "relation": vocab["category"]
                })
            
            return {
                "nodes": nodes,
                "links": links,
                "scenario_data": scenario_data,
                "dialogue": scenario_data.get("dialogue", []),
                "phrases": scenario_data.get("useful_phrases", []),
                "status": "ready"
            }
    except Exception as demo_error:
        print(f"Demo scenario load failed: {demo_error}")
        pass

    # === 实时生成模式 ===
    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = get_word_prompt("scenario", scenario=scenario)
    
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
        
        # 创建场景中心节点
        nodes.append({
            "id": "scenario-root",
            "label": data["scenario_title_en"],
            "labelZh": data["scenario_title_zh"],
            "type": "scenario",
            "description": data["scenario_description_en"],
            "descriptionZh": data["scenario_description_zh"]
        })
        
        # 创建词汇节点
        for idx, vocab in enumerate(data["core_vocabulary"]):
            node_id = f"word-{idx}"
            nodes.append({
                "id": node_id,
                "label": vocab["word"],
                "labelZh": vocab["translation"],
                "type": vocab["category"],
                "description": vocab.get("phonetic", ""),
                "descriptionZh": f"重要性: {vocab.get('importance', 3)}"
            })
            
            links.append({
                "source": "scenario-root",
                "target": node_id,
                "relation": vocab["category"]
            })
        
        return {
            "nodes": nodes,
            "links": links,
            "scenario_data": data,  # 新增：返回完整场景数据供面板使用
            "dialogue": data.get("dialogue", []),
            "phrases": data.get("useful_phrases", []),
            "status": "ready"
        }
    except Exception as e:
        print(f"Scenario learning failed: {e}")
        return {
            "nodes": [],
            "links": [],
            "status": "failed"
        }


async def fuse_multiple_words(words: list) -> dict:
    """
    多词合成模式
    
    Returns:
        合成的文章 + 词汇卡片
    """
    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = get_word_prompt("fusion", words=words)
    
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(
                response_mime_type="application/json"
            )
        )
        
        data = json.loads(clean_json_string(response.text))
        return {
            "fusion_data": data,
            "status": "ready"
        }
    except Exception as e:
        print(f"Word fusion failed: {e}")
        return {
            "fusion_data": None,
            "status": "failed"
        }

