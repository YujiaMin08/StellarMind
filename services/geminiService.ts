import { GalaxyMode, NodeData, LinkData } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

export async function expandNode(centerNode: string, mode: GalaxyMode, depth: number): Promise<{ 
  newNodes: NodeData[], 
  newLinks: LinkData[],
  suggestedExpansions?: NodeData[],
  suggestedLinks?: LinkData[]
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/expand`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        center_node: centerNode,
        mode: mode,
      }),
    });

    if (!response.ok) {
        throw new Error('Network response was not ok');
    }

    const data = await response.json();
    
    // Transform backend data
    const nodes = data.nodes.map((n: any) => ({
        ...n,
        expanded: false,
        x: 0, 
        y: 0
    }));

    // Transform suggested expansions
    const suggestedExpansions = (data.suggested_expansions || []).map((n: any) => ({
        ...n,
        expanded: false,
        x: 0,
        y: 0
    }));
    
    return { 
      newNodes: nodes, 
      newLinks: data.links,
      suggestedExpansions: suggestedExpansions,
      suggestedLinks: data.suggested_links || []
    };

  } catch (error) {
    console.error("Expansion failed:", error);
    return { newNodes: [], newLinks: [], suggestedExpansions: [], suggestedLinks: [] };
  }
}

export async function generateStory(nodeLabel: string, context: string): Promise<string> {
    try {
        const response = await fetch(`${API_BASE_URL}/supernova`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                node_label: nodeLabel,
                node_context: context,
                media_type: 'story'
            }),
        });
        const data = await response.json();
        return data.content;
    } catch (e) {
        return "Story generation failed.";
    }
}

export async function generateVideo(prompt: string): Promise<string> {
   // The backend handles the prompt logic, frontend just passes the node label really, 
   // but to keep signature similar we can adapt.
   // Simplified: We assume 'prompt' contains the description.
   try {
        const response = await fetch(`${API_BASE_URL}/supernova`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                node_label: "Video Request", 
                node_context: prompt,
                media_type: 'video'
            }),
  });
        const data = await response.json();
        return data.content; // In this mock, content is the script. URL is separate.
    } catch (e) {
        return "";
    }
}

export async function generateImage(prompt: string): Promise<string> {
  try {
        const response = await fetch(`${API_BASE_URL}/supernova`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                node_label: "Image Request",
                node_context: prompt,
                media_type: 'image'
            }),
        });
        const data = await response.json();
        return data.media_url || ""; 
  } catch (e) {
        return "";
  }
}

/**
 * 使用 Fogsight 生成知识点讲解动画
 * @param topic 知识点名称
 * @param language 语言（zh/en）
 * @param outputFormat 输出格式（html/video）
 * @returns 动画数据
 */
export async function generateKnowledgeVideo(
    topic: string,
    language: string = 'zh',
    outputFormat: 'html' | 'video' = 'html'
): Promise<{ htmlContent: string | null; videoUrl: string | null; transcript: string; status: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/generate-animation`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                topic,
                language,
                output_format: outputFormat,
                video_duration: 30  // 30 秒视频
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        return {
            htmlContent: data.html_content || null,
            videoUrl: data.video_url || null,
            transcript: data.transcript,
            status: data.status
        };
    } catch (error) {
        console.error("Knowledge animation generation error:", error);
        return {
            htmlContent: null,
            videoUrl: null,
            transcript: `动画生成失败。请确保 Fogsight 服务已启动 (端口 5001)。错误：${error}`,
            status: 'failed'
        };
    }
}

/**
 * 检查 Fogsight 服务健康状态
 * @returns 是否在线
 */
export async function checkFogsightHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/fogsight/health`);
        const data = await response.json();
        return data.fogsight_online;
    } catch (e) {
        return false;
  }
}
