import os
import json
import google.generativeai as genai
from prompts import get_prompt
from models import GalaxyResponse
# Delayed import to prevent blocking at startup
# from fogsight_client import fogsight_service
# from demo_service import demo_service
from demo_word_data import get_demo_word_data

# 从环境变量获取 API Key (在 main.py 中加载)
def configure_genai():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not found in environment variables")
    genai.configure(api_key=api_key)

def clean_json_string(s: str) -> str:
    """清理 Gemini 返回的 JSON 字符串"""
    s = s.strip()
    if s.startswith("```json"):
        s = s[7:]
    elif s.startswith("```"):
        s = s[3:]
    if s.endswith("```"):
        s = s[:-3]
    return s.strip()

async def generate_galaxy(center_node: str, mode: str, pregenerate_expansions: bool = True) -> dict:
    # ... docstring ...
    
    from demo_service import demo_service
    
    # === Demo 模式：使用预设数据 ===
    if demo_service.has_demo_data(center_node):
        print(f"⚡ Using DEMO galaxy data for: {center_node}")
        
        # 获取预设的扩散节点
        expansion_data = demo_service.get_expansions(center_node)
        
        return {
            "nodes": [],  # 初始不显示任何节点
            "links": [],  # 初始不显示任何连接
            "suggested_expansions": expansion_data.get("suggested_expansions", []),
            "suggested_links": expansion_data.get("suggested_links", [])
        }
    
    # === 实时生成模式 ===
    configure_genai()
    
    # 使用 Gemini 2.0 Flash (更快) 或 Pro
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = get_prompt(mode, center_node)
    
    # 强制 JSON 输出
    response = model.generate_content(
        prompt,
        generation_config=genai.GenerationConfig(
            response_mime_type="application/json"
        )
    )
    
    try:
        # 解析 JSON
        data = json.loads(response.text)
        
        # === 关键：初始不返回任何节点 ===
        # 扩散节点只通过 suggested_expansions 返回，不直接放在 nodes 中
        # 这样前端只会显示中心节点，扩散节点仅缓存
        original_nodes = data.get("nodes", [])
        data["nodes"] = []  # 清空初始节点
        data["links"] = []  # 清空初始连接
        
        # 如果原 Prompt 返回了节点，将它们作为扩散建议
        if original_nodes and not data.get("suggested_expansions"):
            data["suggested_expansions"] = original_nodes
        
        # === 新增：预生成扩散建议 ===
        if pregenerate_expansions and (mode == "knowledge" or mode == "word"):
            expansion_prompt = f"""
            对于知识点 "{center_node}"，生成 5 个相关的扩展知识点。
            
            返回 JSON 格式：
            {{
              "expansions": [
                {{
                  "id": "exp-1",
                  "label": "英文名称",
                  "labelZh": "中文名称",
                  "type": "related",
                  "description": "简短描述（英文）",
                  "descriptionZh": "简短描述（中文）",
                  "relation": "关系类型（如：应用、原理、历史等）"
                }}
              ]
            }}
            """
            
            expansion_response = model.generate_content(
                expansion_prompt,
                generation_config=genai.GenerationConfig(
                    response_mime_type="application/json"
                )
            )
            
            try:
                expansion_data = json.loads(expansion_response.text)
                data["suggested_expansions"] = expansion_data.get("expansions", [])
                
                # 生成连接
                data["suggested_links"] = [
                    {
                        "source": "root",
                        "target": exp["id"],
                        "relation": exp.get("relation", "related")
                    }
                    for exp in data["suggested_expansions"]
                ]
                
                print(f"✅ Pre-generated {len(data['suggested_expansions'])} expansion nodes")
            except Exception as expansion_error:
                print(f"❌ Expansion generation failed: {expansion_error}")
                data["suggested_expansions"] = []
                data["suggested_links"] = []
        # === 预生成结束 ===
        
        return data
    except json.JSONDecodeError:
        # Fallback 或错误处理
        print("JSON Decode Error:", response.text)
        return {"nodes": [], "links": [], "suggested_expansions": [], "suggested_links": []}

async def generate_supernova_content(node_label: str, context: str, media_type: str) -> dict:
    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = ""
    if media_type == "story":
        prompt = f"为概念 '{node_label}' 编写一个短篇故事，背景是：{context}。要求生动、感人。输出 JSON: {{ 'title': '...', 'content': '...' }}"
    elif media_type == "video":
        prompt = f"为概念 '{node_label}' 设计一个 15秒 的电影级视频脚本。背景：{context}。输出 JSON: {{ 'title': '...', 'content': '分镜脚本内容...' }}"
    elif media_type == "image":
        prompt = f"为概念 '{node_label}' 生成一个详细的 AI 绘画提示词（Prompt），用于生成高概念海报。背景：{context}。输出 JSON: {{ 'title': '...', 'content': '提示词内容...' }}"
    
    response = model.generate_content(
        prompt,
        generation_config=genai.GenerationConfig(
            response_mime_type="application/json"
        )
    )
    
    try:
        return json.loads(response.text)
    except Exception as e:
        print(f"Supernova content generation error: {e}")
        return {"title": node_label, "content": "Generation failed."}


async def generate_knowledge_video(topic: str, language: str = "zh") -> dict:
    # ... docstring ...
    
    from demo_service import demo_service
    from fogsight_client import fogsight_service

    # === Demo 模式：优先使用静态资源 ===
    if demo_service.has_demo_data(topic):
        print(f"⚡ Using DEMO data for: {topic}")
        html_content = demo_service.get_animation_html(topic)
        
        if html_content:
            return {
                "html_content": html_content,
                "transcript": f"知识点：{topic}",
                "status": "ready"
            }
            
    # === Liberal Arts Demo Check ===
    if demo_service.has_liberal_arts_demo(topic):
        print(f"⚡ Using Liberal Arts DEMO animation for: {topic}")
        html_content = demo_service.get_liberal_arts_animation(topic)
        
        if html_content:
            return {
                "html_content": html_content,
                "transcript": f"现象演示：{topic}",
                "status": "ready"
            }
    
    # === 实时生成模式 ===
    result = await fogsight_service.generate_animation(topic, language)
    
    # 同时生成简单讲解
    if result.get("status") == "ready":
        simple_explanation = await generate_simple_explanation(topic, language)
        result["simple_explanation"] = simple_explanation
    
    return result


async def generate_simple_explanation(topic: str, language: str = "zh") -> str:
    """
    生成知识点的简单讲解（1-2句话）
    
    Args:
        topic: 知识点名称
        language: 语言
        
    Returns:
        简单讲解文本
    """
    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = f"""
    请用 1-2 句话简单介绍 "{topic}"。
    要求：简洁、易懂、准确。
    语言：{"中文" if language == "zh" else "English"}
    """
    
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Simple explanation generation error: {e}")
        return f"知识点：{topic}"


async def chat_about_knowledge(topic: str, question: str, language: str = "zh") -> str:
    """
    关于知识点的对话
    
    Args:
        topic: 知识点名称
        question: 用户问题
        language: 语言
        
    Returns:
        AI 回答
    """
    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = f"""
    用户正在学习 "{topic}"。
    
    用户问题：{question}
    
    请提供简洁、准确的回答。
    语言：{"中文" if language == "zh" else "English"}
    要求：1-2 段文字，通俗易懂。
    """
    
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        print(f"Chat generation error: {e}")
        return "抱歉，暂时无法回答。"


async def generate_detailed_explanation_with_image(topic: str, context: str, language: str = "zh") -> dict:
    # ... docstring ...
    
    from demo_service import demo_service

    # === Demo 模式：仅使用静态图片 ===
    demo_image_url = None
    if demo_service.has_demo_data(topic):
        demo_image_url = demo_service.get_image_url(topic)
    
    # === 讲解始终使用真实 Gemini 生成 ===
    # 1. 生成详细解释
    configure_genai()
    text_model = genai.GenerativeModel('gemini-2.0-flash')
    
    explanation_prompt = f"""
    请详细讲解 "{topic}"。
    
    背景信息：{context}
    
    要求：
    1. 3-5 段文字
    2. 包含：定义、原理、应用场景、重要性
    3. 语言：{"中文" if language == "zh" else "English"}
    4. 通俗易懂，适合学习
    
    直接输出讲解内容，无需标题或前缀。
    """
    
    try:
        explanation_response = text_model.generate_content(explanation_prompt)
        explanation = explanation_response.text.strip()
        print(f"✅ Explanation generated: {explanation[:100]}...")
    except Exception as e:
        print(f"❌ Explanation generation failed: {type(e).__name__}: {e}")
        import traceback
        traceback.print_exc()
        explanation = f"讲解生成失败: {str(e)}"
    
    # 2. 使用 Imagen 生成图片
    try:
        # 使用新版 google-genai SDK
        from google import genai as genai_new
        
        api_key = os.getenv("GEMINI_API_KEY", "")
        os.environ["GEMINI_API_KEY"] = api_key
        
        imagen_client = genai_new.Client()
        
        # 生成图片提示词
        image_prompt = f"""A clean, educational illustration of {topic}. 
        Style: modern, minimalist, scientific diagram.
        Colors: soft, professional color palette.
        No text or labels in the image."""
        
        # 调用 Imagen API
        response = imagen_client.models.generate_images(
            model='imagen-4.0-generate-001',
            prompt=image_prompt,
            config=genai_new.types.GenerateImagesConfig(
                number_of_images=1,
            )
        )
        
        # 获取生成的图片
        if response.generated_images:
            generated_image = response.generated_images[0]
            
            # 保存图片到本地
            from PIL import Image
            from io import BytesIO
            import base64
            import hashlib
            from pathlib import Path
            
            # 生成唯一文件名（清理特殊字符）
            topic_safe = "".join(c for c in topic if c.isalnum() or c in (' ', '-', '_'))[:20]
            topic_hash = hashlib.md5(topic.encode()).hexdigest()[:8]
            image_filename = f"{topic_hash}_{topic_safe}.png"
            
            # 确保目录存在
            image_dir = Path(__file__).parent.parent / "static" / "images"
            image_dir.mkdir(parents=True, exist_ok=True)
            image_path = image_dir / image_filename
            
            # 检查是否已存在
            if image_path.exists():
                image_url = f"/static/images/{image_filename}"
                print(f"Image already exists: {image_filename}")
            else:
                # 保存图片 - 修正数据提取方式
                try:
                    # 方法 1: 尝试直接获取图片数据
                    if hasattr(generated_image, 'image'):
                        if hasattr(generated_image.image, 'image_parts'):
                            image_data = generated_image.image.image_parts[0].inline_data.data
                        elif hasattr(generated_image.image, 'data'):
                            image_data = generated_image.image.data
                        else:
                            # 直接使用 image 对象
                            image_data = generated_image.image
                    else:
                        # 假设 generated_image 本身就是数据
                        image_data = generated_image
                    
                    # 解码并保存
                    img_bytes = base64.b64decode(image_data) if isinstance(image_data, str) else image_data
                    img = Image.open(BytesIO(img_bytes))
                    img.save(image_path, 'PNG')
                    
                    image_url = f"/static/images/{image_filename}"
                    print(f"Imagen generated and saved: {image_filename}")
                    
                except Exception as save_error:
                    print(f"Image save failed: {save_error}")
                    # 降级到 Unsplash
                    raise Exception(f"Failed to save image: {save_error}")
        else:
            raise Exception("No images generated")
            
    except Exception as e:
        print(f"Imagen generation failed: {e}, using placeholder")
        # 降级：优先使用 Demo 图片，否则 Unsplash
        if demo_image_url:
            image_url = demo_image_url
            print(f"⚡ Using DEMO image for: {topic}")
        else:
            image_url = f"https://source.unsplash.com/800x600/?{topic},education,science"
    
    return {
        "explanation": explanation,
        "image_url": image_url
    }

async def generate_word_story(word: str, language: str = "zh") -> dict:
    # === Demo 模式：使用预设数据 ===
    try:
        demo_result = await get_demo_word_data(word)
        word_data = demo_result.get("word_data", {})
        if word_data.get("story_data"):
            print(f"⚡ Using DEMO story data for: {word}")
            return word_data["story_data"]
    except Exception as demo_error:
        print(f"Demo story load failed: {demo_error}")
        pass

    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = f"""
    Create a short, engaging story (100-150 words) featuring the word "{word}".
    The story should help learners understand the word's meaning and usage in context.
    
    ALSO create 3 multiple-choice quiz questions based on this story to test comprehension.
    
    Target language for translation and quiz: Simplified Chinese (zh-CN)
    
    Return a JSON object with this structure:
    {{
        "title": "Story Title",
        "title_translation": "Title Translation",
        "content_en": "Full English story...",
        "content_translation": "Full translation of the story...",
        "highlight_sentence": "A key sentence containing the word.",
        "highlight_translation": "Translation of the key sentence.",
        "quiz": [
            {{
                "id": 1,
                "question": "Question text...",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_index": 0,
                "explanation": "Why this is correct..."
            }}
        ]
    }}
    """
    
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(response_mime_type="application/json")
        )
        cleaned_text = clean_json_string(response.text)
        data = json.loads(cleaned_text)
        # Handle case where Gemini returns a list instead of a dict
        if isinstance(data, list):
            if len(data) > 0:
                return data[0]
            else:
                raise ValueError("Empty list returned from Gemini")
        return data
    except Exception as e:
        print(f"Story generation error: {e}")
        return {
            "title": f"The Story of {word}",
            "title_translation": f"{word}的故事",
            "content_en": f"Once upon a time, there was a word called {word}...",
            "content_translation": "从前...",
            "highlight_sentence": f"This is {word}.",
            "highlight_translation": f"这是{word}。"
        }

async def generate_word_quiz(word: str, language: str = "zh") -> dict:
    # === Demo 模式 ===
    try:
        demo_result = await get_demo_word_data(word)
        word_data = demo_result.get("word_data", {})
        if word_data.get("quiz_data"):
            print(f"⚡ Using DEMO quiz data for: {word}")
            return word_data["quiz_data"]
        # Fallback: if story data has quiz
        if word_data.get("story_data", {}).get("quiz"):
            return {"questions": word_data["story_data"]["quiz"]}
    except:
        pass

    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = f"""
    Create 3 multiple-choice quiz questions for learning the word "{word}".
    Questions should test definition, usage context, or synonym/antonym.
    
    Target language for questions and explanations: {"Chinese" if language == "zh" else "English"}
    
    Return a JSON object:
    {{
        "questions": [
            {{
                "id": 1,
                "question": "Question text...",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_index": 0,
                "explanation": "Why this is correct..."
            }}
        ]
    }}
    """
    
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(response_mime_type="application/json")
        )
        return json.loads(clean_json_string(response.text))
    except Exception as e:
        print(f"Quiz generation error: {e}")
        return {"questions": []}

async def generate_knowledge_quiz(topic: str, language: str = "zh") -> dict:
    configure_genai()
    model = genai.GenerativeModel('gemini-2.0-flash')
    
    prompt = f"""
    Create 3 multiple-choice quiz questions to test understanding of the concept "{topic}".
    Questions should cover: definition, core principle, or real-world application.
    
    Target language for questions and explanations: {"Chinese" if language == "zh" else "English"}
    
    Return a JSON object:
    {{
        "questions": [
            {{
                "id": 1,
                "question": "Question text...",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_index": 0,
                "explanation": "Why this is correct..."
            }}
        ]
    }}
    """
    
    try:
        response = model.generate_content(
            prompt,
            generation_config=genai.GenerationConfig(response_mime_type="application/json")
        )
        return json.loads(clean_json_string(response.text))
    except Exception as e:
        print(f"Knowledge quiz generation error: {e}")
        return {"questions": []}
