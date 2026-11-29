import tempfile
import unittest
from io import BytesIO
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import main
from starlette.datastructures import Headers, UploadFile


class JapaneseLearningTests(unittest.TestCase):
    def test_additional_courses_have_separate_guided_paths(self):
        codes = ("es", "fr", "ko", "zh", "de", "it")
        for code in codes:
            with self.subTest(language=code):
                course = next(item for item in main.COURSES if item["id"] == f"{code}-speak")
                lessons = [lesson for unit in course["units"] for lesson in unit["lessons"]]
                tasks = [task for lesson in lessons for task in lesson["tasks"]]
                self.assertEqual(len(course["units"]), 3)
                self.assertEqual(len(lessons), 6)
                self.assertEqual(len(tasks), 18)
                self.assertTrue(all(lesson["language"] == code and lesson["voice_locale"] for lesson in lessons))
                self.assertTrue(all(task["audio"] and task["romaji"] and task["meaning"] for task in tasks))
                self.assertEqual(len({task["id"] for task in tasks}), len(tasks))

    def test_multilingual_speech_normalization(self):
        samples = [
            ("es", "Buenos dias", "Buenos días."),
            ("fr", "Merci beaucoup", "Merci beaucoup."),
            ("de", "Vielen Dank", "Vielen Dank."),
            ("it", "Buongiorno", "Buongiorno."),
            ("ko", "안녕 하세요", "안녕하세요."),
            ("zh", "請給我水", "请给我水。"),
        ]
        for code, heard, expected in samples:
            with self.subTest(language=code):
                task = {"audio": expected}
                self.assertTrue(main.matches_speaking_phrase(heard, task, code))
                self.assertFalse(main.matches_speaking_phrase("unrelated", task, code))

    def test_speaking_matches_normalized_readings_and_rejects_other_phrases(self):
        lesson = main.lesson_context("ja-speak-s1-l1")[0]
        self.assertTrue(main.matches_speaking_phrase("こんにちは！", lesson["tasks"][0]))
        self.assertFalse(main.matches_speaking_phrase("さようなら。", lesson["tasks"][0]))
        self.assertFalse(main.matches_speaking_phrase("！？", lesson["tasks"][0]))
        request = main.lesson_context("ja-speak-s1-l3")[0]["tasks"][1]
        self.assertTrue(main.matches_speaking_phrase("もういちど おねがいします", request))
        short = main.lesson_context("ja-speak-s4-l2")[0]["tasks"][2]
        self.assertFalse(main.matches_speaking_phrase("いつがいい", short))

    def test_personalized_sentence_pattern(self):
        name = main.lesson_context("ja-speak-s2-l1")[0]["tasks"][1]
        country = main.lesson_context("ja-speak-s2-l3")[0]["tasks"][1]
        self.assertTrue(main.matches_speaking_phrase("私は田中です。", name))
        self.assertFalse(main.matches_speaking_phrase("私はです。", name))
        self.assertTrue(main.matches_speaking_phrase("日本から来ました。", country))
        self.assertFalse(main.matches_speaking_phrase("から来ました。", country))
    def test_speaking_course_contains_conversation_phrases(self):
        course = next(course for course in main.COURSES if course["id"] == "ja-speak")
        lessons = [lesson for unit in course["units"] for lesson in unit["lessons"]]
        self.assertEqual(len(course["units"]), 4)
        self.assertEqual(len(lessons), 12)
        for lesson in lessons:
            for task in lesson["tasks"]:
                self.assertEqual(task["type"], "speak")
                self.assertTrue(task["meaning"])
                self.assertTrue(task["romaji"].isascii())
                self.assertTrue(task["audio"])
                self.assertNotIn("options", task)

    def test_beginner_course_starts_with_kana_audio(self):
        course = next(course for course in main.COURSES if course["id"] == "ja")
        hiragana = course["units"][0]["lessons"][0]["tasks"][0]
        katakana = course["units"][1]["lessons"][0]["tasks"][0]

        self.assertEqual(course["units"][0]["title"], "Hiragana foundations")
        self.assertEqual(hiragana["audio"], "あ")
        self.assertIn("あ", hiragana["prompt"])
        self.assertIn("represent", katakana["prompt"])
        self.assertIn(katakana["audio"], katakana["prompt"])

    def test_daily_xp_and_first_day_streak_are_persisted(self):
        original_db = main.DB
        try:
            with tempfile.TemporaryDirectory() as directory:
                main.DB = Path(directory) / "test.db"
                main.init_db()
                user = main.register(main.RegisterIn(
                    name="Test Learner",
                    email="learner@example.test",
                    password="test-password",
                ))["user"]

                with self.assertRaises(main.HTTPException) as locked:
                    main.require_unlocked_lesson("ja-l2", user["id"])
                self.assertEqual(locked.exception.status_code, 423)

                first_answers = [task["answer"] for task in main.lesson_context("ja-l1")[0]["tasks"]]
                with self.assertRaises(main.HTTPException) as incorrect:
                    main.complete_activity(
                        main.GamifiedCompleteIn(lesson_id="ja-l1", answers=["wrong"]), user
                    )
                self.assertEqual(incorrect.exception.status_code, 422)

                first = main.complete_activity(
                    main.GamifiedCompleteIn(lesson_id="ja-l1", answers=first_answers, xp=30), user
                )
                self.assertEqual(main.require_unlocked_lesson("ja-l2", user["id"])["id"], "ja-l2")
                second_answers = [task["answer"] for task in main.lesson_context("ja-l2")[0]["tasks"]]
                second = main.complete_activity(
                    main.GamifiedCompleteIn(lesson_id="ja-l2", answers=second_answers, xp=20), user
                )
                stats = main.get_stats(user)

                self.assertEqual(first["streak"], 1)
                self.assertEqual(second["daily_xp"], 50)
                self.assertEqual(stats["xp"], 50)
                self.assertEqual(stats["daily_xp"], 50)
        finally:
            main.DB = original_db

    def test_speaking_progress_is_separate_and_unlocks_in_order(self):
        original_db = main.DB
        try:
            with tempfile.TemporaryDirectory() as directory:
                main.DB = Path(directory) / "test.db"
                main.init_db()
                user = main.register(main.RegisterIn(
                    name="Test Learner", email="learner@example.test", password="test-password"
                ))["user"]
                main.complete(main.CompleteIn(lesson_id="ja-l1"), user)
                course = next(item for item in main.courses(user) if item["id"] == "ja-speak")
                self.assertFalse(course["units"][0]["lessons"][0]["completed"])
                with self.assertRaises(main.HTTPException) as locked:
                    main.require_unlocked_lesson("ja-speak-s1-l2", user["id"])
                self.assertEqual(locked.exception.status_code, 423)
                first = main.require_unlocked_lesson("ja-speak-s1-l1", user["id"])
                main.complete_activity(main.GamifiedCompleteIn(
                    lesson_id=first["id"],
                    answers=[task["id"] for task in first["tasks"]],
                ), user)
                self.assertEqual(main.require_unlocked_lesson("ja-speak-s1-l2", user["id"])["id"], "ja-speak-s1-l2")
                spanish = main.require_unlocked_lesson("es-speak-s1-l1", user["id"])
                with self.assertRaises(main.HTTPException):
                    main.require_unlocked_lesson("es-speak-s1-l2", user["id"])
                self.assertEqual(spanish["language"], "es")
                detail = main.lesson_detail(spanish["id"], user)
                self.assertEqual((detail["language"], detail["language_name"], detail["voice_locale"]), ("es", "Spanish", "es-ES"))
        finally:
            main.DB = original_db


class SpeechVerificationTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.original_db = main.DB
        main.DB = Path(self.directory.name) / "test.db"
        main.init_db()
        self.user = main.register(main.RegisterIn(
            name="Test Learner", email="learner@example.test", password="test-password"
        ))["user"]

    def tearDown(self):
        main.DB = self.original_db
        self.directory.cleanup()

    def audio(self, data=b"recording", content_type="audio/webm"):
        return UploadFile(file=BytesIO(data), filename="recording", headers=Headers({"content-type": content_type}))

    async def test_result_uses_server_phrase_and_transcription(self):
        model = SimpleNamespace(transcribe=lambda *args, **kwargs: ([SimpleNamespace(text="こんにちは。")], None))
        with patch.object(main, "get_whisper_model", return_value=model):
            result = await main.verify_speaking("ja-speak-s1-l1", "ja-speak-s1-l1-p1", self.audio(), self.user)
            mismatch = await main.verify_speaking("ja-speak-s1-l1", "ja-speak-s1-l1-p2", self.audio(), self.user)
        self.assertEqual(result, {"matched": True, "personalized": False})
        self.assertFalse(mismatch["matched"])

    async def test_uses_language_from_the_selected_lesson(self):
        for code in ("es", "fr", "ko", "zh", "de", "it"):
            with self.subTest(language=code):
                lesson_id = f"{code}-speak-s1-l1"
                task = main.lesson_context(lesson_id)[0]["tasks"][0]
                with patch.object(main, "transcribe_recording", return_value=task["audio"]) as transcribe:
                    result = await main.verify_speaking(lesson_id, task["id"], self.audio(), self.user)
                transcribe.assert_called_once_with(b"recording", code)
                self.assertTrue(result["matched"])

    async def test_invalid_phrase_locked_lesson_and_empty_audio_fail(self):
        cases = [
            ("ja-speak-s1-l1", "bad-id", self.audio(), 404),
            ("ja-speak-s1-l2", "ja-speak-s1-l2-p1", self.audio(), 423),
            ("ja-speak-s1-l1", "ja-speak-s1-l1-p1", self.audio(b""), 400),
            ("ja-speak-s1-l1", "ja-speak-s1-l1-p1", self.audio(content_type="text/plain"), 415),
        ]
        for lesson_id, phrase_id, audio, status in cases:
            with self.subTest(status=status), self.assertRaises(main.HTTPException) as error:
                await main.verify_speaking(lesson_id, phrase_id, audio, self.user)
            self.assertEqual(error.exception.status_code, status)

    async def test_silent_audio_and_model_failure_report_errors(self):
        silent = SimpleNamespace(transcribe=lambda *args, **kwargs: ([], None))
        with patch.object(main, "get_whisper_model", return_value=silent):
            with self.assertRaises(main.HTTPException) as error:
                await main.verify_speaking("ja-speak-s1-l1", "ja-speak-s1-l1-p1", self.audio(), self.user)
            self.assertEqual(error.exception.status_code, 422)
        with patch.object(main, "get_whisper_model", side_effect=main.HTTPException(503, "Model unavailable")):
            with self.assertRaises(main.HTTPException) as error:
                await main.verify_speaking("ja-speak-s1-l1", "ja-speak-s1-l1-p1", self.audio(), self.user)
            self.assertEqual(error.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()
