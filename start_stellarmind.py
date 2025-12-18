#!/usr/bin/env python3
"""
星想 StellarMind 统一启动脚本
同时启动：前端、后端、Fogsight 服务
"""

import subprocess
import time
import webbrowser
import os
import sys
from pathlib import Path

# 颜色输出
class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def print_header(text):
    print(f"\n{Colors.HEADER}{Colors.BOLD}{'='*60}{Colors.ENDC}")
    print(f"{Colors.HEADER}{Colors.BOLD}{text:^60}{Colors.ENDC}")
    print(f"{Colors.HEADER}{Colors.BOLD}{'='*60}{Colors.ENDC}\n")

def print_success(text):
    print(f"{Colors.OKGREEN}✓ {text}{Colors.ENDC}")

def print_info(text):
    print(f"{Colors.OKCYAN}ℹ {text}{Colors.ENDC}")

def print_warning(text):
    print(f"{Colors.WARNING}⚠ {text}{Colors.ENDC}")

def print_error(text):
    print(f"{Colors.FAIL}✗ {text}{Colors.ENDC}")

# 获取项目根目录
PROJECT_ROOT = Path(__file__).parent.absolute()
BACKEND_DIR = PROJECT_ROOT / "backend"
FOGSIGHT_DIR = PROJECT_ROOT / "fogsight-service"

# 服务进程列表
processes = []

def start_backend():
    """启动星想后端 (FastAPI)"""
    print_info("正在启动星想后端 (端口 8000)...")
    
    try:
        proc = subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "main:app", "--reload", "--host=0.0.0.0", "--port=8000"],
            cwd=BACKEND_DIR,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        processes.append(("星想后端", proc))
        time.sleep(2)
        print_success("星想后端已启动 → http://localhost:8000")
        return True
    except Exception as e:
        print_error(f"启动星想后端失败: {e}")
        return False

def start_fogsight():
    """启动 Fogsight 服务"""
    print_info("正在启动 Fogsight 动画生成服务 (端口 5001)...")
    
    if not FOGSIGHT_DIR.exists():
        print_warning("Fogsight 服务未找到，跳过启动")
        print_info("如需使用视频生成功能，请先运行: git clone https://github.com/fogsightai/fogsight.git fogsight-service")
        return False
    
    try:
        proc = subprocess.Popen(
            [sys.executable, "start_fogsight.py"],
            cwd=FOGSIGHT_DIR,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        processes.append(("Fogsight 服务", proc))
        time.sleep(3)
        print_success("Fogsight 服务已启动 → http://localhost:5001")
        return True
    except Exception as e:
        print_warning(f"启动 Fogsight 服务失败: {e}")
        print_info("将继续启动其他服务，但视频生成功能将不可用")
        return False

def start_frontend():
    """启动前端 (Vite)"""
    print_info("正在启动前端 (端口 3000)...")
    
    try:
        proc = subprocess.Popen(
            ["npm", "run", "dev"],
            cwd=PROJECT_ROOT,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )
        processes.append(("前端服务", proc))
        time.sleep(3)
        print_success("前端已启动 → http://localhost:3000")
        return True
    except Exception as e:
        print_error(f"启动前端失败: {e}")
        return False

def open_browser():
    """打开浏览器"""
    time.sleep(2)
    url = "http://localhost:3000"
    print_info(f"正在打开浏览器: {url}")
    webbrowser.open(url)

def main():
    print_header("🌟 星想 StellarMind 启动器 🌟")
    
    print(f"{Colors.OKBLUE}项目根目录: {PROJECT_ROOT}{Colors.ENDC}\n")
    
    # 依次启动服务
    services_started = []
    
    # 1. 启动后端
    if start_backend():
        services_started.append("后端")
    else:
        print_error("后端启动失败，退出")
        return
    
    # 2. 启动 Fogsight（可选）
    if start_fogsight():
        services_started.append("Fogsight")
    
    # 3. 启动前端
    if start_frontend():
        services_started.append("前端")
    else:
        print_error("前端启动失败，退出")
        cleanup()
        return
    
    # 显示服务状态
    print_header("服务状态")
    print_success(f"已启动 {len(services_started)} 个服务:")
    for service in services_started:
        print(f"  • {service}")
    
    print("\n" + "="*60)
    print(f"{Colors.OKGREEN}{Colors.BOLD}✨ 星想 StellarMind 已准备就绪！{Colors.ENDC}")
    print("="*60)
    print(f"\n{Colors.OKCYAN}访问地址: http://localhost:3000{Colors.ENDC}")
    print(f"{Colors.WARNING}按 Ctrl+C 停止所有服务{Colors.ENDC}\n")
    
    # 打开浏览器
    open_browser()
    
    # 等待用户中断
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        print(f"\n{Colors.WARNING}正在关闭服务...{Colors.ENDC}")
        cleanup()

def cleanup():
    """清理所有进程"""
    for name, proc in processes:
        try:
            proc.terminate()
            proc.wait(timeout=5)
            print_info(f"已停止 {name}")
        except:
            proc.kill()
    print_success("所有服务已停止")
    sys.exit(0)

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print_error(f"发生错误: {e}")
        cleanup()


