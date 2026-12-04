
import os
import json
import urllib.request

token = os.environ["WA_TOKEN"]
phone_id = os.environ["WA_PHONE_NUMBER_ID"]
recipient = os.environ["WA_TO"]

template = os.environ.get(
    "WA_TEMPLATE_NAME", "daily_progress"
)

language = os.environ.get(
    "WA_TEMPLATE_LANGUAGE", "en"
)

payload = {
    "messaging_product": "whatsapp",
    "to": recipient,
    "type": "template",
    "template": {
        "name": template,
        "language": {"code": language}
    }
}

request = urllib.request.Request(
    f"https://graph.facebook.com/v21.0/{phone_id}/messages",
    data=json.dumps(payload).encode(),
    headers={
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
    }
)

with urllib.request.urlopen(request, timeout=30) as response:
    print(response.read().decode())
