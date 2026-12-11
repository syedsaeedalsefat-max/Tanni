from datetime import datetime, timezone
import json

from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.http import require_POST

STORY_EVENTS: list[dict] = []


def index(request):
    """Render the Deep Ocean Romance proposal experience."""
    return render(request, 'index.html')


@require_POST
def record_event(request):
    """Record interactive story milestones sent by the frontend."""
    try:
        payload = json.loads(request.body.decode('utf-8') or '{}')
    except json.JSONDecodeError:
        payload = {}

    event = {
        'stage': payload.get('stage'),
        'action': payload.get('action'),
        'no_clicks': payload.get('no_clicks', 0),
        'timestamp': datetime.now(timezone.utc).isoformat(),
    }
    STORY_EVENTS.append(event)
    return JsonResponse({'status': 'ok', 'event': event}, status=201)
