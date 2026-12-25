def to_minutes(time: str) -> int:
    time_split = time.split(":")
    hours = time_split[0]
    minutes = time_split[1]

    return int(hours) * 60 + int(minutes)


def to_time(total_minutes: int) -> str:
    hours = total_minutes // 60
    minutes = total_minutes % 60
    return f"{hours:02d}:{minutes:02d}"
