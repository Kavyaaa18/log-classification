# ai/tools/mcp_tools.py

import requests
import json

LOGS_API = "https://9wktlgd0pf.execute-api.eu-north-1.amazonaws.com/dev/logs"

def fetch_logs_tool():
    try:
        res = requests.get(LOGS_API)

        data = res.json()

        # 🔥 HANDLE API GATEWAY FORMAT
        if "body" in data:
            body = data["body"]

            # If string → convert to JSON
            if isinstance(body, str):
                body = json.loads(body)

            return body

        # If already list
        if isinstance(data, list):
            return data

        return []

    except Exception as e:
        print("ERROR fetching logs:", e)
        return []