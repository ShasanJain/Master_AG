import os
import sys
import unittest

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from execution.dual_stack_video import (
    build_ffmpeg_command,
    compute_pane_geometry,
    escape_ffmpeg_subtitles_path,
    group_words_to_srt,
)


class TestDualStackVideo(unittest.TestCase):
    def test_vertical_and_horizontal_geometry_with_offset(self):
        a, b = compute_pane_geometry(1080, 1920, horizontal=False, offset=121)
        # Odd offset 121 rounds cleanly down to even height; sum equals 1920
        self.assertEqual(a[0], 1080)
        self.assertEqual(b[0], 1080)
        self.assertEqual(a[1] % 2, 0)
        self.assertEqual(b[1] % 2, 0)
        self.assertEqual(a[1] + b[1], 1920)
        self.assertGreater(a[1], b[1])

        ha, hb = compute_pane_geometry(1080, 1920, horizontal=True, offset=-100)
        self.assertEqual(ha[0] + hb[0], 1080)
        self.assertLess(ha[0], hb[0])

    def test_extreme_offset_raises(self):
        with self.assertRaises(ValueError):
            compute_pane_geometry(1080, 1920, horizontal=False, offset=950)

    def test_windows_subtitle_escape_and_swap_command(self):
        esc = escape_ffmpeg_subtitles_path(r"C:\tmp\my clips\sub.srt")
        self.assertIn(r"C\:/tmp/my clips/sub.srt", esc)

        cmd = build_ffmpeg_command(
            primary_video="a.mp4",
            secondary_video="b.mp4",
            output_path="out.mp4",
            primary_meta={"duration": 5.0, "has_audio": True},
            swap=True,
            subtitle_path=r"C:\tmp\sub.srt",
        )
        fc = cmd[cmd.index("-filter_complex") + 1]
        self.assertIn("[sec][pri]vstack=inputs=2", fc)
        self.assertIn("subtitles=", fc)
        self.assertIn("-stream_loop", cmd)
        self.assertIn("0:a?", cmd)

    def test_group_words_to_srt_chunking(self):
        words = [{"word": f"w{i}", "start": i * 0.4, "end": (i + 1) * 0.4} for i in range(7)]
        srt = group_words_to_srt(words, max_words=5)
        self.assertIn("1\n00:00:00,000 --> 00:00:02,000\nw0 w1 w2 w3 w4", srt)
        self.assertIn("2\n00:00:02,000 --> 00:00:02,800\nw5 w6", srt)


if __name__ == "__main__":
    unittest.main()
