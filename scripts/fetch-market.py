"""Fetch the newest complete public PoE2 hourly report; preserve actual timestamp."""
import json, time, urllib.request, pathlib, sys
dest=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else "market.json")
league="Conquerors of Wraeclast"
target=int(time.time()//3600-1)*3600
for offset in range(3):
    hour=target-offset*3600
    try:
        request=urllib.request.Request(f"https://web.poecdn.com/api/currency-exchange/poe2/{hour}",headers={"User-Agent":"WraeclastOS/1.0 (public currency exchange report)","Accept":"application/json"})
        with urllib.request.urlopen(request,timeout=20) as response:
            data=json.load(response)
        if int(data["next_change_id"])!=hour+3600: raise ValueError("Incomplete hour")
        markets=[row for row in data["markets"] if row.get("league")==league]
        if len(markets)<10: raise ValueError("Missing league data")
        payload={"next_change_id":data["next_change_id"],"markets":markets}
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_text(json.dumps(payload,separators=(",",":")),encoding="utf-8")
        print("Published report",time.strftime("%Y-%m-%d %H:%M UTC",time.gmtime(hour)),len(markets),"markets")
        sys.exit(0)
    except Exception as err: print("Report unavailable:",hour,type(err).__name__,str(err)[:120])
print("No completed report. Site will retain the embedded last-known snapshot.")
