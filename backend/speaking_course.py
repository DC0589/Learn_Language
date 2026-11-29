"""Short, practical Japanese phrases for guided conversation practice."""

STAGES = [
    ("First conversations", "Greetings and polite basics", [
        ("Say hello", [
            ("Greet someone during the day.", "Hello.", "Konnichiwa.", "こんにちは。"),
            ("Greet someone in the morning.", "Good morning.", "Ohayou gozaimasu.", "おはようございます。"),
            ("End a conversation politely.", "See you again.", "Mata aimashou.", "また会いましょう。"),
        ]),
        ("Be polite", [
            ("Thank someone for their help.", "Thank you very much.", "Arigatou gozaimasu.", "ありがとうございます。"),
            ("Get someone's attention politely.", "Excuse me.", "Sumimasen.", "すみません。"),
            ("Apologize politely.", "I'm sorry.", "Gomen nasai.", "ごめんなさい。"),
        ]),
        ("Keep talking", [
            ("When you didn't understand.", "I don't understand.", "Wakarimasen.", "わかりません。"),
            ("Ask someone to repeat.", "One more time, please.", "Mou ichido, onegaishimasu.", "もう一度、お願いします。"),
            ("Ask someone to slow down.", "Please speak slowly.", "Yukkuri hanashite kudasai.", "ゆっくり話してください。"),
        ]),
    ]),
    ("Meeting people", "Introduce yourself and ask simple questions", [
        ("Introduce yourself", [
            ("Start a first meeting.", "Nice to meet you.", "Hajimemashite.", "はじめまして。"),
            ("Give your name; replace Alex with yours.", "I'm Alex.", "Watashi wa Arekkusu desu.", "私はアレックスです。"),
            ("Finish your introduction politely.", "It's nice to meet you.", "Yoroshiku onegaishimasu.", "よろしくお願いします。"),
        ]),
        ("Ask a name", [
            ("Ask someone their name.", "What is your name?", "Onamae wa nan desu ka?", "お名前は何ですか？"),
            ("Answer with your own name.", "My name is Alex.", "Watashi no namae wa Arekkusu desu.", "私の名前はアレックスです。"),
            ("Acknowledge their answer.", "I see.", "Sou desu ka.", "そうですか。"),
        ]),
        ("Talk about yourself", [
            ("Ask where someone is from.", "Where are you from?", "Doko kara kimashita ka?", "どこから来ましたか？"),
            ("Give an example; replace India with your country.", "I'm from India.", "Indo kara kimashita.", "インドから来ました。"),
            ("Talk about your studies.", "I'm studying Japanese.", "Nihongo o benkyou shite imasu.", "日本語を勉強しています。"),
        ]),
    ]),
    ("Getting around", "Use Japanese in everyday situations", [
        ("Order a drink", [
            ("Ask for water.", "Water, please.", "Mizu o kudasai.", "水をください。"),
            ("Order a coffee.", "One coffee, please.", "Koohii o hitotsu onegaishimasu.", "コーヒーを一つお願いします。"),
            ("Ask for the bill.", "The bill, please.", "Okaikei onegaishimasu.", "お会計お願いします。"),
        ]),
        ("Ask for directions", [
            ("Get someone's attention.", "Excuse me.", "Sumimasen.", "すみません。"),
            ("Ask where the station is.", "Where is the station?", "Eki wa doko desu ka?", "駅はどこですか？"),
            ("Thank them for directions.", "Thank you very much.", "Arigatou gozaimasu.", "ありがとうございます。"),
        ]),
        ("Go shopping", [
            ("Ask the price of an item.", "How much is this?", "Kore wa ikura desu ka?", "これはいくらですか？"),
            ("Ask to see an item.", "May I see this?", "Kore o misete kudasai.", "これを見せてください。"),
            ("Say that you'll take it.", "I'll take this.", "Kore o kudasai.", "これをください。"),
        ]),
    ]),
    ("Everyday conversations", "Make plans and share how you feel", [
        ("Check in", [
            ("Ask how someone is.", "How are you?", "Ogenki desu ka?", "お元気ですか？"),
            ("Say you're well.", "I'm well, thank you.", "Genki desu, arigatou gozaimasu.", "元気です、ありがとうございます。"),
            ("Ask them in return.", "And you?", "Anata wa?", "あなたは？"),
        ]),
        ("Make a plan", [
            ("Suggest an activity.", "Shall we have coffee?", "Koohii o nomimasen ka?", "コーヒーを飲みませんか？"),
            ("Accept an invitation.", "Yes, that sounds good.", "Hai, ii desu ne.", "はい、いいですね。"),
            ("Ask when.", "When is good for you?", "Itsu ga ii desu ka?", "いつがいいですか？"),
        ]),
        ("Talk about preferences", [
            ("Ask what someone likes.", "What do you like?", "Nani ga suki desu ka?", "何が好きですか？"),
            ("Say what you like.", "I like Japanese food.", "Nihon no tabemono ga suki desu.", "日本の食べ物が好きです。"),
            ("Respond positively.", "That sounds good.", "Ii desu ne.", "いいですね。"),
        ]),
    ]),
]

PERSONALIZED_PHRASES = {
    "ja-speak-s2-l1-p2": ("私は", "です"),
    "ja-speak-s2-l2-p2": ("私の名前は", "です"),
    "ja-speak-s2-l3-p2": ("", "から来ました"),
}


def build_speaking_course():
    units = []
    for stage_index, (name, description, lessons) in enumerate(STAGES, start=1):
        lesson_rows = []
        for lesson_index, (title, phrases) in enumerate(lessons, start=1):
            lesson_id = f"ja-speak-s{stage_index}-l{lesson_index}"
            tasks = [
                {
                    "id": f"{lesson_id}-p{index}",
                    "type": "speak",
                    "prompt": prompt,
                    "meaning": meaning,
                    "romaji": romaji,
                    "audio": japanese,
                    "answer": f"{lesson_id}-p{index}",
                }
                for index, (prompt, meaning, romaji, japanese) in enumerate(phrases, start=1)
            ]
            for task in tasks:
                if task["id"] in PERSONALIZED_PHRASES:
                    task["personalized_parts"] = PERSONALIZED_PHRASES[task["id"]]
            lesson_rows.append({
                "id": lesson_id, "title": title, "language": "ja",
                "voice_locale": "ja-JP", "language_name": "Japanese", "tasks": tasks,
            })
        units.append({
            "id": f"ja-speak-s{stage_index}",
            "level": f"S{stage_index}",
            "level_name": name,
            "title": name,
            "description": description,
            "lessons": lesson_rows,
        })
    return {
        "id": "ja-speak",
        "name": "Japanese conversation",
        "language": "ja",
        "voice_locale": "ja-JP",
        "language_name": "Japanese",
        "native": "Speaking practice",
        "flag": "🇯🇵",
        "description": "Listen, repeat, and build practical conversation skills.",
        "levels": len(units),
        "units": units,
    }
