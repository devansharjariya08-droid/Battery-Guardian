import urllib.request
import json
import time
import math

DB_URL = "https://adaptive-battery-guardian-default-rtdb.firebaseio.com/battery/live.json"

print("Starting to push to Firebase...")

simTime = 0
s_volt = 12.0
s_curr = 4.0
s_temp = 35.0
s_soc = 85.0
s_anom = 0.1
s_rul = 200
s_soh = 98.0

for i in range(30):
    simTime += 1
    
    s_volt += (0.5 - 0.2) * 0.2
    s_curr += (0.5 - 0.5) * 1.5
    s_temp += 0.1 # slowly rises
    s_soc -= 0.1 # slowly drains
    s_anom = max(0, s_anom + 0.02) # slight rise
    s_rul -= 0.2
    
    data = {
        "voltage": s_volt + math.sin(simTime)*0.5,
        "current": s_curr + math.cos(simTime)*2,
        "temperature": s_temp,
        "soc": s_soc,
        "ml_soh": s_soh,
        "ml_anomaly": s_anom,
        "ml_rul": s_rul,
        "ml_thermal": 1 if s_temp > 36 else 0,
        "range_km": s_soc * 3.5,
        "cycles": 12,
        "timestamp": simTime,
        "soh": s_soh
    }
    
    req = urllib.request.Request(DB_URL, method="PUT")
    req.add_header('Content-Type', 'application/json')
    jsondata = json.dumps(data).encode('utf-8')
    try:
        response = urllib.request.urlopen(req, data=jsondata)
        print(f"Pushed timestamp {simTime}, response: {response.status}")
    except Exception as e:
        print(f"Failed to push: {e}")
        break
    time.sleep(1)

print("Done")
