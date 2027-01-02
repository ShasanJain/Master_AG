#!/usr/bin/env python3
"""Search public-domain / CC0 image libraries and download candidates for a match cut.

usage: search_pd.py "round clock" "full moon" --out work/raw --per-source 15 [--sources wikimedia,met,...]

Writes images to --out and a manifest.json with title, source page, image URL and licence for every file.
Only items the library itself marks public domain / CC0 / "no known restrictions" are kept.
"""
import argparse, json, os, re, sys, time, urllib.parse, urllib.request, urllib.error, hashlib
from concurrent.futures import ThreadPoolExecutor

UA = "match-cut-skill/1.0 (public-domain image research; contact via the skill's user)"
TIMEOUT = 40
HIRES = False  # --hires: full-size originals (needed for faces / tight crops)

def get(url, as_json=True, tries=4):
    for k in range(tries):
        req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json" if as_json else "*/*"})
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
                data = r.read()
            return json.loads(data) if as_json else data
        except urllib.error.HTTPError as e:
            if e.code in (403, 429, 500, 502, 503) and k < tries - 1:
                time.sleep(2.5 * (k + 1) ** 2)  # libraries rate-limit bursts; back off and retry
                continue
            raise

def q(s): return urllib.parse.quote(s)

# ---------------------------------------------------------------- sources (each yields dicts)
def wikimedia(term, n):
    url = ("https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6"
           f"&gsrsearch={q(term + ' filetype:bitmap')}&gsrlimit={min(50, n*3)}&prop=imageinfo"
           "&iiprop=url|extmetadata|size&iiurlwidth=2400&format=json")
    pages = get(url).get("query", {}).get("pages", {}).values()
    out = []
    for p in pages:
        ii = (p.get("imageinfo") or [{}])[0]; md = ii.get("extmetadata", {})
        lic = (md.get("LicenseShortName", {}).get("value") or "").strip()
        if not re.search(r"public domain|^pd|cc0|no restrictions", lic, re.I):
            continue
        out.append(dict(source="Wikimedia Commons", title=p["title"].replace("File:", ""), licence=lic,
                        page=ii.get("descriptionurl"), image=ii.get("thumburl") or ii.get("url")))
    return out[:n]

def met(term, n):
    ids = get(f"https://collectionapi.metmuseum.org/public/collection/v1.1/search?hasImages=true&q={q(term)}").get("objectIDs") or []
    def one(oid):
        try:
            o = get(f"https://collectionapi.metmuseum.org/public/collection/v1/objects/{oid}")
        except Exception:
            return None
        if o.get("isPublicDomain") and o.get("primaryImageSmall"):
            img = o["primaryImage"] if HIRES and o.get("primaryImage") else o["primaryImageSmall"]
            return dict(source="The Met", title=o.get("title") or str(oid), licence="CC0 (Open Access)",
                        page=o.get("objectURL"), image=img)
    with ThreadPoolExecutor(3) as ex:
        res = [r for r in ex.map(one, ids[: n * 3]) if r]
    return res[:n]

def nasa(term, n):
    items = get(f"https://images-api.nasa.gov/search?q={q(term)}&media_type=image").get("collection", {}).get("items", [])
    out = []
    for it in items[: n * 2]:
        d = (it.get("data") or [{}])[0]; links = it.get("links") or []
        href = next((l["href"] for l in links if l.get("rel") == "preview"), None)
        if not href:
            continue
        href = href.replace("~thumb", "~medium")
        out.append(dict(source="NASA Image Library", title=d.get("title", ""), licence="NASA media (generally not copyrighted; check credits)",
                        page=f"https://images.nasa.gov/details/{d.get('nasa_id')}", image=href))
    return out[:n]

def archive(term, n):
    qq = f"({term}) AND mediatype:image AND (licenseurl:*publicdomain* OR rights:\"public domain\")"
    url = f"https://archive.org/advancedsearch.php?q={q(qq)}&fl[]=identifier&fl[]=title&rows={n*2}&output=json"
    docs = get(url).get("response", {}).get("docs", [])
    out = []
    for dct in docs[:n]:
        ident = dct["identifier"]
        out.append(dict(source="Internet Archive", title=dct.get("title", ident), licence="Public domain (per item licence)",
                        page=f"https://archive.org/details/{ident}", image=f"https://archive.org/services/img/{ident}"))
    return out

def europeana(term, n):
    url = (f"https://api.europeana.eu/record/v2/search.json?wskey={os.environ.get('EUROPEANA_KEY','api2demo')}"
           f"&query={q(term)}&media=true&rows={n*2}&qf=RIGHTS:*publicdomain*")
    items = get(url).get("items", [])
    out = []
    for it in items:
        img = (it.get("edmIsShownBy") or it.get("edmPreview") or [None])[0]
        if not img:
            continue
        out.append(dict(source="Europeana", title=(it.get("title") or [""])[0], licence=(it.get("rights") or [""])[0],
                        page=it.get("guid"), image=img))
    return out[:n]

def smithsonian(term, n):
    key = os.environ.get("SMITHSONIAN_KEY", "DEMO_KEY")
    url = f"https://api.si.edu/openaccess/api/v1.0/search?q={q(term + ' AND online_media_type:Images')}&api_key={key}&rows={n*2}"
    rows = get(url).get("response", {}).get("rows", [])
    out = []
    for r in rows:
        dn = r.get("content", {}).get("descriptiveNonRepeating", {})
        media = (dn.get("online_media", {}) or {}).get("media", [])
        m = next((m for m in media if m.get("type") == "Images" and (m.get("usage", {}) or {}).get("access") == "CC0"), None)
        if not m:
            continue
        img = m.get("content") or m.get("thumbnail")
        out.append(dict(source="Smithsonian Open Access", title=r.get("title", ""), licence="CC0",
                        page=dn.get("record_link") or dn.get("guid"), image=img))
    return out[:n]

SOURCES = dict(wikimedia=wikimedia, met=met, nasa=nasa, archive=archive, europeana=europeana, smithsonian=smithsonian)
NOT_SCRIPTED = {
    "Library of Congress": "loc.gov serves a bot challenge to scripts; search it in a browser and save files into --out by hand.",
    "Rijksmuseum": "Linked-Art API needs several hops per image; add files by hand from rijksmuseum.nl (Rijksstudio, CC0).",
    "New York Public Library": "API needs a personal token (NYPL_TOKEN); not scripted here.",
    "National Gallery of Art": "Open data is a bulk CSV on GitHub (NationalGalleryOfArt/opendata); not scripted here.",
}

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("terms", nargs="+", help="search terms, e.g. 'round clock' 'full moon' 'wheel'")
    ap.add_argument("--out", required=True)
    ap.add_argument("--per-source", type=int, default=12)
    ap.add_argument("--sources", default=",".join(SOURCES))
    ap.add_argument("--hires", action="store_true", help="download full-size originals (faces, tight crops)")
    a = ap.parse_args()
    global HIRES; HIRES = a.hires
    os.makedirs(a.out, exist_ok=True)
    mpath = os.path.join(a.out, "manifest.json")
    if os.path.exists(mpath):
        with open(mpath, "r", encoding="utf-8") as mf:
            manifest = json.load(mf)
    else:
        manifest = []
    seen = {m["image"] for m in manifest}
    for term in a.terms:
        for name in a.sources.split(","):
            fn = SOURCES.get(name.strip())
            if not fn:
                continue
            try:
                items = fn(term, a.per_source)
            except Exception as e:
                print(f"[{name}] '{term}': failed ({type(e).__name__}: {e})", file=sys.stderr)
                continue
            todo = [it for it in items if it.get("image") and it["image"] not in seen]
            def dl(it):
                fname = f"{name}-{hashlib.sha1(it['image'].encode()).hexdigest()[:10]}.jpg"
                try:
                    data = get(it["image"], as_json=False)
                    if len(data) < 8000:
                        return None
                    with open(os.path.join(a.out, fname), "wb") as img_f:
                        img_f.write(data)
                    return dict(it, file=fname, term=term)
                except Exception:
                    return None
            with ThreadPoolExecutor(8) as ex:
                done = [r for r in ex.map(dl, todo) if r]
            for r in done:
                if r["image"] not in seen:
                    manifest.append(r); seen.add(r["image"])
            got = len(done)
            print(f"[{name}] '{term}': {got} images")
    with open(mpath, "w", encoding="utf-8") as mf:
        json.dump(manifest, mf, indent=1, ensure_ascii=False)
    print(f"total {len(manifest)} images -> {a.out}")
    print("not scripted:", "; ".join(f"{k}: {v}" for k, v in NOT_SCRIPTED.items()))

if __name__ == "__main__":
    main()
