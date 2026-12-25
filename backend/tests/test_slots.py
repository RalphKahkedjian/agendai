from backend.app.slots import to_minutes, to_time, free_slots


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


def test_free_slots_basic():
    open_time = "09:00"
    close_time = "12:00"
    duration = 30
    booked = [("10:00", "10:30"), ("11:00", "12:00")]
    step = 30

    assert free_slots(open_time, close_time, duration, booked, step) == [
        "09:00",
        "09:30",
        "10:30",
    ]

def test_free_slots_long_service():
    open_time = "09:00"
    close_time = "12:00"
    duration = 60
    booked = [("10:00", "10:30"), ("11:00", "12:00")]
    step = 30

    assert free_slots(open_time, close_time, duration, booked, step) == ["09:00"]