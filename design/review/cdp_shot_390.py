import base64
import json
import subprocess
import time
import urllib.request

import websocket

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
PORT = 9333
PROFILE = r"C:\Users\haker\OneDrive\Documents\EF_Hult_prize_website\.tmp-chrome-390"
URL = "http://127.0.0.1:8000/index.html"
OUT = r"C:\Users\haker\OneDrive\Documents\EF_Hult_prize_website\design\review\current-390-fixed.png"

proc = subprocess.Popen([
    CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
    f"--remote-debugging-port={PORT}", f"--user-data-dir={PROFILE}", "about:blank",
], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

try:
    for _ in range(80):
        try:
            tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json"))
            if tabs:
                break
        except Exception:
            time.sleep(0.1)
    ws = websocket.create_connection(tabs[0]["webSocketDebuggerUrl"], timeout=20)
    seq = 0

    def send(method, params=None):
        global seq
        seq += 1
        ws.send(json.dumps({"id": seq, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(ws.recv())
            if msg.get("id") == seq:
                return msg

    send("Page.enable")
    send("Runtime.enable")
    send("Emulation.setDeviceMetricsOverride", {
        "width": 390, "height": 844, "deviceScaleFactor": 1, "mobile": True,
    })
    send("Page.navigate", {"url": URL})
    time.sleep(3)
    metrics = send("Runtime.evaluate", {
        "expression": """(() => {
          const q = s => document.querySelector(s);
          const r = s => { const e=q(s); if(!e) return null; const b=e.getBoundingClientRect(); return {x:b.x,y:b.y,w:b.width,h:b.height}; };
          return {
            vw: innerWidth, vh: innerHeight,
            scrollW: document.documentElement.scrollWidth,
            bodyW: document.body.getBoundingClientRect().width,
            hero: r('.hero'), inner: r('.hero-inner'), img: r('.hero-backdrop'),
            h1: r('.hero h1'), status: r('#hero-state'), header: r('.site-header'),
            lead: r('.hero-lead'),
          };
        })()""",
        "returnByValue": True,
    })
    print(json.dumps(metrics["result"]["result"]["value"], ensure_ascii=False, indent=2))
    shot = send("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
    with open(OUT, "wb") as f:
        f.write(base64.b64decode(shot["result"]["data"]))
    print("saved", OUT)
    ws.close()
finally:
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except Exception:
        proc.kill()
