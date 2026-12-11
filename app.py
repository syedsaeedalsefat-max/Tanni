from datetime import datetime, timezone
import os

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# In-memory story session log for optional client telemetry
STORY_EVENTS: list[dict] = []


@app.route("/")
def index():
    """Render the Deep Ocean Romance interactive proposal experience."""
    return render_template("index.html")


@app.route("/api/event", methods=["POST"])
def record_event():
    """Record interactive story milestones such as lotus answer or final acceptance."""
    payload = request.get_json(silent=True) or {}
    event = {
        "stage": payload.get("stage"),
        "action": payload.get("action"),
        "no_clicks": payload.get("no_clicks", 0),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    STORY_EVENTS.append(event)
    return jsonify({"status": "ok", "event": event}), 201


@app.route("/health")
def health():
    """Health check endpoint."""
    return jsonify({"status": "healthy"}), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="127.0.0.1", port=port, debug=True)
