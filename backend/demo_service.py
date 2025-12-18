"""
Demo 模式服务
使用预先准备好的静态资源，无需调用 API
"""

import json
import os
from pathlib import Path

# Demo 数据目录
DEMO_DIR = Path(__file__).parent.parent / "static" / "demo"
DEMO_DATA_FILE = Path(__file__).parent.parent / "static" / "demo-data.json"
LIBERAL_ARTS_DEMO_FILE = Path(__file__).parent.parent / "static" / "liberal-arts-demo.json"

class DemoService:
    """Demo 模式数据服务"""
    
    def __init__(self):
        self.demo_data = self._load_demo_data()
        self.liberal_arts_data = self._load_liberal_arts_data()
        self.enabled = os.getenv("DEMO_MODE", "true").lower() == "true"
    
    def _load_demo_data(self):
        """加载 Demo 配置"""
        try:
            with open(DEMO_DATA_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except:
            return {"demo_topics": {}}
    
    def _load_liberal_arts_data(self):
        """加载通识教育 Demo 数据"""
        try:
            with open(LIBERAL_ARTS_DEMO_FILE, 'r', encoding='utf-8') as f:
                return json.load(f)
        except:
            return {"liberal_arts_demos": {}}
    
    def has_demo_data(self, topic: str) -> bool:
        """检查是否有该主题的 Demo 数据"""
        return topic in self.demo_data.get("demo_topics", {})
    
    def get_animation_html(self, topic: str) -> str | None:
        """获取 HTML 动画内容"""
        if not self.has_demo_data(topic):
            return None
        
        animation_path = self.demo_data["demo_topics"][topic].get("animation")
        if not animation_path:
            return None
        
        # 转换为文件系统路径
        file_path = Path(__file__).parent.parent / animation_path.lstrip("/")
        
        if file_path.exists():
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        return None
    
    def get_image_url(self, topic: str) -> str | None:
        """获取配图 URL"""
        if not self.has_demo_data(topic):
            return None
        
        return self.demo_data["demo_topics"][topic].get("image")
    
    def get_explanation(self, topic: str) -> str | None:
        """获取详细讲解"""
        if not self.has_demo_data(topic):
            return None
        
        return self.demo_data["demo_topics"][topic].get("explanation")
    
    def get_expansions(self, topic: str) -> dict:
        """获取预设的扩散节点"""
        if not self.has_demo_data(topic):
            return {"nodes": [], "links": []}
        
        expansions = self.demo_data["demo_topics"][topic].get("expansions", [])
        
        nodes = expansions
        links = [
            {
                "source": "root",
                "target": exp["id"],
                "relation": exp.get("type", "related")
            }
            for exp in expansions
        ]
        
        return {
            "suggested_expansions": nodes,
            "suggested_links": links
        }
    
    # === 通识教育模块 ===
    
    def has_liberal_arts_demo(self, topic: str) -> bool:
        """检查是否有通识教育 Demo 数据"""
        return topic in self.liberal_arts_data.get("liberal_arts_demos", {})
    
    def get_liberal_arts_perspectives(self, topic: str) -> dict:
        """获取学科视角（新格式）"""
        if not self.has_liberal_arts_demo(topic):
            return {"perspectives": [], "suggested_expansions": [], "suggested_links": [], "scene_data": None}
        
        demo = self.liberal_arts_data["liberal_arts_demos"][topic]
        
        # 新格式使用 disciplines
        disciplines = demo.get("disciplines", [])
        
        # 如果是旧格式（perspectives），兼容处理
        if not disciplines and demo.get("perspectives"):
            disciplines = demo["perspectives"]
        
        # 转换为节点格式
        nodes = []
        links = []
        
        for disc in disciplines:
            nodes.append({
                "id": disc.get("id", disc.get("code", f"disc-{len(nodes)}")),
                "label": disc.get("name", disc.get("discipline", "")),
                "labelZh": disc.get("name", disc.get("discipline_zh", "")),
                "type": "discipline",
                "description": disc.get("core_concept", ""),
                "descriptionZh": disc.get("explanation", disc.get("analysis_zh", ""))[:60] + "...",
                "discipline_data": disc  # 存储完整数据
            })
            
            links.append({
                "source": "root",
                "target": nodes[-1]["id"],
                "relation": "perspective"
            })
        
        return {
            "perspectives": disciplines,  # For backward compatibility
            "suggested_expansions": nodes,
            "suggested_links": links,
            "scene_data": demo  # 返回完整场景数据
        }
    
    def get_liberal_arts_animation(self, topic: str) -> str | None:
        """获取通识教育 HTML 动画内容"""
        if not self.has_liberal_arts_demo(topic):
            return None
        
        demo = self.liberal_arts_data["liberal_arts_demos"][topic]
        animation_path = demo.get("animation_path")
        
        if not animation_path:
            return None
        
        # 转换为文件系统路径
        file_path = Path(__file__).parent.parent / animation_path.lstrip("/")
        
        if file_path.exists():
            with open(file_path, 'r', encoding='utf-8') as f:
                return f.read()
        return None

    def get_convergence_data(self, topic: str) -> dict:
        """获取汇聚数据"""
        if not self.has_liberal_arts_demo(topic):
            return None
        
        demo = self.liberal_arts_data["liberal_arts_demos"][topic]
        return demo.get("convergence", {})


# 全局 Demo 服务实例
demo_service = DemoService()

