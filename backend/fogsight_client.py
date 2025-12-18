"""
Fogsight 服务集成模块
负责与 Fogsight 动画生成引擎通信
"""

import requests
import asyncio
import json
from typing import Optional, Dict
import logging

logger = logging.getLogger(__name__)

# Fogsight 服务地址
FOGSIGHT_API_BASE = "http://127.0.0.1:5001"


class FogsightService:
    """Fogsight 动画生成服务封装类"""
    
    def __init__(self, base_url: str = FOGSIGHT_API_BASE):
        self.base_url = base_url
        self.session = requests.Session()
        self.session.timeout = 300  # 5 分钟超时
    
    async def generate_animation(
        self, 
        topic: str,
        language: str = "zh"
    ) -> Dict:
        """
        生成知识点动画（HTML）
        
        Args:
            topic: 知识点名称（如 "量子纠缠"）
            language: 语言（zh/en）
            
        Returns:
            {
                "html_content": "完整的 HTML 动画代码",
                "transcript": "知识点解说",
                "status": "ready" | "processing" | "failed"
            }
        """
        try:
            logger.info(f"Requesting Fogsight animation for topic: {topic}")
            
            # Fogsight 使用 SSE (Server-Sent Events) 流式返回
            # 我们需要收集所有数据块并组合成完整 HTML
            html_content = await self._stream_animation(topic)
            
            if html_content:
                return {
                    "html_content": html_content,
                    "transcript": f"知识点：{topic}",
                    "status": "ready"
                }
            else:
                raise Exception("未能生成动画内容")
                
        except requests.exceptions.Timeout:
            logger.error(f"Fogsight request timeout for topic: {topic}")
            return {
                "html_content": None,
                "transcript": f"动画生成超时，请稍后重试。主题：{topic}",
                "status": "failed"
            }
        except Exception as e:
            logger.error(f"Fogsight generation failed: {e}")
            return {
                "html_content": None,
                "transcript": f"动画生成失败。错误：{str(e)}",
                "status": "failed"
            }
    
    async def _stream_animation(self, topic: str) -> str:
        """接收 SSE 流并组合成完整 HTML"""
        url = f"{self.base_url}/generate"
        
        try:
            response = await asyncio.to_thread(
                self.session.post,
                url,
                json={"topic": topic, "history": None},
                stream=True,
                timeout=240  # 4 分钟超时
            )
            response.raise_for_status()
            
            # 收集所有 SSE 数据块
            accumulated_html = ""
            done = False
            
            for line in response.iter_lines():
                if line:
                    line = line.decode('utf-8')
                    if line.startswith('data: '):
                        data_str = line[6:]  # 移除 "data: " 前缀
                        try:
                            data = json.loads(data_str)
                            if 'token' in data:
                                accumulated_html += data['token']
                            elif 'event' in data and data['event'] == '[DONE]':
                                done = True
                                break
                        except json.JSONDecodeError:
                            pass
            
            # 确保接收到完整的 HTML
            if not done:
                logger.warning("Stream ended without [DONE] event")
            
            # === 关键修复：只提取 HTML 部分 ===
            # Fogsight 返回的内容包含：文字说明 + HTML 代码
            # 我们只需要 HTML 部分（从 <!DOCTYPE html> 到 </html>）
            
            html_start = accumulated_html.find('<!DOCTYPE html>')
            if html_start == -1:
                html_start = accumulated_html.find('<html')
            
            if html_start != -1:
                # 找到 HTML 的结束位置
                html_end = accumulated_html.rfind('</html>')
                if html_end != -1:
                    # 提取纯 HTML 部分
                    pure_html = accumulated_html[html_start:html_end + 7]  # +7 for '</html>'
                    logger.info(f"Successfully extracted HTML for {topic}, length: {len(pure_html)}")
                    return pure_html
                else:
                    logger.error(f"HTML end tag not found for {topic}")
                    raise Exception("HTML end tag </html> not found")
            else:
                logger.error(f"HTML start tag not found for {topic}")
                raise Exception("HTML start tag <!DOCTYPE html> not found")
            
        except Exception as e:
            logger.error(f"Stream error: {e}")
            raise
    
    def _make_request(self, endpoint: str, data: dict) -> dict:
        """同步发送 HTTP 请求"""
        url = f"{self.base_url}{endpoint}"
        
        try:
            response = self.session.post(
                url,
                json=data,
                headers={"Content-Type": "application/json"}
            )
            response.raise_for_status()
            return response.json()
        except requests.exceptions.ConnectionError:
            raise Exception(
                f"无法连接到 Fogsight 服务 ({self.base_url})。"
                "请确保 Fogsight 服务已启动（运行 python fogsight-service/start_fogsight.py）"
            )
        except requests.exceptions.HTTPError as e:
            raise Exception(f"Fogsight API error: {e.response.text}")
    
    async def check_health(self) -> bool:
        """检查 Fogsight 服务是否在线"""
        try:
            response = await asyncio.to_thread(
                self.session.get,
                f"{self.base_url}/"
            )
            return response.status_code == 200
        except:
            return False


# 全局 Fogsight 服务实例
fogsight_service = FogsightService()

