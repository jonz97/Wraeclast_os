"""Publish the newest validated completed report; retain prior published data on outages."""
import json
import pathlib
import sys
import time
import urllib.request
import zipfile

dest = pathlib.Path(sys.argv[1] if len(sys.argv)>1 else "market.json")
league = "Conquerors of Wraeclast"
target = int(time.time()//3600-1)*3600
previous_url = "https://jonz97.github.io/Wraeclast_os/market.json"
prefix = "Metadata/Items/Currency/"
bases = {prefix+x for x in ("CurrencyRerollRare","CurrencyModValues","CurrencyAddModToRare")}
headers = {"User-Agent":"WraeclastOS/1.5.1 (+https://jonz97.github.io/Wraeclast_os/)","Accept":"application/json"}

def read(url):
    request = urllib.request.Request(url,headers=headers)
    with urllib.request.urlopen(request,timeout=20) as response:
        return json.load(response)

def validate(data, expected=None):
    epoch = int(data["next_change_id"])-3600
    if epoch%3600 or epoch>target or (expected is not None and epoch!=expected):
        raise ValueError("Report is not a completed hour")
    markets = [row for row in data["markets"] if row.get("league")==league]
    if len(markets)<10:
        raise ValueError("Missing league data")
    base_pairs=set()
    for row in markets:
        pair=row.get("market_pair",[])
        if len(pair)!=2 or not set(pair)<=bases or pair[0]==pair[1]:
            continue
        volumes=row.get("volume_traded",{})
        if all(isinstance(volumes.get(x),(int,float)) and volumes[x]>0 for x in pair):
            base_pairs.add(tuple(sorted(pair)))
    if len(base_pairs)!=3:
        raise ValueError("Missing base exchange markets")
    return epoch, {"next_change_id":epoch+3600,"markets":markets}

best=None
for offset in range(6):
    hour=target-offset*3600
    try:
        best=validate(read(f"https://web.poecdn.com/api/currency-exchange/poe2/{hour}"),hour)
        break
    except Exception as err:
        print("Report unavailable:",hour,type(err).__name__,str(err)[:120])

# Keep a published cache if official data was delayed or down. Never roll back.
if best is None or best[0]<target:
    try:
        old=validate(read(previous_url+"?check="+str(int(time.time()))))
        if best is None or old[0]>best[0]:
            best=old
            print("Retaining previously published cache.")
    except Exception as err:
        print("Prior cache unavailable:",type(err).__name__,str(err)[:120])

if best is None:
    # Do not overwrite a working deployment with embedded ancient prices.
    raise SystemExit("No validated report available; existing deployment left intact.")
epoch,payload=best
dest.parent.mkdir(parents=True,exist_ok=True)
dest.write_text(json.dumps(payload,separators=(",",":")),encoding="utf-8")
# A minute check should not cost a multi-megabyte download.
dest.with_name("market-status.json").write_text(
    json.dumps({"next_change_id":epoch+3600, "league":league}), encoding="utf-8"
)
print("Published report",time.strftime("%Y-%m-%d %H:%M UTC",time.gmtime(epoch)),len(payload["markets"]),"markets")

# Ship the optional direct sync client with the market files, from reviewed sources only.
helper = pathlib.Path(__file__).resolve().parents[1] / "market-helper"
with zipfile.ZipFile(dest.with_name("market-helper.zip"), "w", zipfile.ZIP_DEFLATED) as bundle:
    for name in ("manifest.json", "bridge.js", "market.js"):
        bundle.write(helper / name, name)
