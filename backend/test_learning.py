import tempfile
import unittest
from pathlib import Path

import main


class JapaneseLearningTests(unittest.TestCase):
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


if __name__ == "__main__":
    unittest.main()
