#!/usr/bin/env python3
"""Comprehensive GSC analysis for Toolblip."""
import os, json, sys
from datetime import datetime, timedelta
from google.oauth2 import service_account
from googleapiclient.discovery import build

# Load creds
creds_raw = None
for path in ['.env', os.path.expanduser('~/.hermes/secrets/tb.env')]:
    if os.path.exists(path):
        for line in open(path):
            if line.strip().startswith('GSC_SERVICE_ACCOUNT='):
                creds_raw = line.split('=', 1)[1].strip().strip("'\"")
                break
    if creds_raw:
        break

if not creds_raw:
    print("ERROR: No GSC credentials"); sys.exit(1)

creds_dict = json.loads(creds_raw)
credentials = service_account.Credentials.from_service_account_info(
    creds_dict, scopes=['https://www.googleapis.com/auth/webmasters.readonly']
)
service = build('searchconsole', 'v1', credentials=credentials)
SITE = 'sc-domain:toolblip.com'

print("=" * 60)
print("TOOLBLIP GSC COMPREHENSIVE ANALYSIS")
print(f"Date: {datetime.now().strftime('%Y-%m-%d')}")
print("=" * 60)

# 1. Performance (last 28 days for more data)
print("\n📊 PERFORMANCE (Last 28 days)")
end = datetime.now()
start = end - timedelta(days=28)
body = {
    'startDate': start.strftime('%Y-%m-%d'),
    'endDate': end.strftime('%Y-%m-%d'),
    'dimensions': ['query'],
    'rowLimit': 25,
}
resp = service.searchanalytics().query(siteUrl=SITE, body=body).execute()
rows = resp.get('rows', [])
total_clicks = sum(r.get('clicks', 0) for r in rows)
total_impressions = sum(r.get('impressions', 0) for r in rows)
total_ctr = (total_clicks / total_impressions * 100) if total_impressions > 0 else 0
avg_pos = sum(r.get('position', 0) * r.get('impressions', 0) for r in rows) / total_impressions if total_impressions > 0 else 0
print(f"  Total clicks: {total_clicks}")
print(f"  Total impressions: {total_impressions}")
print(f"  Average CTR: {total_ctr:.2f}%")
print(f"  Average position: {avg_pos:.1f}")

print("\n  Top 15 search queries:")
for r in rows[:15]:
    q = r['keys'][0]
    clicks = r.get('clicks', 0)
    imps = r.get('impressions', 0)
    ctr = r.get('ctr', 0) * 100
    pos = r.get('position', 0)
    print(f"    {q[:40]:<40} {clicks:>3} clicks  {imps:>5} imps  {ctr:>5.1f}% CTR  pos {pos:.0f}")

# 2. Pages performance
print("\n📄 TOP PAGES BY IMPRESSIONS (last 28 days)")
body_pages = {
    'startDate': start.strftime('%Y-%m-%d'),
    'endDate': end.strftime('%Y-%m-%d'),
    'dimensions': ['page'],
    'rowLimit': 20,
}
resp_pages = service.searchanalytics().query(siteUrl=SITE, body=body_pages).execute()
pages = resp_pages.get('rows', [])
for r in pages[:20]:
    url = r['keys'][0].replace('https://toolblip.com', '')
    clicks = r.get('clicks', 0)
    imps = r.get('impressions', 0)
    ctr = r.get('ctr', 0) * 100
    pos = r.get('position', 0)
    print(f"    {url[:50]:<50} {clicks:>3} clicks  {imps:>5} imps  {ctr:>5.1f}% CTR  pos {pos:.0f}")

# 3. Underperforming pages (high impressions, low CTR)
print("\n⚠️  UNDERPERFORMING PAGES (high impressions, low CTR < 1%)")
body_all = {
    'startDate': start.strftime('%Y-%m-%d'),
    'endDate': end.strftime('%Y-%m-%d'),
    'dimensions': ['page'],
    'rowLimit': 100,
}
resp_all = service.searchanalytics().query(siteUrl=SITE, body=body_all).execute()
all_pages = resp_all.get('rows', [])
underperforming = [r for r in all_pages if r.get('impressions', 0) > 5 and r.get('ctr', 0) * 100 < 1.0]
underperforming.sort(key=lambda x: x.get('impressions', 0), reverse=True)
for r in underperforming[:15]:
    url = r['keys'][0].replace('https://toolblip.com', '')
    imps = r.get('impressions', 0)
    ctr = r.get('ctr', 0) * 100
    pos = r.get('position', 0)
    print(f"    {url[:50]:<50} {imps:>5} imps  {ctr:>5.1f}% CTR  pos {pos:.0f}")

# 4. Coverage / Indexing status
print("\n🔍 INDEXING STATUS")
try:
    # Use searchAnalytics for page count
    body_count = {
        'startDate': start.strftime('%Y-%m-%d'),
        'endDate': end.strftime('%Y-%m-%d'),
        'dimensions': ['page'],
        'rowLimit': 25000,
    }
    resp_count = service.searchanalytics().query(siteUrl=SITE, body=body_count).execute()
    indexed_count = len(resp_count.get('rows', []))
    print(f"  Pages with any data (indexed/seen): {indexed_count}")
except Exception as e:
    print(f"  Error: {e}")

# 5. Device breakdown
print("\n📱 DEVICE BREAKDOWN")
body_device = {
    'startDate': start.strftime('%Y-%m-%d'),
    'endDate': end.strftime('%Y-%m-%d'),
    'dimensions': ['device'],
}
resp_device = service.searchanalytics().query(siteUrl=SITE, body=body_device).execute()
for r in resp_device.get('rows', []):
    device = r['keys'][0]
    clicks = r.get('clicks', 0)
    imps = r.get('impressions', 0)
    ctr = r.get('ctr', 0) * 100
    pos = r.get('position', 0)
    print(f"    {device:<10} {clicks:>3} clicks  {imps:>5} imps  {ctr:>5.1f}% CTR  pos {pos:.0f}")

# 6. Country breakdown
print("\n🌍 TOP COUNTRIES")
body_country = {
    'startDate': start.strftime('%Y-%m-%d'),
    'endDate': end.strftime('%Y-%m-%d'),
    'dimensions': ['country'],
    'rowLimit': 10,
}
resp_country = service.searchanalytics().query(siteUrl=SITE, body=body_country).execute()
for r in resp_country.get('rows', []):
    country = r['keys'][0]
    clicks = r.get('clicks', 0)
    imps = r.get('impressions', 0)
    print(f"    {country:<5} {clicks:>3} clicks  {imps:>5} imps")

print("\n" + "=" * 60)
print("ANALYSIS COMPLETE")
print("=" * 60)
