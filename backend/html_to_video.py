"""
HTML 动画转 MP4 视频服务（简化版）
使用 Playwright 直接录制视频
"""

import asyncio
import os
import logging
from pathlib import Path
import hashlib
import shutil

logger = logging.getLogger(__name__)

# 视频输出目录
VIDEO_OUTPUT_DIR = Path(__file__).parent.parent / "static" / "videos"
VIDEO_OUTPUT_DIR.mkdir(parents=True, exist_ok=True)


class HTMLToVideoConverter:
    """HTML 动画转视频转换器"""
    
    def __init__(self):
        self.playwright = None
        self.browser = None
    
    async def initialize(self):
        """初始化 Playwright"""
        if self.playwright is None:
            from playwright.async_api import async_playwright
            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(headless=True)
            logger.info("Playwright initialized")
    
    async def close(self):
        """关闭浏览器"""
        if self.browser:
            await self.browser.close()
        if self.playwright:
            await self.playwright.stop()
    
    async def convert_html_to_video(
        self, 
        html_content: str, 
        topic: str,
        duration: int = 30
    ) -> str:
        """
        将 HTML 动画转换为 MP4 视频
        
        Args:
            html_content: 完整的 HTML 代码
            topic: 主题名称（用于文件命名）
            duration: 录制时长（秒）
            
        Returns:
            视频文件的 URL 路径
        """
        try:
            await self.initialize()
            
            # 生成唯一文件名
            topic_safe = "".join(c for c in topic if c.isalnum() or c in (' ', '-', '_'))[:20]
            topic_hash = hashlib.md5(topic.encode()).hexdigest()[:8]
            video_filename = f"{topic_hash}_{topic_safe}.webm"
            video_path = VIDEO_OUTPUT_DIR / video_filename
            
            # 如果已存在，直接返回
            if video_path.exists():
                logger.info(f"Video already exists: {video_filename}")
                return f"/static/videos/{video_filename}"
            
            logger.info(f"Converting HTML to video for: {topic}")
            
            # 创建带视频录制的上下文
            context = await self.browser.new_context(
                viewport={"width": 1920, "height": 1080},
                record_video_dir=str(VIDEO_OUTPUT_DIR),
                record_video_size={"width": 1920, "height": 1080}
            )
            
            page = await context.new_page()
            
            # 加载 HTML 内容
            await page.set_content(html_content, wait_until='networkidle')
            
            # 等待动画初始化
            await asyncio.sleep(3)
            
            # 录制指定时长
            logger.info(f"Recording for {duration} seconds...")
            await asyncio.sleep(duration)
            
            # 关闭页面触发视频保存
            await page.close()
            await context.close()
            
            # 等待视频文件写入完成
            await asyncio.sleep(2)
            
            # 查找最新生成的视频文件
            video_files = list(VIDEO_OUTPUT_DIR.glob("*.webm"))
            if video_files:
                latest_video = max(video_files, key=lambda p: p.stat().st_mtime)
                
                # 重命名为目标文件名
                shutil.move(str(latest_video), str(video_path))
                
                logger.info(f"Video saved: {video_filename}")
                return f"/static/videos/{video_filename}"
            else:
                raise Exception("No video file was created")
            
        except Exception as e:
            logger.error(f"HTML to video conversion failed: {e}")
            raise
        finally:
            # 清理临时文件
            temp_files = list(VIDEO_OUTPUT_DIR.glob("video-*.webm"))
            for f in temp_files:
                try:
                    f.unlink()
                except:
                    pass


# 全局转换器实例
video_converter = HTMLToVideoConverter()


# 清理函数（在应用关闭时调用）
async def cleanup_video_converter():
    await video_converter.close()
