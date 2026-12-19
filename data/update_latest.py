#!/usr/bin/env python3
"""Saves the channel's newest upload (id, title, date) to data/latest.json for the home page player.

Run daily by .github/workflows/latest.yml (needs the YT_API_KEY repository secret), or by hand:
  YT_API_KEY=... python3 data/update_latest.py
"""
import json, os, sys, urllib.parse, urllib.request

UPLOADS = 'UUCRDJuXPxbl6-imnFS16xlw'  # the channel's uploads playlist, newest first
key = os.environ.get('YT_API_KEY')
if not key:
    sys.exit('Set YT_API_KEY (a YouTube Data API v3 key).')
q = {'part': 'snippet', 'playlistId': UPLOADS, 'maxResults': 1, 'key': key}
with urllib.request.urlopen('https://www.googleapis.com/youtube/v3/playlistItems?' + urllib.parse.urlencode(q), timeout=30) as r:
    it = json.load(r)['items'][0]['snippet']
out = {'id': it['resourceId']['videoId'], 'title': it['title'], 'published': it['publishedAt'][:10]}
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'latest.json')
with open(path, 'w') as f:
    json.dump(out, f, indent=1, ensure_ascii=False)
print(out)
