import React, { useState, useCallback, useEffect } from 'react';
import StarField from './components/StarField';
import UniverseGraph from './components/UniverseGraph';
import SupernovaPanel from './components/SupernovaPanel';
import Sidebar, { HistoryItem } from './components/Sidebar';
import Settings from './components/Settings';
import KnowledgePanel from './components/KnowledgePanel';
import WordPanel from './components/WordPanel';
import ScenarioPanel from './components/ScenarioPanel';
import LiberalArtsPanel from './components/LiberalArtsPanel';
import BrandLanding from './components/BrandLanding';
import ExplorationUniverse from './components/ExplorationUniverse';
import { expandNode, generateStory, generateVideo, generateImage, generateKnowledgeVideo } from './services/geminiService';
import { GalaxyMode, LanguageMode, NodeData, LinkData, SupernovaContent, MediaType } from './types';
import { storage } from './utils/storage';

// 节点动画状态接口
interface NodeAnimationState {
  htmlContent: string | null;
  transcript: string;
  loading: boolean;
  status: string;
}

function App() {
  // State
  const [input, setInput] = useState('');
  const [galaxyMode, setGalaxyMode] = useState<GalaxyMode>(GalaxyMode.WORD);
  const [languageMode, setLanguageMode] = useState<LanguageMode>(LanguageMode.DUAL);
  
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [links, setLinks] = useState<LinkData[]>([]);
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);
  const [isExpanding, setIsExpanding] = useState(false);
  
  const [supernovaContent, setSupernovaContent] = useState<SupernovaContent | null>(null);

  // Sidebar & Settings State
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [uiLanguage, setUiLanguage] = useState('zh');

  // Animation State (for Knowledge mode)
  const [nodeAnimations, setNodeAnimations] = useState<Map<string, NodeAnimationState>>(new Map());
  const [currentPlayingAnimation, setCurrentPlayingAnimation] = useState<string | null>(null);
  
  // Favorite nodes
  const [favoritedNodes, setFavoritedNodes] = useState<Set<string>>(new Set());
  
  // Pre-generated expansions (扩散建议缓存)
  const [expansionCache, setExpansionCache] = useState<Map<string, {nodes: NodeData[], links: LinkData[]}>>(new Map());
  
  // 页面流程状态
  const [currentPage, setCurrentPage] = useState<'landing' | 'universe' | 'content'>('landing');
  
  // 星星交互状态（用于 ExplorationUniverse 页面）
  const [showStarDialog, setShowStarDialog] = useState(false);
  const [starDialogPosition, setStarDialogPosition] = useState({ x: 0, y: 0 });
  const [selectedStarInfo, setSelectedStarInfo] = useState<{ isSuggestion: boolean; id: number } | null>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedHistory = storage.getHistory();
    const savedSettings = storage.getSettings();
    setHistory(savedHistory);
    setUiLanguage(savedSettings.language);
  }, []);

  // Save current session to history
  const saveToHistory = useCallback(() => {
    if (nodes.length === 0) return;
    
    const historyItem: HistoryItem = {
      id: `session-${Date.now()}`,
      title: input || nodes[0]?.label || 'Untitled',
      mode: galaxyMode,
      timestamp: Date.now(),
      nodes: nodes,
      links: links
    };
    
    storage.addHistoryItem(historyItem);
    setHistory(storage.getHistory());
  }, [nodes, links, input, galaxyMode]);

  // Handlers
  const handleStartFromUniverse = (userInput: string, selectedMode: GalaxyMode) => {
    setInput(userInput);
    setGalaxyMode(selectedMode);
    // Pass input directly to avoid closure stale state
    setTimeout(() => {
      handleStart(userInput);
    }, 100);
  };

  const handleStart = async (overrideInput?: string) => {
    const topic = overrideInput || input;
    if (!topic.trim()) return;
    
    setIsExpanding(true);

    // Save previous session to history before starting new one
    if (nodes.length > 0) {
      saveToHistory();
    }

    // === 场景检测逻辑 (仅限 Word Mode) ===
    const isScenario = galaxyMode === GalaxyMode.WORD && (
      topic.includes(' ') || topic.length > 15 || /在|at|how to|学习/i.test(topic)
    );

    // === 场景模式处理 (提前处理，避免重复节点) ===
    if (isScenario) {
      try {
        const response = await fetch('http://localhost:8000/api/word/scenario', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ scenario: topic })
        });
        const galaxyData = await response.json();
        
        // 只有当成功获取到节点时才处理
        if (galaxyData.nodes && galaxyData.nodes.length > 0) {
          // 注入 scenario_data 到中心节点，避免后续重复请求
          const nodesWithData = galaxyData.nodes.map((n: any) => {
             if (n.id === 'scenario-root' && galaxyData.scenario_data) {
                return { ...n, scenarioData: galaxyData.scenario_data };
             }
             return n;
          });

          // 直接使用后端返回的完整节点列表
          setNodes(nodesWithData);
          setLinks(galaxyData.links || []);
          
          // 设置中心节点为选中状态
          const centerNode = nodesWithData.find((n: any) => n.id === 'scenario-root') || nodesWithData[0];
          if (centerNode) {
            setSelectedNode(centerNode);
          }
          
          setIsExpanding(false);
          return; // 成功处理场景，结束函数
        }
        console.log("Scenario generation returned no nodes, falling back to word mode.");
      } catch (e) {
        console.error("Scenario generation error:", e);
        // 出错时继续向下执行，降级到普通模式
      }
    }

    // === 非场景模式：创建标准 rootNode ===
    const rootNode: NodeData = {
      id: 'root',
      label: topic,
      labelZh: '', 
      type: 'root',
      description: 'Origin',
      descriptionZh: '原点',
      expanded: true,
      x: 0,
      y: 0
    };

    setNodes([rootNode]);
    setLinks([]);
    setSelectedNode(rootNode);

    try {

        // === 新增：知识模式自动生成中心动画 ===
        if (galaxyMode === GalaxyMode.KNOWLEDGE) {
          // 设置加载状态
          setNodeAnimations(new Map([[rootNode.id, {
            htmlContent: null,
            transcript: uiLanguage === 'zh' ? '正在生成动画...' : 'Generating animation...',
            loading: true,
            status: 'processing'
          }]]));
          
          // 异步生成动画（不阻塞节点生成）
          generateKnowledgeVideo(topic, uiLanguage).then(result => {
            setNodeAnimations(prev => {
              const newMap = new Map(prev);
              newMap.set(rootNode.id, {
                htmlContent: result.htmlContent,
                transcript: result.transcript,
                loading: false,
                status: result.status
              });
              return newMap;
            });
            
            // 自动显示
            if (result.htmlContent) {
              setCurrentPlayingAnimation(rootNode.id);
            }
          }).catch(err => {
            console.error('Animation generation failed:', err);
            setNodeAnimations(prev => {
              const newMap = new Map(prev);
              newMap.set(rootNode.id, {
                htmlContent: null,
                transcript: uiLanguage === 'zh' ? '动画生成失败，请确保 Fogsight 服务已启动 (端口 5001)' : 'Animation generation failed',
                loading: false,
                status: 'failed'
              });
              return newMap;
            });
          });
        }
        // === 新增结束 ===

        // 通识教育模式使用专门的 API
        let galaxyData;
        if (galaxyMode === GalaxyMode.LIBERAL_ARTS) {
          const response = await fetch('http://localhost:8000/api/liberal-arts/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic: topic })
          });
          galaxyData = await response.json();
        } else {
          galaxyData = await expandNode(topic, galaxyMode, 0);
        }
        
        // 只添加初始节点（不包含扩散建议）
        const filteredNewNodes = galaxyData.newNodes.filter(n => n.id !== 'root');

        setNodes(prev => [...prev, ...filteredNewNodes]);
        setLinks(prev => [...prev, ...galaxyData.newLinks]);
        
        // === 缓存预生成的扩散建议（不立即显示）===
        if (galaxyData.suggestedExpansions && galaxyData.suggestedExpansions.length > 0) {
          setExpansionCache(prev => {
            const newCache = new Map(prev);
            newCache.set(rootNode.id, {
              nodes: galaxyData.suggestedExpansions,
              links: galaxyData.suggestedLinks || []
            });
            return newCache;
          });
          console.log(`✅ Cached ${galaxyData.suggestedExpansions.length} expansion suggestions for ${topic} (not displayed yet)`);
        } else {
          console.log(`ℹ️ No expansion suggestions for ${topic}`);
        }
    } catch (e) {
        console.error("Error starting galaxy:", e);
    }
    
    setIsExpanding(false);
  };

  const handleNodeClick = useCallback(async (node: NodeData) => {
    setSelectedNode(node);
    
    // === 新增：知识模式下自动生成动画 ===
    if (galaxyMode === GalaxyMode.KNOWLEDGE) {
      // 检查是否已有动画
      if (!nodeAnimations.has(node.id)) {
        // 设置加载状态
        setNodeAnimations(prev => {
          const newMap = new Map(prev);
          newMap.set(node.id, {
            htmlContent: null,
            transcript: uiLanguage === 'zh' ? '正在生成动画...' : 'Generating animation...',
            loading: true,
            status: 'processing'
          });
          return newMap;
        });
        
        try {
          // 生成动画
          const result = await generateKnowledgeVideo(node.label, uiLanguage);
          
          setNodeAnimations(prev => {
            const newMap = new Map(prev);
            newMap.set(node.id, {
              htmlContent: result.htmlContent,
              transcript: result.transcript,
              loading: false,
              status: result.status
            });
            return newMap;
          });
          
          // 自动显示
          if (result.htmlContent) {
            setCurrentPlayingAnimation(node.id);
          }
        } catch (err) {
          console.error('Animation generation failed:', err);
          setNodeAnimations(prev => {
            const newMap = new Map(prev);
            newMap.set(node.id, {
              htmlContent: null,
              transcript: uiLanguage === 'zh' ? '动画生成失败' : 'Failed to generate animation',
              loading: false,
              status: 'failed'
            });
            return newMap;
          });
        }
      } else {
        // 已有动画，直接切换显示
        const animationState = nodeAnimations.get(node.id);
        if (animationState?.htmlContent) {
          setCurrentPlayingAnimation(node.id);
        }
      }
    }
    // === 新增结束 ===
  }, [galaxyMode, nodeAnimations, uiLanguage]);

  const handleExpandNode = async () => {
    if (!selectedNode || isExpanding) return;
    
    // === Liberal Arts Mode: 扩散学科节点 ===
    if (galaxyMode === GalaxyMode.LIBERAL_ARTS) {
      setIsExpanding(true);
      try {
        const response = await fetch('http://localhost:8000/api/liberal-arts/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic: selectedNode.label })
        });
        
        const data = await response.json();
        
        if (data.suggested_expansions && data.suggested_expansions.length > 0) {
          const disciplineNodes = data.suggested_expansions.map((exp: any) => ({
            ...exp,
            id: `${selectedNode.id}-${exp.id}`,
            type: 'discipline'
          }));
          
          const disciplineLinks = data.suggested_links.map((l: any) => ({
            ...l,
            source: selectedNode.id,
            target: `${selectedNode.id}-${l.target}`
          }));
          
          setNodes(prev => [...prev, ...disciplineNodes]);
          setLinks(prev => [...prev, ...disciplineLinks]);
        }
      } catch (error) {
        console.error('Failed to expand Liberal Arts node:', error);
      } finally {
        setIsExpanding(false);
      }
      return;
    }
    
    // === 优化：优先使用缓存的扩散建议 ===
    const cachedExpansion = expansionCache.get(selectedNode.id);
    
    if (cachedExpansion && cachedExpansion.nodes.length > 0) {
      // 使用缓存（立即显示，无需等待）
      console.log(`⚡ Using cached expansions for ${selectedNode.label}`);
      
      const remappedLinks = cachedExpansion.links.map(l => ({
        ...l,
        source: selectedNode.id,  // 连接到当前选中节点
        target: l.target
      }));
      
      setNodes(prev => {
        const existingIds = new Set(prev.map(n => n.id));
        const unique = cachedExpansion.nodes.filter(n => !existingIds.has(n.id));
        return [...prev, ...unique];
      });
      
      setLinks(prev => [...prev, ...remappedLinks]);
      
      // 清除缓存（已使用）
      setExpansionCache(prev => {
        const newCache = new Map(prev);
        newCache.delete(selectedNode.id);
        return newCache;
      });
      
      return;
    }
    
    // === 无缓存：实时生成 ===
    setIsExpanding(true);

    const galaxyData = await expandNode(selectedNode.label, galaxyMode, 1);

    const remappedLinks = galaxyData.newLinks.map(l => ({
        ...l,
        source: l.source === 'root' ? selectedNode.id : l.source,
        target: l.target === 'root' ? selectedNode.id : l.target
    }));

    const remappedNodes = galaxyData.newNodes.map(n => ({
        ...n,
        id: n.id === 'root' ? `sub-${Date.now()}` : n.id 
    })).filter(n => n.id !== `sub-${Date.now()}`);

    setNodes(prev => {
        const existingIds = new Set(prev.map(n => n.id));
        const unique = remappedNodes.filter(n => !existingIds.has(n.id));
        return [...prev, ...unique];
    });

    setLinks(prev => [...prev, ...remappedLinks]);
    
    // 缓存新的扩散建议（如果有）
    if (galaxyData.suggestedExpansions && galaxyData.suggestedExpansions.length > 0) {
      // 为每个新节点预生成扩散建议
      remappedNodes.forEach(node => {
        // 这里可以进一步优化：为每个新节点也预生成扩散
        // 暂时只为根节点预生成
      });
    }
    
    setIsExpanding(false);
  };

  const handleSupernova = async (type: MediaType) => {
    if (!selectedNode) return;
    
    setSupernovaContent({
      title: selectedNode.label,
      subtitle: selectedNode.labelZh,
      content: uiLanguage === 'zh' ? '正在生成详细讲解...' : 'Generating details...',
      mediaType: type,
      loading: true
    });

    try {
      const parentLink = links.find(l => {
          const targetId = typeof l.target === 'object' ? (l.target as any).id : l.target;
          return targetId === selectedNode.id;
      });
      const parentSource = parentLink ? (typeof parentLink.source === 'object' ? (parentLink.source as any).label : 'Unknown') : 'Origin';
      const context = `${parentSource} -> ${selectedNode.label}. ${selectedNode.description}`;

      // 调用详细讲解 API（包含图片）
      const response = await fetch(`http://localhost:8000/api/detailed-explanation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedNode.label,
          context: context,
          language: uiLanguage
        })
      });

      const data = await response.json();

      setSupernovaContent({
        title: selectedNode.label,
        subtitle: selectedNode.labelZh,
        content: data.explanation,
        mediaType: MediaType.IMAGE,  // 显示图片
        mediaUrl: data.image_url,
        loading: false
      });

    } catch (e) {
      setSupernovaContent(prev => prev ? { 
        ...prev, 
        content: uiLanguage === 'zh' ? "信号丢失。" : "Signal lost.", 
        loading: false 
      } : null);
    }
  };

  const handleNewChat = () => {
    // Save current session before clearing
    if (nodes.length > 0) {
      saveToHistory();
    }
    
    setNodes([]);
    setLinks([]);
    setSelectedNode(null);
    setInput('');
    setSupernovaContent(null);
    setShowStarDialog(false);
    // 保持在 universe 页面，不跳转
  };

  const handleLoadHistory = (item: HistoryItem) => {
    // Save current session first
    if (nodes.length > 0) {
      saveToHistory();
    }

    setNodes(item.nodes);
    setLinks(item.links);
    setInput(item.title);
    setGalaxyMode(item.mode as GalaxyMode);
    setSelectedNode(null);
    setSupernovaContent(null);
  };

  const handleDeleteHistory = (id: string) => {
    storage.deleteHistoryItem(id);
    setHistory(storage.getHistory());
  };

  const handleLanguageChange = (lang: string) => {
    setUiLanguage(lang);
    storage.saveSettings({ language: lang });
  };

  const handleClearHistory = () => {
    storage.clearHistory();
    setHistory([]);
    setSettingsOpen(false);
  };

  const getUIText = (zh: string, en: string) => uiLanguage === 'zh' ? zh : en;

  const handleFavorite = useCallback(() => {
    if (!selectedNode) return;
    
    setFavoritedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(selectedNode.id)) {
        newSet.delete(selectedNode.id);
      } else {
        newSet.add(selectedNode.id);
      }
      return newSet;
    });
  }, [selectedNode]);

  return (
    <div className="relative w-full h-screen text-starlight-100 overflow-hidden font-sans selection:bg-white/20 selection:text-white">
      {/* 页面 1：品牌启动页 */}
      {currentPage === 'landing' && (
        <BrandLanding 
          onEnter={() => setCurrentPage('universe')}
          language={uiLanguage}
        />
      )}

      {/* 页面 2：学习宇宙（整合输入和内容展示） */}
      {currentPage === 'universe' && (
        <>
          {/* 统一的星空背景 - 带模式切换动画 */}
          <StarField 
            mode={galaxyMode}
            showInteractiveStars={nodes.length === 0}
            onStarClick={(x, y, isSuggestion, starId) => {
              // 星星点击逻辑（仅在输入阶段生效）
              if (nodes.length === 0) {
                setStarDialogPosition({ x, y });
                setSelectedStarInfo({ isSuggestion, id: starId });
                setShowStarDialog(true);
              }
            }}
            onBackgroundClick={() => {
              // 背景点击逻辑
              if (nodes.length === 0) {
                setShowStarDialog(false);
                setSelectedStarInfo(null);
              }
            }}
          />

          {/* Top HUD - 全局显示 (除了 Landing Page) */}
          <div className="absolute top-0 left-0 w-full p-8 z-50 flex justify-between items-start pointer-events-none">
            {/* 左上角：两个按钮并排 */}
            <div className="pointer-events-auto flex items-center gap-4">
              {/* Menu Button */}
              <button 
                onClick={() => setSidebarOpen(true)}
                className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-white/40 hover:text-white text-white/40 transition-all"
                title={getUIText('菜单', 'Menu')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              {/* Back Button (仅在有内容或在输入界面时显示，视需求而定) */}
              {/* 这里我们让它始终显示，功能是重置/新对话 */}
              <button
                onClick={handleNewChat}
                className={`w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:border-white/40 hover:text-white transition-all ${
                  nodes.length === 0 ? 'text-white/20 cursor-not-allowed opacity-50' : 'text-white/40'
                }`}
                disabled={nodes.length === 0} // 初始状态禁用返回，或者您可以去掉 disabled 让它总是可用
                title={getUIText('返回', 'Return')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
            </div>

            {/* 右上角：品牌名 */}
            <h1 className="text-sm font-light uppercase tracking-[0.3em] text-white/20">StellarMind</h1>
          </div>

          {/* 阶段 1：输入界面（nodes 为空时） */}
          {nodes.length === 0 && (
            <ExplorationUniverse 
              onSubmit={handleStartFromUniverse}
              language={uiLanguage}
              showDialog={showStarDialog}
              dialogPosition={starDialogPosition}
              onCloseDialog={() => {
                setShowStarDialog(false);
                setSelectedStarInfo(null);
              }}
              currentMode={galaxyMode}
              onModeChange={setGalaxyMode}
              selectedStarInfo={selectedStarInfo}
            />
          )}

          {/* Sidebar - Always rendered */}
          <Sidebar 
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            history={history}
            onNewChat={handleNewChat}
            onLoadHistory={handleLoadHistory}
            onDeleteHistory={handleDeleteHistory}
            onOpenSettings={() => {
              setSidebarOpen(false);
              setSettingsOpen(true);
            }}
            currentLanguage={uiLanguage}
          />

          {/* Settings Modal - Always rendered */}
          <Settings 
            isOpen={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            language={uiLanguage}
            onLanguageChange={handleLanguageChange}
            languageMode={languageMode}
            onLanguageModeChange={(mode) => setLanguageMode(mode as LanguageMode)}
            onClearHistory={handleClearHistory}
          />

          {/* 阶段 2：内容展示（nodes 有内容时） */}
          {nodes.length > 0 && (
            <>
              {/* Main Graph Visualization */}
              <div className="absolute inset-0 z-10">
                <UniverseGraph 
                  nodes={nodes} 
                  links={links} 
                  onNodeClick={handleNodeClick}
                  selectedNodeId={selectedNode?.id || null}
                  languageMode={languageMode}
                  panelOpen={selectedNode !== null}
                />
              </div>

              {/* Top HUD moved to global scope */}

              {/* Right Info Panel - 知识模式 */}
              {selectedNode && galaxyMode === GalaxyMode.KNOWLEDGE && (
                <div className="absolute top-0 right-0 h-full z-20 w-1/2 animate-in slide-in-from-right-5 fade-in duration-700 p-8">
                  <div className="glass-panel h-full relative hover:bg-void-800/40 transition-colors duration-500 rounded-2xl p-6" style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(186, 230, 253, 0.2) transparent'
                  }}>
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-starlight-cyan/40 rounded-r-sm"></div>
                    <div className="pl-6 h-full">
                      <KnowledgePanel 
                        node={selectedNode}
                        animation={nodeAnimations.get(selectedNode.id) || null}
                        onExpand={handleExpandNode}
                        onFavorite={handleFavorite}
                        isExpanding={isExpanding}
                        isFavorited={favoritedNodes.has(selectedNode.id)}
                        language={uiLanguage}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Right Info Panel - 场景学习模式 */}
              {selectedNode && galaxyMode === GalaxyMode.WORD && selectedNode.type === 'scenario' && (
                <div className="absolute top-0 right-0 h-full z-20 w-1/2 animate-in slide-in-from-right-5 fade-in duration-700 p-8">
                  <div className="glass-panel h-full relative hover:bg-void-800/40 transition-colors duration-500 rounded-2xl p-6" style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(186, 230, 253, 0.2) transparent'
                  }}>
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-starlight-cyan/40 rounded-r-sm"></div>
                    <div className="pl-6 h-full">
                      <ScenarioPanel 
                        scenario={selectedNode.label}
                        initialData={(selectedNode as any).scenarioData}
                        onExpand={handleExpandNode}
                        onFavorite={handleFavorite}
                        isExpanding={isExpanding}
                        isFavorited={favoritedNodes.has(selectedNode.id)}
                        language={uiLanguage}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Right Info Panel - 单词模式 (单个单词) */}
              {selectedNode && galaxyMode === GalaxyMode.WORD && selectedNode.type !== 'scenario' && (
                <div className="absolute top-0 right-0 h-full z-20 w-1/2 animate-in slide-in-from-right-5 fade-in duration-700 p-8">
                  <div className="glass-panel h-full relative hover:bg-void-800/40 transition-colors duration-500 rounded-2xl p-6" style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(186, 230, 253, 0.2) transparent'
                  }}>
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-starlight-cyan/40 rounded-r-sm"></div>
                    <div className="pl-6 h-full">
                      <WordPanel 
                        word={selectedNode.label}
                        onExpand={handleExpandNode}
                        onFavorite={handleFavorite}
                        isExpanding={isExpanding}
                        isFavorited={favoritedNodes.has(selectedNode.id)}
                        language={uiLanguage}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Right Info Panel - 通识教育模式 (根节点) */}
              {selectedNode && galaxyMode === GalaxyMode.LIBERAL_ARTS && selectedNode.type !== 'discipline' && (
                <div className="absolute top-0 right-0 h-full z-20 w-1/2 animate-in slide-in-from-right-5 fade-in duration-700 p-8">
                  <div className="glass-panel h-full relative hover:bg-void-800/40 transition-colors duration-500 rounded-2xl p-6" style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(186, 230, 253, 0.2) transparent'
                  }}>
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-starlight-cyan/40 rounded-r-sm"></div>
                    <div className="pl-6 h-full">
                      <LiberalArtsPanel 
                        topic={selectedNode.label}
                        onExpand={handleExpandNode}
                        onFavorite={handleFavorite}
                        isExpanding={isExpanding}
                        isFavorited={favoritedNodes.has(selectedNode.id)}
                        language={uiLanguage}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Right Info Panel - 通识教育模式 (学科节点) */}
              {selectedNode && galaxyMode === GalaxyMode.LIBERAL_ARTS && selectedNode.type === 'discipline' && (
                <div className="absolute top-0 right-0 h-full z-20 w-1/2 animate-in slide-in-from-right-5 fade-in duration-700 p-8">
                  <div className="glass-panel h-full relative hover:bg-void-800/40 transition-colors duration-500 rounded-2xl p-6 overflow-y-auto custom-scrollbar" style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: 'rgba(186, 230, 253, 0.2) transparent'
                  }}>
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-starlight-gold/40 rounded-r-sm"></div>
                    <div className="pl-6 space-y-6">
                      {/* 学科标题 */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h2 className="text-2xl font-serif text-white">{(selectedNode as any).labelZh || selectedNode.label}</h2>
                          <button 
                            onClick={handleFavorite}
                            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                          >
                            <svg className={`w-5 h-5 ${favoritedNodes.has(selectedNode.id) ? 'text-starlight-gold fill-current' : 'text-white/30'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                          </button>
                        </div>
                        <p className="text-xs text-white/40 uppercase tracking-widest">{(selectedNode as any).label}</p>
                      </div>

                      {/* 核心概念 */}
                      {(selectedNode as any).discipline_data?.core_concept && (
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                          <h4 className="text-sm text-starlight-gold font-medium mb-2 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                              <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                            </svg>
                            核心概念
                          </h4>
                          <p className="text-white/90 font-medium">{(selectedNode as any).discipline_data.core_concept}</p>
                        </div>
                      )}

                      {/* 详细解释 */}
                      {(selectedNode as any).discipline_data?.explanation && (
                        <div className="bg-[#0f172a] border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-1 h-full bg-starlight-cyan/50"></div>
                          <h4 className="text-sm text-white/70 mb-3 uppercase tracking-wider">详细解释</h4>
                          <p className="text-starlight-100/90 leading-relaxed">
                            {(selectedNode as any).discipline_data.explanation}
                          </p>
                          {(selectedNode as any).discipline_data.analysis_zh && (
                            <p className="text-starlight-100/80 text-sm mt-3 italic border-l-2 border-white/20 pl-4">
                              {(selectedNode as any).discipline_data.analysis_zh}
                            </p>
                          )}
                        </div>
                      )}

                      {/* 关键公式/事实 */}
                      {(selectedNode as any).discipline_data?.key_formula_or_fact && (
                        <div className="bg-gradient-to-br from-starlight-gold/10 to-starlight-cyan/10 border border-starlight-gold/20 rounded-2xl p-6">
                          <h4 className="text-sm text-starlight-gold font-medium mb-3 flex items-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            关键公式/事实
                          </h4>
                          <code className="text-white/90 text-sm font-mono bg-black/20 px-3 py-2 rounded block">
                            {(selectedNode as any).discipline_data.key_formula_or_fact}
                          </code>
                        </div>
                      )}

                      {/* 关键概念标签 */}
                      {(selectedNode as any).discipline_data?.key_concepts_zh && (
                        <div className="space-y-2">
                          <h4 className="text-sm text-white/50 uppercase tracking-wider">关键概念</h4>
                          <div className="flex flex-wrap gap-2">
                            {(selectedNode as any).discipline_data.key_concepts_zh.map((concept: string, i: number) => (
                              <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs text-white/70">
                                {concept}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Supernova Modal */}
              {supernovaContent && (
                <SupernovaPanel 
                  content={supernovaContent} 
                  onClose={() => setSupernovaContent(null)} 
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

export default App;
