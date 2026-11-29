"""Short starter speaking paths for the additional languages."""

STAGES = [
    ("First conversations", "Greetings and polite basics", [
        ("Say hello", [
            ("Greet someone.", "Hello."),
            ("Greet someone in the morning.", "Good morning."),
            ("Say goodbye.", "Goodbye."),
        ]),
        ("Be polite", [
            ("Thank someone warmly.", "Thank you very much."),
            ("Get someone's attention politely.", "Excuse me."),
            ("Apologize.", "I'm sorry."),
        ]),
    ]),
    ("Keep talking", "Meet people and ask for help understanding", [
        ("When you need help", [
            ("Say you didn't understand.", "I don't understand."),
            ("Ask someone to repeat.", "Please repeat."),
            ("Ask someone to speak slowly.", "Please speak slowly."),
        ]),
        ("Meet someone", [
            ("Start a first meeting.", "Nice to meet you."),
            ("Ask how someone is.", "How are you?"),
            ("Say you're well.", "I'm well, thank you."),
        ]),
    ]),
    ("Out and about", "Practice useful phrases for everyday situations", [
        ("At a cafe", [
            ("Ask for water.", "Water, please."),
            ("Order a coffee.", "A coffee, please."),
            ("Ask for the bill.", "The bill, please."),
        ]),
        ("Find your way", [
            ("Ask where the station is.", "Where is the station?"),
            ("Ask the price.", "How much is it?"),
            ("Ask for help.", "Help, please."),
        ]),
    ]),
]

# Each entry is (spoken text, learner-facing spelling).
LANGUAGES = {
    "es": ("Spanish", "🇪🇸", "es-ES", [
        ("Hola.", "Hola."), ("Buenos días.", "Buenos días."), ("Adiós.", "Adiós."),
        ("Muchas gracias.", "Muchas gracias."), ("Disculpe.", "Disculpe."), ("Lo siento.", "Lo siento."),
        ("No entiendo.", "No entiendo."), ("Repita, por favor.", "Repita, por favor."), ("Hable más despacio, por favor.", "Hable más despacio, por favor."),
        ("Mucho gusto.", "Mucho gusto."), ("¿Cómo está?", "¿Cómo está?"), ("Estoy bien, gracias.", "Estoy bien, gracias."),
        ("Agua, por favor.", "Agua, por favor."), ("Un café, por favor.", "Un café, por favor."), ("La cuenta, por favor.", "La cuenta, por favor."),
        ("¿Dónde está la estación?", "¿Dónde está la estación?"), ("¿Cuánto cuesta?", "¿Cuánto cuesta?"), ("Ayuda, por favor.", "Ayuda, por favor."),
    ]),
    "fr": ("French", "🇫🇷", "fr-FR", [
        ("Bonjour.", "Bonjour."), ("Bonjour.", "Bonjour."), ("Au revoir.", "Au revoir."),
        ("Merci beaucoup.", "Merci beaucoup."), ("Excusez-moi.", "Excusez-moi."), ("Je suis désolé.", "Je suis désolé."),
        ("Je ne comprends pas.", "Je ne comprends pas."), ("Répétez, s'il vous plaît.", "Répétez, s'il vous plaît."), ("Parlez lentement, s'il vous plaît.", "Parlez lentement, s'il vous plaît."),
        ("Enchanté.", "Enchanté."), ("Comment allez-vous ?", "Comment allez-vous ?"), ("Je vais bien, merci.", "Je vais bien, merci."),
        ("De l'eau, s'il vous plaît.", "De l'eau, s'il vous plaît."), ("Un café, s'il vous plaît.", "Un café, s'il vous plaît."), ("L'addition, s'il vous plaît.", "L'addition, s'il vous plaît."),
        ("Où est la gare ?", "Où est la gare ?"), ("Combien ça coûte ?", "Combien ça coûte ?"), ("Aidez-moi, s'il vous plaît.", "Aidez-moi, s'il vous plaît."),
    ]),
    "ko": ("Korean", "🇰🇷", "ko-KR", [
        ("안녕하세요.", "Annyeonghaseyo."), ("좋은 아침이에요.", "Joeun achimieyo."), ("안녕히 가세요.", "Annyeonghi gaseyo."),
        ("정말 감사합니다.", "Jeongmal gamsahamnida."), ("실례합니다.", "Sillyehamnida."), ("죄송합니다.", "Joesonghamnida."),
        ("이해하지 못했어요.", "Ihaehaji motaesseoyo."), ("다시 말씀해 주세요.", "Dasi malsseumhae juseyo."), ("천천히 말씀해 주세요.", "Cheoncheonhi malsseumhae juseyo."),
        ("만나서 반갑습니다.", "Mannaseo bangapseumnida."), ("잘 지내세요?", "Jal jinaeseyo?"), ("잘 지내요, 감사합니다.", "Jal jinaeyo, gamsahamnida."),
        ("물 주세요.", "Mul juseyo."), ("커피 한 잔 주세요.", "Keopi han jan juseyo."), ("계산해 주세요.", "Gyesanhae juseyo."),
        ("역이 어디에 있어요?", "Yeogi eodie isseoyo?"), ("얼마예요?", "Eolmayeyo?"), ("도와주세요.", "Dowajuseyo."),
    ]),
    "zh": ("Mandarin Chinese", "🇨🇳", "zh-CN", [
        ("你好。", "Nǐ hǎo."), ("早上好。", "Zǎoshang hǎo."), ("再见。", "Zàijiàn."),
        ("非常感谢。", "Fēicháng gǎnxiè."), ("打扰一下。", "Dǎrǎo yíxià."), ("对不起。", "Duìbuqǐ."),
        ("我不明白。", "Wǒ bù míngbai."), ("请再说一遍。", "Qǐng zài shuō yí biàn."), ("请说慢一点。", "Qǐng shuō màn yìdiǎn."),
        ("很高兴认识你。", "Hěn gāoxìng rènshi nǐ."), ("你好吗？", "Nǐ hǎo ma?"), ("我很好，谢谢。", "Wǒ hěn hǎo, xièxie."),
        ("请给我水。", "Qǐng gěi wǒ shuǐ."), ("请给我一杯咖啡。", "Qǐng gěi wǒ yì bēi kāfēi."), ("请结账。", "Qǐng jiézhàng."),
        ("车站在哪里？", "Chēzhàn zài nǎli?"), ("多少钱？", "Duōshao qián?"), ("请帮帮我。", "Qǐng bāngbang wǒ."),
    ]),
    "de": ("German", "🇩🇪", "de-DE", [
        ("Hallo.", "Hallo."), ("Guten Morgen.", "Guten Morgen."), ("Auf Wiedersehen.", "Auf Wiedersehen."),
        ("Vielen Dank.", "Vielen Dank."), ("Entschuldigung.", "Entschuldigung."), ("Es tut mir leid.", "Es tut mir leid."),
        ("Ich verstehe nicht.", "Ich verstehe nicht."), ("Bitte wiederholen Sie das.", "Bitte wiederholen Sie das."), ("Bitte sprechen Sie langsam.", "Bitte sprechen Sie langsam."),
        ("Freut mich, Sie kennenzulernen.", "Freut mich, Sie kennenzulernen."), ("Wie geht es Ihnen?", "Wie geht es Ihnen?"), ("Mir geht es gut, danke.", "Mir geht es gut, danke."),
        ("Wasser, bitte.", "Wasser, bitte."), ("Einen Kaffee, bitte.", "Einen Kaffee, bitte."), ("Die Rechnung, bitte.", "Die Rechnung, bitte."),
        ("Wo ist der Bahnhof?", "Wo ist der Bahnhof?"), ("Wie viel kostet das?", "Wie viel kostet das?"), ("Hilfe, bitte.", "Hilfe, bitte."),
    ]),
    "it": ("Italian", "🇮🇹", "it-IT", [
        ("Salve.", "Salve."), ("Buongiorno.", "Buongiorno."), ("Arrivederci.", "Arrivederci."),
        ("Grazie mille.", "Grazie mille."), ("Mi scusi.", "Mi scusi."), ("Mi dispiace.", "Mi dispiace."),
        ("Non capisco.", "Non capisco."), ("Ripeta, per favore.", "Ripeta, per favore."), ("Parli lentamente, per favore.", "Parli lentamente, per favore."),
        ("Piacere di conoscerla.", "Piacere di conoscerla."), ("Come sta?", "Come sta?"), ("Sto bene, grazie.", "Sto bene, grazie."),
        ("Acqua, per favore.", "Acqua, per favore."), ("Un caffè, per favore.", "Un caffè, per favore."), ("Il conto, per favore.", "Il conto, per favore."),
        ("Dov'è la stazione?", "Dov'è la stazione?"), ("Quanto costa?", "Quanto costa?"), ("Aiuto, per favore.", "Aiuto, per favore."),
    ]),
}


def build_additional_speaking_courses():
    courses = []
    for code, (name, flag, locale, phrases) in LANGUAGES.items():
        phrase_index = 0
        units = []
        for stage_index, (title, description, lessons) in enumerate(STAGES, start=1):
            lesson_rows = []
            for lesson_index, (lesson_title, prompts) in enumerate(lessons, start=1):
                lesson_id = f"{code}-speak-s{stage_index}-l{lesson_index}"
                tasks = []
                for task_index, (prompt, meaning) in enumerate(prompts, start=1):
                    if code == "ko" and stage_index == 1 and lesson_index == 1 and task_index == 3:
                        prompt = "Say goodbye to someone who is leaving."
                    audio, guide = phrases[phrase_index]
                    phrase_index += 1
                    task_id = f"{lesson_id}-p{task_index}"
                    tasks.append({
                        "id": task_id, "type": "speak", "prompt": prompt,
                        "meaning": meaning, "romaji": guide, "audio": audio, "answer": task_id,
                    })
                lesson_rows.append({
                    "id": lesson_id, "title": lesson_title, "language": code,
                    "voice_locale": locale, "language_name": name, "tasks": tasks,
                })
            units.append({
                "id": f"{code}-speak-s{stage_index}", "level": f"S{stage_index}",
                "level_name": title, "title": title, "description": description, "lessons": lesson_rows,
            })
        courses.append({
            "id": f"{code}-speak", "name": f"{name} conversation", "language_name": name,
            "language": code, "voice_locale": locale, "native": "Speaking practice", "flag": flag,
            "description": "Listen, repeat, and build practical conversation skills.",
            "levels": len(units), "units": units,
        })
    return courses
