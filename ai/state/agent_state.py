from typing import TypedDict, List, Dict

class LogState(TypedDict):
    logs: List[Dict]
    summary: str
    trends: Dict
    filters: List[str]
    report: str