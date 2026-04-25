from langchain_community.llms import Ollama
import json

llm = Ollama(model="tinyllama")

def summary_agent(state):
    logs = state["logs"][:30]

    prompt = f"""
Summarize the following logs and give key insights.

Logs:
{logs}

Return JSON:
{{
 "summary": "text"
}}
"""

    response = llm.invoke(prompt)

    try:
        data = json.loads(response)
        summary = data.get("summary", "No summary")
    except:
        summary = response

    return {
        **state,
        "summary": summary
    }