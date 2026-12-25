def to_minutes(time: str) -> int:
    time_split = time.split(":")
    hours = time_split[0]
    minutes = time_split[1]

    return int(hours) * 60 + int(minutes)


def to_time(total_minutes: int) -> str:
    hours = total_minutes // 60
    minutes = total_minutes % 60
    return f"{hours:02d}:{minutes:02d}"


def free_slots(
    open_time: str,
    close_time: str,
    duration: int,
    booked: list[tuple[str, str]],
    step: int = 15,
) -> list[str]:
    start = to_minutes(open_time)
    close = to_minutes(close_time)

    booked_minutes = [
        (to_minutes(b_start), to_minutes(b_end)) for b_start, b_end in booked
    ]

    result = []
    t = start

    while t + duration <= close:
        if not any(
            t < b_end and b_start < t + duration for b_start, b_end in booked_minutes
        ):
            result.append(to_time(t))
        t += step

    return result
