#!/usr/bin/env python3
"""Pulls the places Jeff and Debbye link in their video descriptions out of a Google Takeout export.

Usage:  python3 data/build_recs.py "/path/to/Takeout/YouTube and YouTube Music/video metadata"
Writes data/recs.json ({video id: [[name, url], ...]}) and data/recordings.json (video id: [town, lat, lng]).
Then run build_places.py, which shows the links on the map and in the guides.
"""
import csv, glob, json, os, re, sys
from urllib.parse import urlparse

csv.field_size_limit(10 ** 9)
HERE = os.path.dirname(os.path.abspath(__file__))
SKIP = re.compile(r'youtube\.com|youtu\.be|facebook\.com|instagram\.com|tiktok|twitter\.com|//x\.com|threads\.net|pinterest|linktr|patreon|'
                  r'amzn|amazon\.|bit\.ly|fourthwall|gmail|tunetank|epidemicsound|creativecommons|twinmusicom|incompetech|bensound|'
                  r'soundcloud|spotify|music\.apple|mecum\.com|google\.com/maps|goo\.gl', re.I)
URL = re.compile(r'https?://[^\s)\]>,"]+')
NOISE = re.compile(r'^(source|artist|music|song|link|links?|website|here|e-?mail)$', re.I)


def nice_domain(u):
    host = urlparse(u).netloc.lower().removeprefix('www.')
    return host.split('.')[0].replace('-', ' ').title() if host else u


def main(folder):
    recs, rec_loc = {}, {}
    for f in glob.glob(os.path.join(folder, 'videos*.csv')):
        for r in csv.DictReader(open(f, encoding='utf-8')):
            if r['Privacy'] != 'Public':
                continue
            seen, items = set(), []
            for line in r['Video Description (Original)'].splitlines():
                for u in URL.findall(line):
                    u = u.rstrip('.;')
                    if re.search(r'[?&](utm_|y_source|iata|cid|fbclid|gclid)', u):
                        u = u.split('?')[0]  # drop tracking codes
                    if SKIP.search(u):
                        continue
                    name = line.replace(u, '').strip(' -–—:|•*=\t')
                    name = re.sub(r'\s*[-–—:|=]\s*$', '', name).strip()
                    if not name or NOISE.match(name) or len(name) > 60:
                        name = nice_domain(u)
                    key = urlparse(u).netloc.lower().removeprefix('www.') + urlparse(u).path.rstrip('/')
                    if key in seen:
                        continue
                    seen.add(key)
                    items.append([name, u])
            if items:
                recs[r['Video ID']] = items
    for f in glob.glob(os.path.join(folder, 'video recordings*.csv')):
        for r in csv.DictReader(open(f, encoding='utf-8')):
            if float(r['Video Recording Latitude'] or 0):
                rec_loc[r['Video ID']] = [r['Video Recording Address'], float(r['Video Recording Latitude']), float(r['Video Recording Longitude'])]
    json.dump(recs, open(os.path.join(HERE, 'recs.json'), 'w'), indent=0, ensure_ascii=False, sort_keys=True)
    json.dump(rec_loc, open(os.path.join(HERE, 'recordings.json'), 'w'), indent=0, ensure_ascii=False, sort_keys=True)
    print(len(recs), 'videos with links,', sum(map(len, recs.values())), 'links;', len(rec_loc), 'recording locations')


main(sys.argv[1])
