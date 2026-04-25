from langchain_community.llms import Ollama
import json

llm = Ollama(model="tinyllama")

def report_agent(state):
    prompt = f"""
Generate a final report.

Summary:
{state["summary"]}

Trends:
{state["trends"]}

Return JSON:
{{
 "report": "text"
}}
"""

    response = llm.invoke(prompt)

    try:
        data = json.loads(response)
        report = data.get("report", "No report")
    except:
        report = response

    return {
        **state,
        "report": report
    }