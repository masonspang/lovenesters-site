#!/usr/bin/env python3
"""Refreshes data/stats.json with the channel's public numbers from the YouTube Data API.

Run weekly by .github/workflows/stats.yml (needs the YT_API_KEY repository secret), or by hand:
  YT_API_KEY=... python3 data/update_stats.py
Keeps a weekly history of total views so the Work with us page can show views over the last 30 days
once there are 4 weeks of history. Audience details (age, location) are not public, so they stay in partners.html.
"""
import datetime, json, os, sys, urllib.parse, urllib.request

CHANNEL_ID = 'UCCRDJuXPxbl6-imnFS16xlw'
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'stats.json')

key = os.environ.get('YT_API_KEY')
if not key:
    sys.exit('Set YT_API_KEY (a YouTube Data API v3 key).')
url = 'https://www.googleapis.com/youtube/v3/channels?' + urllib.parse.urlencode({'part': 'statistics', 'id': CHANNEL_ID, 'key': key})
with urllib.request.urlopen(url, timeout=30) as r:
    data = json.load(r)
st = data['items'][0]['statistics']

old = json.load(open(OUT)) if os.path.exists(OUT) else {}
today = datetime.date.today().isoformat()
hist = [h for h in old.get('history', []) if h['date'] != today]
hist.append({'date': today, 'views': int(st['viewCount'])})
hist = hist[-60:]  # about a year of weekly points

# views in the last ~30 days, from the oldest point 28 to 35 days back
monthly = None
d0 = datetime.date.fromisoformat(today)
for h in hist:
    age = (d0 - datetime.date.fromisoformat(h['date'])).days
    if 28 <= age <= 35:
        monthly = round((int(st['viewCount']) - h['views']) * 30 / age)
        break

out = {
    'updated': today,
    'subscribers': int(st['subscriberCount']),
    'totalViews': int(st['viewCount']),
    'videos': int(st['videoCount']),
    'monthlyViews': monthly,
    'history': hist,
}
json.dump(out, open(OUT, 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'history'}))
