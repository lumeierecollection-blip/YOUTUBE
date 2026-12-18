import copy, creative_review as cr

def base():
    return {"video_id": "t", "format": "shorts", "reviewer": "qc", "producer": "prod", "technical_gates_passed": True,
            "criteria": {k: {"score": v, "evidence": "0:03 frame shows X"} for k, v in cr.CRITERIA.items()},
            "critical_failures": []}

def test_accept():
    assert cr.evaluate(base())["accepted"]

def test_score_below_85():
    r = base(); r["criteria"]["hook"].update(score=0, deduction_reason="no hook"); r["criteria"]["story_structure"].update(score=0, deduction_reason="none")
    assert not cr.evaluate(r)["accepted"]

def test_critical_overrides_score():
    r = base(); r["critical_failures"] = [{"id": "unrelated_or_stock_footage", "evidence": "0:10 stock crowd"}]
    assert cr.evaluate(r)["score"] == 100 and not cr.evaluate(r)["accepted"]

def test_self_review_rejected():
    r = base(); r["reviewer"] = "prod"
    assert not cr.evaluate(r)["accepted"]

def test_deduction_needs_reason():
    r = base(); r["criteria"]["hook"]["score"] = 10
    assert not cr.evaluate(r)["accepted"]

def test_tech_gate_required():
    r = base(); r["technical_gates_passed"] = False
    assert not cr.evaluate(r)["accepted"]

def test_unknown_critical_id():
    r = base(); r["critical_failures"] = [{"id": "bogus", "evidence": "x"}]
    assert not cr.evaluate(r)["accepted"]
