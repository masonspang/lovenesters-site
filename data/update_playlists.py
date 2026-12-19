#!/usr/bin/env python3
"""Refreshes data/playlists.json with the channel's public playlists (title, id, video count).

Run weekly by .github/workflows/stats.yml (needs the YT_API_KEY repository secret), or by hand:
  YT_API_KEY=... python3 data/update_playlists.py
"""
import json, os, sys, urllib.parse, urllib.request

CHANNEL = 'UCCRDJuXPxbl6-imnFS16xlw'
key = os.environ.get('YT_API_KEY')
if not key:
    sys.exit('Set YT_API_KEY (a YouTube Data API v3 key).')
out, token = [], ''
while True:
    q = {'part': 'snippet,contentDetails', 'channelId': CHANNEL, 'maxResults': 50, 'key': key}
    if token:
        q['pageToken'] = token
    with urllib.request.urlopen('https://www.googleapis.com/youtube/v3/playlists?' + urllib.parse.urlencode(q), timeout=30) as r:
        d = json.load(r)
    for it in d.get('items', []):
        out.append({'id': it['id'], 'title': it['snippet']['title'], 'count': it['contentDetails']['itemCount']})
    token = d.get('nextPageToken')
    if not token:
        break
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'playlists.json')
with open(path, 'w') as f:
    json.dump(out, f, indent=1, ensure_ascii=False)
print(len(out), 'playlists')
