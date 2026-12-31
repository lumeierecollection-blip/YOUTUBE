"""Tests for the scene director's gate and the layout audit.  python -m unittest discover -s longform/shared/docu"""
import copy
import json
import pathlib
import sys
import unittest

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import audit  # noqa: E402
import direct_check  # noqa: E402

SAMPLE = json.loads((HERE / "ai-tested" / "job.json").read_text(encoding="utf-8"))


def state(box, line=60, kind="label"):
    return {"width": 1080, "height": 1920, "captionY": 1620, "scene": 0,
            "items": [{"scene": 0, "kind": kind, "label": "x", "box": box, "line": line}]}


def held(s):
    return [(i * audit.STEP, s) for i in range(6)]


class Plan(unittest.TestCase):
    def one_scene(self, items, assets):
        job = copy.deepcopy(SAMPLE)
        job["data"]["assets"] = assets
        job["data"]["scenes"] = [dict({f: "x" for f in direct_check.FIELDS}, items=items, static_reason="test")]
        return "\n".join(direct_check.plan(job))

    def test_cutout_over_photo_is_rejected(self):
        out = self.one_scene([{"type": "photo", "asset": "a", "w": 1500}, {"type": "photo", "asset": "b"}],
                             {"a": {"type": "photo"}, "b": {"type": "photo", "cutout": True}})
        self.assertIn("pasted over a photograph", out)

    def test_floating_cards_are_rejected(self):
        out = self.one_scene([{"type": "photo", "asset": "a", "w": 400}], {"a": {"type": "photo"}})
        self.assertIn("floating cards", out)

    def test_every_channel_job_matches_its_identity(self):
        for job in HERE.glob("*/job.json"):
            with self.subTest(job=job.parent.name):
                self.assertEqual(direct_check.plan(json.loads(job.read_text(encoding="utf-8"))), [])

    def test_rival_lines_has_no_music(self):
        self.assertFalse(direct_check.IDENTITIES["rival-lines"]["music"])
        self.assertEqual(len(direct_check.IDENTITIES), 8)


class Layout(unittest.TestCase):
    def test_clean_label_passes(self):
        self.assertEqual(audit.judge(held(state([200, 300, 800, 380]))), [])

    def test_clipped_label_fails(self):
        self.assertTrue(audit.judge(held(state([-200, 300, 300, 380]))))

    def test_label_under_captions_fails(self):
        self.assertTrue(audit.judge(held(state([200, 1560, 800, 1640]))))

    def test_brief_fault_is_tolerated(self):
        ok = state([200, 300, 800, 380])
        self.assertEqual(audit.judge([(0, state([-200, 300, 300, 380])), (0.5, ok), (1.0, ok)]), [])

    def test_unreadable_passage_fails(self):
        self.assertTrue(audit.judge(held(state([100, 500, 900, 512], line=12, kind="passage"))))


if __name__ == "__main__":
    unittest.main()
