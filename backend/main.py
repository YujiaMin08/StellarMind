from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
from pathlib import Path
import os
import uvicorn

from models import ExpandRequest, GalaxyResponse, SupernovaRequest, SupernovaResponse
from services import generate_galaxy, generate_supernova_content, generate_knowledge_video, generate_detailed_explanation_with_image, chat_about_knowledge, generate_word_story, generate_word_quiz, generate_knowledge_quiz
from word_service import learn_single_word, learn_scenario, fuse_multiple_words
from liberal_arts_service import analyze_from_multiple_perspectives, converge_knowledge
from fogsight_client import fogsight_service
from html_to_video import video_converter
from pydantic import BaseModel
from typing import Literal, Optional
from fastapi.staticfiles import StaticFiles
import os

# 加载上级目录的 .env.local (因为我们在 ai-studio-app/backend 运行，而 .env.local 在 ai-studio-app/)
load_dotenv("../.env.local")

app = FastAPI(title="LingoGalaxy API")

# 配置 CORS，允许前端访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 生产环境应限制为前端域名
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 挂载静态文件目录（用于提供视频）
static_dir = Path(__file__).parent.parent / "static"
static_dir.mkdir(exist_ok=True)
app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")

@app.get("/")
def read_root():
    return {"status": "LingoGalaxy System Online"}

@app.post("/api/expand", response_model=GalaxyResponse)
async def expand_node(request: ExpandRequest):
    try:
        data = await generate_galaxy(request.center_node, request.mode)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/supernova", response_model=SupernovaResponse)
async def create_supernova(request: SupernovaRequest):
    try:
        result = await generate_supernova_content(request.node_label, request.node_context, request.media_type)
        
        # 模拟视频/图片 URL (实际项目中这里会调用真正的生成 API)
        fake_url = None
        if request.media_type == "image":
            fake_url = "https://source.unsplash.com/random/800x600/?" + request.node_label
        
        return {
            "title": result.get("title", request.node_label),
            "content": result.get("content", ""),
            "media_type": request.media_type,
            "media_url": fake_url
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 新增：知识点动画生成 API (Fogsight)
class AnimationGenerationRequest(BaseModel):
    topic: str
    language: Literal["zh", "en"] = "zh"
    output_format: Literal["html", "video"] = "html"  # 新增：输出格式
    video_duration: Optional[int] = 30  # 视频时长（秒）

class AnimationGenerationResponse(BaseModel):
    html_content: Optional[str] = None
    video_url: Optional[str] = None  # 新增：视频 URL
    transcript: str
    status: Literal["ready", "processing", "failed"]

@app.post("/api/generate-animation", response_model=AnimationGenerationResponse)
async def generate_animation_endpoint(request: AnimationGenerationRequest):
    """
    使用 Fogsight 生成知识点讲解动画
    
    请求示例：
    {
        "topic": "量子纠缠",
        "language": "zh",
        "output_format": "video",  // "html" 或 "video"
        "video_duration": 30       // 视频时长（秒）
    }
    
    返回示例（HTML）：
    {
        "html_content": "<!DOCTYPE html>...",
        "transcript": "量子纠缠讲解",
        "status": "ready"
    }
    
    返回示例（Video）：
    {
        "video_url": "/static/videos/abc123_量子纠缠.mp4",
        "transcript": "量子纠缠讲解",
        "status": "ready"
    }
    """
    try:
        # 1. 先生成 HTML 动画
        result = await generate_knowledge_video(request.topic, request.language)
        
        if result.get("status") != "ready" or not result.get("html_content"):
            return result
        
        # 2. 如果需要视频格式，进行转换
        if request.output_format == "video":
            try:
                video_url = await video_converter.convert_html_to_video(
                    html_content=result["html_content"],
                    topic=request.topic,
                    duration=request.video_duration
                )
                
                return {
                    "html_content": None,
                    "video_url": video_url,
                    "transcript": result["transcript"],
                    "status": "ready"
                }
            except Exception as e:
                print(f"Video conversion failed: {e}")
                # 降级：返回 HTML
                return {
                    "html_content": result["html_content"],
                    "video_url": None,
                    "transcript": f"{result['transcript']} (视频转换失败，返回 HTML)",
                    "status": "ready"
                }
        
        # 3. 返回 HTML
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/fogsight/health")
async def check_fogsight_health():
    """检查 Fogsight 服务状态"""
    is_online = await fogsight_service.check_health()
    return {
        "fogsight_online": is_online,
        "fogsight_url": fogsight_service.base_url
    }

# 新增：详细讲解 API
class DetailedExplanationRequest(BaseModel):
    topic: str
    context: str
    language: Literal["zh", "en"] = "zh"

class DetailedExplanationResponse(BaseModel):
    explanation: str
    image_url: str

@app.post("/api/detailed-explanation", response_model=DetailedExplanationResponse)
async def get_detailed_explanation(request: DetailedExplanationRequest):
    """
    获取知识点的详细讲解 + 配图
    
    请求示例：
    {
        "topic": "量子纠缠",
        "context": "物理学中的现象",
        "language": "zh"
    }
    """
    try:
        result = await generate_detailed_explanation_with_image(
            request.topic,
            request.context,
            request.language
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# 新增：AI 对话 API
class ChatRequest(BaseModel):
    topic: str
    question: str
    language: Literal["zh", "en"] = "zh"

class ChatResponse(BaseModel):
    answer: str

@app.post("/api/chat-about-knowledge", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """
    关于知识点的 AI 对话
    
    请求示例：
    {
        "topic": "量子纠缠",
        "question": "它在日常生活中有什么应用？",
        "language": "zh"
    }
    """
    try:
        answer = await chat_about_knowledge(
            request.topic,
            request.question,
            request.language
        )
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ========================================
# 单词学习模块 API
# ========================================

# 1. 单词输入模式
class WordLearningRequest(BaseModel):
    word: str

@app.post("/api/word/learn")
async def learn_word_endpoint(request: WordLearningRequest):
    """
    单词输入模式 - 学习单个单词
    
    请求：{"word": "serendipity"}
    返回：完整的单词学习数据
    """
    try:
        result = await learn_single_word(request.word)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 2. 场景学习模式
class ScenarioLearningRequest(BaseModel):
    scenario: str

@app.post("/api/word/scenario")
async def learn_scenario_endpoint(request: ScenarioLearningRequest):
    """
    场景学习模式 - 学习场景相关词汇
    
    请求：{"scenario": "在咖啡店点咖啡"}
    返回：场景词汇星系
    """
    try:
        result = await learn_scenario(request.scenario)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 3. 多词合成模式
class WordFusionRequest(BaseModel):
    words: list[str]

@app.post("/api/word/fusion")
async def fuse_words_endpoint(request: WordFusionRequest):
    """
    多词合成模式 - 将多个单词合成文章
    
    请求：{"words": ["apple", "exercise", "health"]}
    返回：合成文章 + 词汇卡片
    """
    try:
        result = await fuse_multiple_words(request.words)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 4. 生成故事
class StoryRequest(BaseModel):
    word: str
    language: Literal["zh", "en"] = "zh"

@app.post("/api/word/story")
async def generate_story_endpoint(request: StoryRequest):
    try:
        result = await generate_word_story(request.word, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 5. 生成测验
class QuizRequest(BaseModel):
    word: str
    language: Literal["zh", "en"] = "zh"

@app.post("/api/word/quiz")
async def generate_quiz_endpoint(request: QuizRequest):
    try:
        result = await generate_word_quiz(request.word, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 6. 生成知识点测验
class KnowledgeQuizRequest(BaseModel):
    topic: str
    language: Literal["zh", "en"] = "zh"

@app.post("/api/knowledge/quiz")
async def generate_knowledge_quiz_endpoint(request: KnowledgeQuizRequest):
    try:
        result = await generate_knowledge_quiz(request.topic, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



# 6. 生成场景测验
class ScenarioQuizRequest(BaseModel):
    scenario: str
    language: Literal["zh", "en"] = "zh"

@app.post("/api/word/scenario-quiz")
async def generate_scenario_quiz_endpoint(request: ScenarioQuizRequest):
    try:
        result = await generate_scenario_quiz(request.scenario, request.language)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))




# ========================================
# 通识教育模块 API
# ========================================

# 1. 多学科分析
class LiberalArtsAnalysisRequest(BaseModel):
    topic: str

@app.post("/api/liberal-arts/analyze")
async def analyze_liberal_arts(request: LiberalArtsAnalysisRequest):
    """
    通识教育 - 多学科视角分析
    
    请求：{"topic": "暴风雨中的小船为什么会被掀翻？"}
    返回：五大学科视角的分析
    """
    try:
        result = await analyze_from_multiple_perspectives(request.topic)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# 2. 知识汇聚
class KnowledgeConvergenceRequest(BaseModel):
    topic: str
    perspectives_data: list

@app.post("/api/liberal-arts/converge")
async def converge_knowledge_endpoint(request: KnowledgeConvergenceRequest):
    """
    知识汇聚 - 整合多学科视角
    
    请求：{"topic": "...", "perspectives_data": [...]}
    返回：整合的知识总结
    """
    try:
        result = await converge_knowledge(request.topic, request.perspectives_data)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

