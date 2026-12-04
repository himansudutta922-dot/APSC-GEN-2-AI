"""Optional WhatsApp Cloud API sender. Requires Meta-approved template and secrets."""
import os, json, urllib.request
token=os.environ["WA_TOKEN"]; phone_id=os.environ["WA_PHONE_NUMBER_ID"]; recipient=os.environ["WA_TO"]
# This workflow sends a simple approved template; configure template name/language in secrets.
template=os.environ.get("WA_TEMPLATE_NAME","daily_progress")
language=os.environ.get("WA_TEMPLATE_LANGUAGE","en")
payload={"messaging_product":"whatsapp","to":recipient,"type":"template","template":{"name":template,"language":{"code":language}}}
req=urllib.request.Request(f"https://graph.facebook.com/v21.0/{phone_id}/messages",data=json.dumps(payload).encode(),headers={"Authorization":"Bearer "+token,"Content-Type":"application/json"})
with urllib.request.urlopen(req,timeout=30) as r: print(r.read().decode())