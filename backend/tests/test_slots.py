from backend.app.slots import to_minutes, to_time


def test_to_minutes():
    assert to_minutes("09:30") == 570
    assert to_minutes("00:00") == 0
    assert to_minutes("19:00") == 1140


def test_to_time():
    assert to_time(570) == "09:30"
    assert to_time(65) == "01:05"
    assert to_time(0) == "00:00"


def test_round_trip():
    assert to_time(to_minutes("13:45")) == "13:45"
