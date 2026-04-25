from flask import Flask, jsonify
from graph.main_graph import graph

app = Flask(__name__)

@app.route("/ai-agent")
def run_agent():
    result = graph.invoke({
        "logs": [],
        "summary": "",
        "trends": {},
        "filters": [],
        "report": ""
    })

    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True)