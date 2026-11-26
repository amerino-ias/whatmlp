"""Plays the whole quiz in headless Chrome against a local static server. Run: .venv/bin/python tools/e2e.py"""
import subprocess, sys, time, os
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen([sys.executable, "-m", "http.server", "-d", os.path.join(ROOT, "site"), "8765"],
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
errors = []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome")
        for w, name in [(1280, "desktop"), (390, "mobile")]:
            pg = b.new_page(viewport={"width": w, "height": 900})
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.goto("http://localhost:8765/")
            pg.screenshot(path=f"{ROOT}/.shots/{name}-0-intro.png", full_page=True)
            pg.fill("#nick", f"Tester {name}")
            pg.click("#seg .chip >> nth=0")
            pg.click("#go")
            pg.click(".opt >> nth=1"); pg.wait_for_timeout(500)          # sweater
            pg.screenshot(path=f"{ROOT}/.shots/{name}-2-incident.png", full_page=True)
            pg.click(".opt >> nth=4"); pg.wait_for_timeout(500)          # incident
            pg.click("#start")
            end = time.time() + 10.8
            while time.time() < end:                                       # squash bugs
                for el in pg.query_selector_all(".arena .it:not(.gone)"):
                    try:
                        if el.inner_text() == "🐛": el.dispatch_event("pointerdown")
                    except Exception: pass
                if name == "desktop" and time.time() > end - 6 and not os.path.exists(f"{ROOT}/.shots/{name}-3-bugs.png"):
                    pg.screenshot(path=f"{ROOT}/.shots/{name}-3-bugs.png")
                pg.wait_for_timeout(120)
            pg.wait_for_selector("#deck")
            pg.screenshot(path=f"{ROOT}/.shots/{name}-4-bake.png", full_page=True)
            for label in ["Gather", "Mix", "Bake it", "Taste", "Serve"]:
                pg.click(f"#deck .opt:has-text('{label}')")
            pg.wait_for_timeout(2000)
            pg.click(".opt >> nth=5"); pg.wait_for_timeout(500)          # santa
            pg.screenshot(path=f"{ROOT}/.shots/{name}-6-lightning.png", full_page=True)
            for _ in range(3):
                pg.click(".duel .opt >> nth=1"); pg.wait_for_timeout(250)
            pg.wait_for_selector(".pony-name")
            pg.wait_for_timeout(1500)
            pg.screenshot(path=f"{ROOT}/.shots/{name}-7-result.png", full_page=True)
            print(name, "result:", pg.inner_text(".pony-name"), "|", pg.inner_text(".pony-title"),
                  "| scrollW", pg.evaluate("document.documentElement.scrollWidth"), "vs", w)
            pg.goto("http://localhost:8765/herd.html"); pg.wait_for_timeout(800)
            pg.screenshot(path=f"{ROOT}/.shots/{name}-8-herd.png", full_page=True)
            print(name, "herd:", pg.inner_text("#summary"))
        b.close()
finally:
    srv.terminate()
print("page errors:", errors or "none")
