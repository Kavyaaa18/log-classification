from langchain_community.llms import Ollama
import json

llm = Ollama(model="tinyllama")

def trend_agent(state):
    logs = state["logs"][:30]

    prompt = f"""
Analyze trends and suggest useful filters.

Logs:
{logs}

Return JSON:
{{
 "trends": {{}},
 "filters": []
}}
"""

    response = llm.invoke(prompt)

    try:
        data = json.loads(response)
        trends = data.get("trends", {})
        filters = data.get("filters", [])
    except:
        trends = {}
        filters = []

    return {
        **state,
        "trends": trends,
        "filters": filters
    }