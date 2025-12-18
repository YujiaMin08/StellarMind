"""
场景学习 Demo 数据
预置的常见场景，避免 API 调用
"""

DEMO_SCENARIOS = {
    "ordering coffee at a cafe": {
        "scenario_title_en": "Ordering Coffee at a Cafe",
        "scenario_title_zh": "在咖啡店点咖啡",
        "scenario_description_en": "Learn essential vocabulary and phrases for ordering coffee in English-speaking cafes",
        "scenario_description_zh": "学习在英语咖啡店点咖啡的必备词汇和表达",
        "core_vocabulary": [
            {
                "word": "latte",
                "translation": "拿铁",
                "phonetic": "/ˈlɑːteɪ/",
                "category": "drink",
                "definition_en": "A coffee drink made with espresso and steamed milk",
                "definition_zh": "一种由浓缩咖啡和蒸奶制成的咖啡饮品",
                "example_en": "I'd like a latte, please.",
                "example_zh": "我想要一杯拿铁。",
                "importance": 5
            },
            {
                "word": "regular",
                "translation": "普通的；常规的",
                "phonetic": "/ˈreɡ.jə.lər/",
                "category": "size/type",
                "definition_en": "Of a normal or average size",
                "definition_zh": "普通或平均大小的",
                "example_en": "I'll have a regular coffee.",
                "example_zh": "我要一杯普通咖啡。",
                "importance": 4
            },
            {
                "word": "to go",
                "translation": "打包",
                "phonetic": "/tuː ɡoʊ/",
                "category": "phrase",
                "definition_en": "For takeaway (food or drink)",
                "definition_zh": "外带（食物或饮料）",
                "example_en": "Can I get this to go?",
                "example_zh": "可以帮我打包吗？",
                "importance": 5
            },
            {
                "word": "barista",
                "translation": "咖啡师",
                "phonetic": "/bəˈriː.stə/",
                "category": "occupation",
                "definition_en": "A person who prepares and serves coffee drinks",
                "definition_zh": "准备和提供咖啡饮品的人",
                "example_en": "The barista made a beautiful latte art.",
                "example_zh": "咖啡师做了漂亮的拉花。",
                "importance": 3
            },
            {
                "word": "cappuccino",
                "translation": "卡布奇诺",
                "phonetic": "/ˌkæp.əˈtʃiː.noʊ/",
                "category": "drink",
                "definition_en": "An espresso-based coffee drink with steamed milk and foam",
                "definition_zh": "一种以浓缩咖啡为基础，加蒸奶和奶泡的饮品",
                "example_en": "Do you prefer cappuccino or latte?",
                "example_zh": "你更喜欢卡布奇诺还是拿铁？",
                "importance": 4
            }
        ],
        "dialogue": [
            {
                "speaker": "ANNA",
                "en": "Hi!",
                "zh": "嗨！"
            },
            {
                "speaker": "TOM",
                "en": "Hi! What can I get for you today?",
                "zh": "嗨！今天想喝点什么？"
            },
            {
                "speaker": "ANNA",
                "en": "Hi Tom! I'd love a latte, please.",
                "zh": "嗨，Tom！我想要一杯拿铁。"
            },
            {
                "speaker": "TOM",
                "en": "Sure, what size would you like? We have small, regular, or large.",
                "zh": "好的，您想要什么尺寸？我们有小杯、中杯、大杯。"
            },
            {
                "speaker": "ANNA",
                "en": "Regular, please. And could I get it to go?",
                "zh": "中杯，谢谢。可以打包吗？"
            },
            {
                "speaker": "TOM",
                "en": "Of course. Anything else for you?",
                "zh": "当然。还需要其他东西吗？"
            }
        ],
        "useful_phrases": [
            {
                "en": "I'd like a..., please",
                "zh": "我想要一杯...，谢谢"
            },
            {
                "en": "What size would you like?",
                "zh": "您想要什么尺寸？"
            },
            {
                "en": "Can I get this to go?",
                "zh": "可以打包吗？"
            },
            {
                "en": "Anything else for you?",
                "zh": "还需要其他的吗？"
            }
        ]
    }
}

async def get_demo_scenario_data(scenario: str) -> dict:
    """获取 Demo 场景数据"""
    scenario_lower = scenario.lower().strip()
    
    # 映射表：将不同的输入映射到同一个 Demo 数据 key
    mappings = {
        "ordering coffee and introducing yourself": "ordering coffee at a cafe",
        "ordering coffee": "ordering coffee at a cafe",
        "coffee": "ordering coffee at a cafe",
        "点哪咖啡并自我介绍": "ordering coffee at a cafe"
    }
    
    # 检查是否在映射表中
    if scenario_lower in mappings:
        scenario_lower = mappings[scenario_lower]
    
    if scenario_lower in DEMO_SCENARIOS:
        data = DEMO_SCENARIOS[scenario_lower]
        return {
            "scenario_data": data,
            "status": "ready"
        }
    
    # 返回 None 表示没有 Demo 数据，需要生成
    return None

