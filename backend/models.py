from pydantic import BaseModel
from typing import List, Optional, Literal

# --- 请求模型 ---

class ExpandRequest(BaseModel):
    center_node: str
    mode: Literal["word", "knowledge", "liberal_arts"]  # 对应 PRD 的三个模块
    context: Optional[str] = None

class SupernovaRequest(BaseModel):
    node_label: str
    node_context: str
    media_type: Literal["story", "video", "image", "game"]

# --- 响应模型 ---

class Node(BaseModel):
    id: str
    label: str
    labelZh: str
    type: str  # e.g., "root", "definition", "scenario", "analogy"
    description: str
    descriptionZh: str
    x: Optional[float] = 0
    y: Optional[float] = 0

class Link(BaseModel):
    source: str
    target: str
    relation: str

class GalaxyResponse(BaseModel):
    nodes: List[Node]
    links: List[Link]
    suggested_expansions: Optional[List[Node]] = []  # 新增：预生成的扩散节点
    suggested_links: Optional[List[Link]] = []  # 新增：预生成的连接

class SupernovaResponse(BaseModel):
    title: str
    content: str
    media_url: Optional[str] = None
    media_type: str


