from langgraph.graph import StateGraph
from state.agent_state import LogState

from agents.summary_agent import summary_agent
from agents.trend_agent import trend_agent
from agents.report_agent import report_agent

from tools.mcp_tools import fetch_logs_tool


# ==============================
# GRAPH BUILDER
# ==============================
builder = StateGraph(LogState)


# ==============================
# FETCH LOGS NODE
# ==============================
def fetch_logs_node(state):
    logs = fetch_logs_tool()

    return {
        **state,
        "logs": logs
    }


builder.add_node("fetch_logs", fetch_logs_node)
builder.add_node("summary", summary_agent)
builder.add_node("trend", trend_agent)
builder.add_node("report", report_agent)


# ==============================
# FLOW
# ==============================
builder.set_entry_point("fetch_logs")

builder.add_edge("fetch_logs", "summary")
builder.add_edge("summary", "trend")
builder.add_edge("trend", "report")


# ==============================
# COMPILE
# ==============================
graph = builder.compile()