import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { NodeData, LinkData, LanguageMode } from '../types';

interface UniverseGraphProps {
  nodes: NodeData[];
  links: LinkData[];
  onNodeClick: (node: NodeData) => void;
  selectedNodeId: string | null;
  languageMode: LanguageMode;
  panelOpen?: boolean;  // 新增：右侧面板是否打开
}

const UniverseGraph: React.FC<UniverseGraphProps> = ({ nodes, links, onNodeClick, selectedNodeId, languageMode, panelOpen = false }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<NodeData, LinkData> | null>(null);

  const [activeNodes, setActiveNodes] = useState<NodeData[]>([]);
  const [activeLinks, setActiveLinks] = useState<LinkData[]>([]);

  // Sync Data
  useEffect(() => {
    const clonedNodes = nodes.map(n => ({ ...n }));
    clonedNodes.forEach(n => {
      const existing = activeNodes.find(an => an.id === n.id);
      if (existing) {
        n.x = existing.x;
        n.y = existing.y;
        n.vx = existing.vx;
        n.vy = existing.vy;
      }
    });

    const clonedLinks = links.map(l => {
        const sourceId = typeof l.source === 'object' ? (l.source as any).id : l.source;
        const targetId = typeof l.target === 'object' ? (l.target as any).id : l.target;
        return { ...l, source: sourceId, target: targetId };
    });

    setActiveNodes(clonedNodes);
    setActiveLinks(clonedLinks);
  }, [nodes.length, links.length]);

  // Main D3 Render
  useEffect(() => {
    if (!svgRef.current) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const svg = d3.select(svgRef.current)
        .attr("viewBox", [0, 0, width, height]);
    
    svg.selectAll("*").remove();

    // If no nodes, stop here after cleanup
    if (activeNodes.length === 0) return;

    // -- DEFS: Gradients for Glowing Orbs --
    const defs = svg.append("defs");
    
    // Root Node Glow (Soft White/Cyan)
    const rootGrad = defs.append("radialGradient").attr("id", "orbRoot");
    rootGrad.append("stop").attr("offset", "0%").attr("stop-color", "#F0F9FF"); // Center white
    rootGrad.append("stop").attr("offset", "40%").attr("stop-color", "#BAE6FD"); // Pale cyan
    rootGrad.append("stop").attr("offset", "100%").attr("stop-color", "rgba(5, 8, 20, 0)"); // Fade to void

    // Child Node Glow (Soft Blue/Grey)
    const childGrad = defs.append("radialGradient").attr("id", "orbChild");
    childGrad.append("stop").attr("offset", "0%").attr("stop-color", "#E2E8F0");
    childGrad.append("stop").attr("offset", "50%").attr("stop-color", "rgba(148, 163, 184, 0.3)");
    childGrad.append("stop").attr("offset", "100%").attr("stop-color", "rgba(5, 8, 20, 0)");

    // Active Highlight Glow
    const activeGrad = defs.append("radialGradient").attr("id", "orbActive");
    activeGrad.append("stop").attr("offset", "0%").attr("stop-color", "#FFFFFF");
    activeGrad.append("stop").attr("offset", "40%").attr("stop-color", "#E0F2FE");
    activeGrad.append("stop").attr("offset", "100%").attr("stop-color", "rgba(255, 255, 255, 0)");


    const g = svg.append("g");
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.2, 3])
      .on("zoom", (event) => g.attr("transform", event.transform));
    svg.call(zoom);

    // Forces - 优化星象布局
    // 当面板打开时，中心点移到左侧剩下 50% 区域的中心
    const centerX = panelOpen ? (width * 0.5) / 2 : width / 2;
    const centerY = height / 2;
    
    // 为每个节点添加随机初始位置（更自然的星象分布）
    activeNodes.forEach((node, i) => {
      if (node.x === undefined || node.x === 0) {
        const angle = (Math.PI * 2 * i) / activeNodes.length + Math.random() * 0.5;
        const radius = 150 + Math.random() * 100;
        node.x = centerX + Math.cos(angle) * radius;
        node.y = centerY + Math.sin(angle) * radius;
      }
    });
    
    const simulation = d3.forceSimulation(activeNodes)
      .force("link", d3.forceLink(activeLinks).id((d: any) => d.id).distance(120)) 
      .force("charge", d3.forceManyBody().strength(-50))  // 极小排斥力
      .force("center", d3.forceCenter(centerX, centerY).strength(0.1))  // 增强中心引力
      .force("collide", d3.forceCollide().radius(40))  // 减小碰撞半径
      .alphaDecay(0.2)  // 极快衰减，几乎立即稳定
      .velocityDecay(0.9);  // 极大阻尼，移动非常缓慢

    simulationRef.current = simulation;

    // Links: Very subtle, thin lines
    const link = g.append("g")
      .attr("stroke", "#ffffff") 
      .attr("stroke-opacity", 0.08) 
      .selectAll("line")
      .data(activeLinks)
      .join("line")
      .attr("stroke-width", 1);

    const nodeGroup = g.append("g")
      .selectAll("g")
      .data(activeNodes)
      .join("g")
      .attr("class", "node-group") 
      .style("cursor", "pointer")
      .call(drag(simulation) as any)
      .on("click", (event, d) => {
        event.stopPropagation();
        onNodeClick(d);
      });

    // 1. The Glowing Orb (Circle) - 添加随机闪烁
    nodeGroup.append("circle")
      .attr("r", (d) => d.type === 'root' ? 35 : 18)
      .attr("fill", (d) => {
         if (d.id === selectedNodeId) return "url(#orbActive)";
         if (d.type === 'root') return "url(#orbRoot)";
         return "url(#orbChild)";
      })
      .attr("class", "node-glow")
      .style("opacity", (d) => {
        if (d.id === selectedNodeId) return 1;
        // 随机初始透明度，创建闪烁效果
        return 0.6 + Math.random() * 0.4;
      })
      .style("animation", (d, i) => {
        if (d.type === 'root') return 'none';
        // 每个节点有不同的闪烁周期（3-6秒）
        const duration = 3 + Math.random() * 3;
        const delay = Math.random() * 2;
        return `starTwinkle ${duration}s ease-in-out ${delay}s infinite`;
      });

    // 2. The Core Dot (Solid center)
    nodeGroup.append("circle")
      .attr("r", (d) => d.type === 'root' ? 4 : 2)
      .attr("fill", "#fff")
      .style("opacity", 0.9);

    // Labels Container
    const labels = nodeGroup.append("g")
        .style("pointer-events", "none")
        .style("opacity", 0.9);

    // English Label (Uppercase, tracked)
    labels.append("text")
      .text(d => d.label.toUpperCase())
      .attr("x", 0)
      .attr("y", (d) => d.type === 'root' ? -40 : -20)
      .attr("text-anchor", "middle")
      .attr("fill", (d) => d.id === selectedNodeId ? "#ffffff" : "#cbd5e1")
      .attr("font-size", (d) => d.type === 'root' ? "12px" : "10px")
      .attr("font-family", "Inter, sans-serif")
      .attr("letter-spacing", "0.15em") // Wide tracking for premium feel
      .attr("font-weight", (d) => d.type === 'root' ? "500" : "400");

    // Chinese Label (Smaller, muted)
    if (languageMode !== LanguageMode.IMMERSION) {
        labels.append("text")
        .text(d => d.labelZh || "")
        .attr("x", 0)
        .attr("y", (d) => d.type === 'root' ? 50 : 30)
        .attr("text-anchor", "middle")
        .attr("fill", (d) => d.id === selectedNodeId ? "#e2e8f0" : "#64748b") // Muted grey
        .attr("font-size", (d) => d.type === 'root' ? "12px" : "9px")
        .attr("font-family", "'Noto Sans SC', sans-serif")
        .attr("font-weight", "300");
    }

    // Hover Effects (using D3 events for performant DOM updates)
    nodeGroup.on("mouseenter", function(event, d) {
       d3.select(this).select(".node-glow")
         .attr("r", (d:any) => d.type === 'root' ? 40 : 25)
         .style("opacity", 1);
       d3.select(this).selectAll("text").attr("fill", "#fff");
    })
    .on("mouseleave", function(event, d) {
       if (d.id !== selectedNodeId) {
          d3.select(this).select(".node-glow")
            .attr("r", (d:any) => d.type === 'root' ? 35 : 18)
            .style("opacity", 0.8);
          d3.select(this).selectAll("text").attr("fill", "#cbd5e1");
       }
    });

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      nodeGroup.attr("transform", (d) => `translate(${d.x},${d.y})`);
    });

    return () => {
      simulation.stop();
    };
  }, [activeNodes, activeLinks, onNodeClick, selectedNodeId, languageMode, panelOpen]);


  function drag(simulation: d3.Simulation<NodeData, LinkData>) {
    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return d3.drag()
      .on("start", dragstarted)
      .on("drag", dragged)
      .on("end", dragended);
  }

  return (
    <svg ref={svgRef} className="w-full h-full absolute top-0 left-0 cursor-move" />
  );
};

export default UniverseGraph;