"""
纯 Demo 模式服务
完全不调用 Gemini API，使用预设数据
用于展示和测试
"""

DEMO_WORDS = {
    "apple": {
        "word": "apple",
        "phonetic_uk": "/ˈæp.əl/",
        "phonetic_us": "/ˈæp.əl/",
        "translations": ["苹果", "果实"],
        "definitions": [
            {
                "en": "The round fruit of a tree of the rose family",
                "zh": "蔷薇科树木的圆形果实，通常为红色或绿色",
                "part_of_speech": "noun"
            }
        ],
        "examples": [
            {
                "en": "I eat an apple every day.",
                "zh": "我每天吃一个苹果。"
            },
            {
                "en": "She picked a red apple from the tree.",
                "zh": "她从树上摘了一个红苹果。"
            }
        ],
        "etymology": {
            "root": "Old English æppel",
            "explanation": "来自古英语，是最古老的水果名称之一"
        },
        "usage_tips": "常见搭配：apple pie（苹果派），apple juice（苹果汁），the apple of one's eye（掌上明珠）",
        "related_words": [
            {"word": "fruit", "relation": "category", "translation": "水果"},
            {"word": "tree", "relation": "source", "translation": "树"},
            {"word": "red", "relation": "color", "translation": "红色"},
            {"word": "sweet", "relation": "taste", "translation": "甜的"},
            {"word": "healthy", "relation": "property", "translation": "健康的"}
        ],
        "story_data": {
            "title": "The Mystery of the Missing Apple",
            "title_translation": "苹果失踪之谜",
            "content_en": "Little Leo loved apples. Every day, his mom packed him a shiny red apple for lunch. One day, Leo opened his lunchbox and gasped! The apple was gone! He searched everywhere - under his desk, in his backpack, even inside his pencil case. Where could it be? Suddenly, he saw a tiny trail of crumbs leading towards... Mia's desk! Mia looked guilty. \"Did you... eat my apple?\" Leo asked. Mia nodded sheepishly. \"I was so hungry,\" she whispered. Leo smiled. \"It's okay, Mia. We can share my sandwich instead!\" From then on, they always shared their lunches.",
            "content_translation": "小宇奥喜欢苹果。每天，他的妈妈都会为他准备一个闪亮的红苹果作为午餐。有一天，宇奥打开他的午餐盒，惊呼一声！苹果不见了！他到处寻找——在他的桌子下，在他的背包里，甚至在他的铅笔盒里。它会在哪里呢？突然，他看到一条小小的面包屑小径通向……米娅的桌子！米娅看起来很内疚。“你……吃了我的苹果吗？”宇奥问道。米娅羞涩地点点头。“我太饿了，”她小声说。宇奥笑了。“没关系，米娅。我们可以分享我的三明治！”从那以后，他们总是分享他们的午餐。",
            "highlight_sentence": "Every day, his mom packed him a shiny red apple for lunch.",
            "highlight_translation": "每天，他的妈妈都会为他准备一个闪亮的红苹果作为午餐。",
            "quiz": [
                {
                    "id": 1,
                    "question": "What did Leo's mom pack for him every day?",
                    "options": ["A sandwich", "An apple", "A banana", "Cookies"],
                    "correct_index": 1,
                    "explanation": "The story states that his mom packed him a shiny red apple for lunch every day."
                },
                {
                    "id": 2,
                    "question": "Who ate Leo's apple?",
                    "options": ["Leo", "The teacher", "Mia", "A squirrel"],
                    "correct_index": 2,
                    "explanation": "Leo found crumbs leading to Mia's desk, and she admitted to eating it."
                },
                {
                    "id": 3,
                    "question": "What did Leo do after finding out?",
                    "options": ["He cried", "He told the teacher", "He shared his sandwich", "He got angry"],
                    "correct_index": 2,
                    "explanation": "Leo smiled and offered to share his sandwich with Mia instead."
                }
            ]
        }
    },
    "fruit": {
        "word": "fruit",
        "phonetic_uk": "/fruːt/",
        "phonetic_us": "/fruːt/",
        "translations": ["水果", "果实"],
        "definitions": [
            {
                "en": "The sweet and fleshy product of a tree or other plant that contains seed and can be eaten as food",
                "zh": "植物的可食用果实，通常多汁且含种子",
                "part_of_speech": "noun"
            }
        ],
        "examples": [
            {
                "en": "Fresh fruit is full of vitamins.",
                "zh": "新鲜水果富含维生素。"
            },
            {
                "en": "Tropical fruit like mangoes are delicious.",
                "zh": "像芒果这样的热带水果很美味。"
            }
        ],
        "etymology": {
            "root": "Latin fructus",
            "explanation": "源自拉丁语，意为享受、收益或收成"
        },
        "usage_tips": "Fruit 通常用作不可数名词，但在指代不同种类时可用 fruits",
        "related_words": [
            {"word": "apple", "relation": "example", "translation": "苹果"},
            {"word": "banana", "relation": "example", "translation": "香蕉"},
            {"word": "orange", "relation": "example", "translation": "橙子"},
            {"word": "sweet", "relation": "characteristic", "translation": "甜的"},
            {"word": "healthy", "relation": "property", "translation": "健康的"}
        ],
        "story_data": {
            "title": "The Fruit Salad Party",
            "title_translation": "水果沙拉派对",
            "content_en": "It was a hot summer day. 'I'm bored,' sighed Sally. 'Let's make a fruit salad!' suggested her brother, Sam. They went to the kitchen. Sally washed the grapes and strawberries. Sam chopped the bananas and melons. They added some orange juice for extra flavor. 'Look at all the colors!' Sally exclaimed. 'It's like a rainbow in a bowl.' They sat outside and enjoyed their refreshing creation. 'This is the best fruit salad ever,' Sam said with a smile. Making it together made it taste even better.",
            "content_translation": "这是一个炎热的夏日。“我很无聊，”萨利叹了口气。“我们来做水果沙拉吧！”她的哥哥萨姆建议道。他们去了厨房。萨利洗了葡萄和草莓。萨姆切了香蕉和甜瓜。他们加了一些橙汁来增加风味。“看这些颜色！”萨利惊呼道。“就像碗里的彩虹。”他们坐在外面享受他们清爽的作品。“这是有史以来最好的水果沙拉，”萨姆笑着说。一起制作让它尝起来更美味。",
            "highlight_sentence": "'This is the best fruit salad ever,' Sam said with a smile.",
            "highlight_translation": "“这是有史以来最好的水果沙拉，”萨姆笑着说。",
            "quiz": [
                {
                    "id": 1,
                    "question": "What did Sally and Sam decide to make?",
                    "options": ["A cake", "A fruit salad", "Lemonade", "Ice cream"],
                    "correct_index": 1,
                    "explanation": "Sam suggested making a fruit salad because they were bored on a hot day."
                },
                {
                    "id": 2,
                    "question": "Which fruit did Sally wash?",
                    "options": ["Bananas", "Melons", "Grapes and strawberries", "Apples"],
                    "correct_index": 2,
                    "explanation": "The story mentions Sally washed the grapes and strawberries."
                },
                {
                    "id": 3,
                    "question": "What did they add for extra flavor?",
                    "options": ["Sugar", "Orange juice", "Honey", "Milk"],
                    "correct_index": 1,
                    "explanation": "They added orange juice to the fruit salad for extra flavor."
                }
            ]
        }
    },
    "tree": {
        "word": "tree",
        "phonetic_uk": "/triː/",
        "phonetic_us": "/triː/",
        "translations": ["树", "乔木"],
        "definitions": [
            {
                "en": "A woody perennial plant, typically having a single stem or trunk growing to a considerable height",
                "zh": "一种木本多年生植物，通常有一个主干并长得很高",
                "part_of_speech": "noun"
            }
        ],
        "examples": [
            {
                "en": "They sat under the shade of a big oak tree.",
                "zh": "他们坐在大橡树的树荫下。"
            },
            {
                "en": "Birds build nests in the tree branches.",
                "zh": "鸟儿在树枝上筑巢。"
            }
        ],
        "etymology": {
            "root": "Old English treow",
            "explanation": "源自古英语，与真理(truth)同源，象征坚定"
        },
        "usage_tips": "常用语：family tree (家谱), bark up the wrong tree (找错对象)",
        "related_words": [
            {"word": "leaf", "relation": "part", "translation": "叶子"},
            {"word": "branch", "relation": "part", "translation": "树枝"},
            {"word": "root", "relation": "part", "translation": "根"},
            {"word": "forest", "relation": "collection", "translation": "森林"},
            {"word": "wood", "relation": "material", "translation": "木头"}
        ],
        "story_data": {
            "title": "The Old Oak Tree",
            "title_translation": "老橡树",
            "content_en": "In the middle of the meadow stood an old oak tree. It had been there for hundreds of years. Squirrels played chase on its branches, and birds sang songs from its leaves. One day, a little boy named Timmy came to the tree. He looked sad. 'Why are you sad?' the tree seemed to whisper in the wind. Timmy sat against the trunk. 'I lost my kite,' he sniffled. He looked up and gasped. There, caught high in the branches of the tree, was his kite! The tree had caught it for him. Timmy smiled, climbed up, and retrieved his treasure.",
            "content_translation": "草地中央矗立着一棵老橡树。它已经在那里几百年了。松鼠在树枝上追逐，鸟儿在叶间歌唱。有一天，一个叫蒂米的小男孩来到树下。他看起来很伤心。“你为什么伤心？”树似乎在风中低语。蒂米靠在树干上。“我的风筝丢了，”他抽泣着。他抬头一看，倒吸一口气。在那儿，高高挂在树枝上的，正是他的风筝！树为他抓住了它。蒂米笑了，爬上去，取回了他的宝物。",
            "highlight_sentence": "In the middle of the meadow stood an old oak tree.",
            "highlight_translation": "草地中央矗立着一棵老橡树。",
            "quiz": [
                {
                    "id": 1,
                    "question": "What kind of tree was in the meadow?",
                    "options": ["A pine tree", "An oak tree", "A maple tree", "A birch tree"],
                    "correct_index": 1,
                    "explanation": "The story describes an old oak tree in the middle of the meadow."
                },
                {
                    "id": 2,
                    "question": "Who played on the branches?",
                    "options": ["Cats", "Monkeys", "Squirrels", "Dogs"],
                    "correct_index": 2,
                    "explanation": "Squirrels played chase on its branches."
                },
                {
                    "id": 3,
                    "question": "What did Timmy find in the tree?",
                    "options": ["A ball", "A nest", "His kite", "A cat"],
                    "correct_index": 2,
                    "explanation": "Timmy found his lost kite caught high in the branches."
                }
            ]
        }
    },
    "red": {
        "word": "red",
        "phonetic_uk": "/red/",
        "phonetic_us": "/red/",
        "translations": ["红色", "红色的"],
        "definitions": [
            {
                "en": "The color at the end of the spectrum next to orange and opposite violet",
                "zh": "光谱末端的颜色，介于橙色和紫色相对位置",
                "part_of_speech": "noun/adj"
            }
        ],
        "examples": [
            {
                "en": "She wore a beautiful red dress.",
                "zh": "她穿了一件漂亮的红裙子。"
            },
            {
                "en": "Stop when the traffic light is red.",
                "zh": "红灯时请停车。"
            }
        ],
        "etymology": {
            "root": "Old English rēad",
            "explanation": "源自原始印欧语 reudh-，意为红色"
        },
        "usage_tips": "象征：爱、危险、热情。常用：red tape (官僚主义), catch red-handed (当场抓获)",
        "related_words": [
            {"word": "color", "relation": "category", "translation": "颜色"},
            {"word": "apple", "relation": "example", "translation": "苹果"},
            {"word": "blood", "relation": "association", "translation": "血液"},
            {"word": "rose", "relation": "example", "translation": "玫瑰"},
            {"word": "fire", "relation": "association", "translation": "火"}
        ],
        "story_data": {
            "title": "The Red Balloon",
            "title_translation": "红气球",
            "content_en": "Jenny had a bright red balloon. It was her favorite color. 'Hold it tight,' her mom said. But Jenny was distracted by a butterfly. She opened her hand, and the red balloon floated away! Up, up it went, over the trees and houses. Jenny chased it. 'Come back!' she yelled. The balloon didn't listen. It landed gently in a park, right next to a little boy on a bench. The boy looked surprised. He picked up the red string and handed it back to Jenny. 'Red is my favorite color too,' he said.",
            "content_translation": "珍妮有一个鲜红色的气球。这是她最喜欢的颜色。“抓紧了，”妈妈说。但珍妮被一只蝴蝶分心了。她松开了手，红气球飘走了！它越飞越高，越过树木和房子。珍妮追着它。“回来！”她大喊。气球没听。它轻轻地落在公园里，就在长椅上的一个小男孩旁边。男孩看起来很惊讶。他捡起红绳子还给了珍妮。“红色也是我最喜欢的颜色，”他说。",
            "highlight_sentence": "Jenny had a bright red balloon.",
            "highlight_translation": "珍妮有一个鲜红色的气球。",
            "quiz": [
                {
                    "id": 1,
                    "question": "What object was red in the story?",
                    "options": ["A car", "A balloon", "A dress", "A flower"],
                    "correct_index": 1,
                    "explanation": "The story is about Jenny and her bright red balloon."
                },
                {
                    "id": 2,
                    "question": "Why did the balloon float away?",
                    "options": ["The string broke", "The wind blew it", "Jenny opened her hand", "The boy took it"],
                    "correct_index": 2,
                    "explanation": "Jenny was distracted by a butterfly and opened her hand."
                },
                {
                    "id": 3,
                    "question": "Where did the balloon land?",
                    "options": ["In a tree", "On a roof", "In a lake", "In a park"],
                    "correct_index": 3,
                    "explanation": "The balloon landed gently in a park next to a boy."
                }
            ]
        }
    },
    "sweet": {
        "word": "sweet",
        "phonetic_uk": "/swiːt/",
        "phonetic_us": "/swiːt/",
        "translations": ["甜的", "悦耳的"],
        "definitions": [
            {
                "en": "Having the pleasant taste characteristic of sugar or honey",
                "zh": "具有糖或蜂蜜的令人愉悦的味道",
                "part_of_speech": "adjective"
            }
        ],
        "examples": [
            {
                "en": "This chocolate cake is very sweet.",
                "zh": "这块巧克力蛋糕很甜。"
            },
            {
                "en": "She has a sweet singing voice.",
                "zh": "她的歌声很甜美。"
            }
        ],
        "etymology": {
            "root": "Old English swēte",
            "explanation": "源自原始日耳曼语，意为令人愉悦的"
        },
        "usage_tips": "除了味觉，也常用来形容人性格好（She is so sweet）或声音好听",
        "related_words": [
            {"word": "sugar", "relation": "source", "translation": "糖"},
            {"word": "honey", "relation": "source", "translation": "蜂蜜"},
            {"word": "candy", "relation": "example", "translation": "糖果"},
            {"word": "sour", "relation": "antonym", "translation": "酸的"},
            {"word": "bitter", "relation": "antonym", "translation": "苦的"}
        ],
        "story_data": {
            "title": "A Sweet Surprise",
            "title_translation": "甜蜜的惊喜",
            "content_en": "Grandma was baking in the kitchen. The air smelled sweet like vanilla and sugar. 'What are you making?' asked Billy. 'A sweet surprise,' Grandma winked. Billy waited patiently. Finally, the timer dinged. Grandma pulled out a tray of cookies. They were warm and gooey. Billy took a bite. 'Mmm, it's so sweet!' he cheered. The chocolate chips melted in his mouth. 'Life is sweet when you have cookies,' Grandma laughed. They sat together, enjoying the treat.",
            "content_translation": "奶奶正在厨房烘焙。空气中弥漫着香草和糖的甜味。“你在做什么？”比利问。“一个甜蜜的惊喜，”奶奶眨了眨眼。比利耐心地等待着。终于，计时器响了。奶奶拿出一盘曲奇饼。它们温暖而软糯。比利咬了一口。“嗯，真甜！”他欢呼道。巧克力屑在他嘴里融化。“有曲奇饼的生活是甜蜜的，”奶奶笑着说。他们坐在一起，享受着美食。",
            "highlight_sentence": "The air smelled sweet like vanilla and sugar.",
            "highlight_translation": "空气中弥漫着香草和糖的甜味。",
            "quiz": [
                {
                    "id": 1,
                    "question": "What did the air smell like?",
                    "options": ["Spicy", "Sour", "Sweet", "Salty"],
                    "correct_index": 2,
                    "explanation": "The story says the air smelled sweet like vanilla and sugar."
                },
                {
                    "id": 2,
                    "question": "What was the 'sweet surprise'?",
                    "options": ["A cake", "Cookies", "Ice cream", "Candy"],
                    "correct_index": 1,
                    "explanation": "Grandma baked a tray of warm and gooey cookies."
                },
                {
                    "id": 3,
                    "question": "What ingredient melted in Billy's mouth?",
                    "options": ["Strawberries", "Nuts", "Chocolate chips", "Marshmallows"],
                    "correct_index": 2,
                    "explanation": "The chocolate chips in the cookies melted in his mouth."
                }
            ]
        }
    },
    "healthy": {
        "word": "healthy",
        "phonetic_uk": "/ˈhel.θi/",
        "phonetic_us": "/ˈhel.θi/",
        "translations": ["健康的", "有益健康的"],
        "definitions": [
            {
                "en": "In good health; possessing or enjoying good health or a sound constitution",
                "zh": "身体健康的；拥有良好的健康状况或体质",
                "part_of_speech": "adjective"
            }
        ],
        "examples": [
            {
                "en": "Eating vegetables keeps you healthy.",
                "zh": "吃蔬菜让你保持健康。"
            },
            {
                "en": "Regular exercise is a healthy habit.",
                "zh": "经常运动是一个健康的习惯。"
            }
        ],
        "etymology": {
            "root": "health + -y",
            "explanation": "源自 health（健康）加上形容词后缀 -y"
        },
        "usage_tips": "可以形容人（strong and well），也可以形容食物或生活方式（good for you）",
        "related_words": [
            {"word": "exercise", "relation": "activity", "translation": "运动"},
            {"word": "diet", "relation": "factor", "translation": "饮食"},
            {"word": "strong", "relation": "synonym", "translation": "强壮的"},
            {"word": "sick", "relation": "antonym", "translation": "生病的"},
            {"word": "body", "relation": "subject", "translation": "身体"}
        ],
        "story_data": {
            "title": "The Healthy Habit",
            "title_translation": "健康的习惯",
            "content_en": "Max wanted to be strong and healthy. 'I will start running,' he decided. The first day was hard. His legs hurt, and he was out of breath. But he ate a healthy breakfast of oatmeal and fruit. The next day, he ran again. It got a little easier. He drank lots of water to stay healthy. Weeks passed. Max felt different. He had more energy. 'Being healthy feels great!' he told his friends. Now, running is his favorite part of the day.",
            "content_translation": "麦克斯想要强壮和健康。“我要开始跑步，”他决定。第一天很难。他的腿很疼，上气不接下气。但他吃了一顿包含燕麦和水果的健康早餐。第二天，他又去跑步了。变得稍微容易了一点。他喝了很多水来保持健康。几周过去了。麦克斯感觉不同了。他有了更多精力。“保持健康的感觉真好！”他告诉朋友们。现在，跑步是他一天中最喜欢的部分。",
            "highlight_sentence": "Max wanted to be strong and healthy.",
            "highlight_translation": "麦克斯想要强壮和健康。",
            "quiz": [
                {
                    "id": 1,
                    "question": "What did Max decide to do to be healthy?",
                    "options": ["Sleep more", "Start running", "Play video games", "Read books"],
                    "correct_index": 1,
                    "explanation": "Max decided to start running to become strong and healthy."
                },
                {
                    "id": 2,
                    "question": "What did Max eat for breakfast?",
                    "options": ["Pizza", "Oatmeal and fruit", "Bacon and eggs", "Pancakes"],
                    "correct_index": 1,
                    "explanation": "He ate a healthy breakfast of oatmeal and fruit."
                },
                {
                    "id": 3,
                    "question": "How did Max feel after a few weeks?",
                    "options": ["Tired", "Sick", "He had more energy", "Sad"],
                    "correct_index": 2,
                    "explanation": "After weeks of running and eating well, Max felt different and had more energy."
                }
            ]
        }
    },
    "sweet": {
        "word": "sweet",
        "phonetic_uk": "/swiːt/",
        "phonetic_us": "/swiːt/",
        "translations": ["甜的", "悦耳的"],
        "definitions": [
            {
                "en": "Having the pleasant taste characteristic of sugar or honey",
                "zh": "具有糖或蜂蜜的令人愉悦的味道",
                "part_of_speech": "adjective"
            }
        ],
        "examples": [
            {
                "en": "This chocolate cake is very sweet.",
                "zh": "这块巧克力蛋糕很甜。"
            },
            {
                "en": "She has a sweet singing voice.",
                "zh": "她的歌声很甜美。"
            }
        ],
        "etymology": {
            "root": "Old English swēte",
            "explanation": "源自原始日耳曼语，意为令人愉悦的"
        },
        "usage_tips": "除了味觉，也常用来形容人性格好（She is so sweet）或声音好听",
        "related_words": [
            {"word": "sugar", "relation": "source", "translation": "糖"},
            {"word": "honey", "relation": "source", "translation": "蜂蜜"},
            {"word": "candy", "relation": "example", "translation": "糖果"},
            {"word": "sour", "relation": "antonym", "translation": "酸的"},
            {"word": "bitter", "relation": "antonym", "translation": "苦的"}
        ],
        "story_data": {
            "title": "A Sweet Surprise",
            "title_translation": "甜蜜的惊喜",
            "content_en": "Grandma was baking in the kitchen. The air smelled sweet like vanilla and sugar. 'What are you making?' asked Billy. 'A sweet surprise,' Grandma winked. Billy waited patiently. Finally, the timer dinged. Grandma pulled out a tray of cookies. They were warm and gooey. Billy took a bite. 'Mmm, it's so sweet!' he cheered. The chocolate chips melted in his mouth. 'Life is sweet when you have cookies,' Grandma laughed. They sat together, enjoying the treat.",
            "content_translation": "奶奶正在厨房烘焙。空气中弥漫着香草和糖的甜味。“你在做什么？”比利问。“一个甜蜜的惊喜，”奶奶眨了眨眼。比利耐心地等待着。终于，计时器响了。奶奶拿出一盘曲奇饼。它们温暖而软糯。比利咬了一口。“嗯，真甜！”他欢呼道。巧克力屑在他嘴里融化。“有曲奇饼的生活是甜蜜的，”奶奶笑着说。他们坐在一起，享受着美食。",
            "highlight_sentence": "The air smelled sweet like vanilla and sugar.",
            "highlight_translation": "空气中弥漫着香草和糖的甜味。",
            "quiz": [
                {
                    "id": 1,
                    "question": "What did the air smell like?",
                    "options": ["Spicy", "Sour", "Sweet", "Salty"],
                    "correct_index": 2,
                    "explanation": "The story says the air smelled sweet like vanilla and sugar."
                },
                {
                    "id": 2,
                    "question": "What was the 'sweet surprise'?",
                    "options": ["A cake", "Cookies", "Ice cream", "Candy"],
                    "correct_index": 1,
                    "explanation": "Grandma baked a tray of warm and gooey cookies."
                },
                {
                    "id": 3,
                    "question": "What ingredient melted in Billy's mouth?",
                    "options": ["Strawberries", "Nuts", "Chocolate chips", "Marshmallows"],
                    "correct_index": 2,
                    "explanation": "The chocolate chips in the cookies melted in his mouth."
                }
            ]
        }
    },
    "healthy": {
        "word": "healthy",
        "phonetic_uk": "/ˈhel.θi/",
        "phonetic_us": "/ˈhel.θi/",
        "translations": ["健康的", "有益健康的"],
        "definitions": [
            {
                "en": "In good health; possessing or enjoying good health or a sound constitution",
                "zh": "身体健康的；拥有良好的健康状况或体质",
                "part_of_speech": "adjective"
            }
        ],
        "examples": [
            {
                "en": "Eating vegetables keeps you healthy.",
                "zh": "吃蔬菜让你保持健康。"
            },
            {
                "en": "Regular exercise is a healthy habit.",
                "zh": "经常运动是一个健康的习惯。"
            }
        ],
        "etymology": {
            "root": "health + -y",
            "explanation": "源自 health（健康）加上形容词后缀 -y"
        },
        "usage_tips": "可以形容人（strong and well），也可以形容食物或生活方式（good for you）",
        "related_words": [
            {"word": "exercise", "relation": "activity", "translation": "运动"},
            {"word": "diet", "relation": "factor", "translation": "饮食"},
            {"word": "strong", "relation": "synonym", "translation": "强壮的"},
            {"word": "sick", "relation": "antonym", "translation": "生病的"},
            {"word": "body", "relation": "subject", "translation": "身体"}
        ],
        "story_data": {
            "title": "The Healthy Habit",
            "title_translation": "健康的习惯",
            "content_en": "Max wanted to be strong and healthy. 'I will start running,' he decided. The first day was hard. His legs hurt, and he was out of breath. But he ate a healthy breakfast of oatmeal and fruit. The next day, he ran again. It got a little easier. He drank lots of water to stay healthy. Weeks passed. Max felt different. He had more energy. 'Being healthy feels great!' he told his friends. Now, running is his favorite part of the day.",
            "content_translation": "麦克斯想要强壮和健康。“我要开始跑步，”他决定。第一天很难。他的腿很疼，上气不接下气。但他吃了一顿包含燕麦和水果的健康早餐。第二天，他又去跑步了。变得稍微容易了一点。他喝了很多水来保持健康。几周过去了。麦克斯感觉不同了。他有了更多精力。“保持健康的感觉真好！”他告诉朋友们。现在，跑步是他一天中最喜欢的部分。",
            "highlight_sentence": "Max wanted to be strong and healthy.",
            "highlight_translation": "麦克斯想要强壮和健康。",
            "quiz": [
                {
                    "id": 1,
                    "question": "What did Max decide to do to be healthy?",
                    "options": ["Sleep more", "Start running", "Play video games", "Read books"],
                    "correct_index": 1,
                    "explanation": "Max decided to start running to become strong and healthy."
                },
                {
                    "id": 2,
                    "question": "What did Max eat for breakfast?",
                    "options": ["Pizza", "Oatmeal and fruit", "Bacon and eggs", "Pancakes"],
                    "correct_index": 1,
                    "explanation": "He ate a healthy breakfast of oatmeal and fruit."
                },
                {
                    "id": 3,
                    "question": "How did Max feel after a few weeks?",
                    "options": ["Tired", "Sick", "He had more energy", "Sad"],
                    "correct_index": 2,
                    "explanation": "After weeks of running and eating well, Max felt different and had more energy."
                }
            ]
        }
    },
    "勾股定理": {
        "word": "勾股定理",
        "phonetic_uk": "",
        "phonetic_us": "",
        "translations": ["Pythagorean Theorem"],
        "definitions": [
            {
                "en": "Mathematical theorem about right triangles",
                "zh": "勾股定理描述的是在一个直角三角形中，两条直角边长之间存在的特殊关系",
                "part_of_speech": "noun"
            }
        ],
        "examples": [
            {
                "en": "The Pythagorean theorem states that a² + b² = c²",
                "zh": "勾股定理表明：直角三角形两直角边的平方和等于斜边的平方"
            }
        ],
        "usage_tips": "用于计算直角三角形的边长，广泛应用于建筑、导航等领域"
    }
}

async def get_demo_word_data(word: str) -> dict:
    """获取 Demo 单词数据"""
    word_lower = word.lower()
    
    if word_lower in DEMO_WORDS or word in DEMO_WORDS:
        data = DEMO_WORDS.get(word_lower) or DEMO_WORDS.get(word)
        return {
            "word_data": data,
            "status": "ready"
        }
    
    # 默认响应
    return {
        "word_data": {
            "word": word,
            "phonetic_uk": "/word/",
            "phonetic_us": "/word/",
            "translations": ["释义"],
            "definitions": [
                {
                    "en": f"Definition of {word}",
                    "zh": f"{word} 的定义",
                    "part_of_speech": "noun"
                }
            ],
            "examples": [
                {
                    "en": f"This is an example with {word}.",
                    "zh": f"这是一个包含 {word} 的例句。"
                }
            ],
            "related_words": []
        },
        "status": "ready"
    }

