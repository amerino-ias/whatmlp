# What MLP are you? 🦄🎄   `make help` lists targets.
# Optional: put SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_DB_URL in a git-ignored .env file.
-include .env
export

PORT ?= 8000
PY   ?= python3
VENV := .venv
BIN  := $(VENV)/bin

.DEFAULT_GOAL := help
.PHONY: help install dev preview build test simulate e2e db clean

help: ## Show this help
	@grep -E '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  \033[1;31mmake %-9s\033[0m %s\n", $$1, $$2}'

$(BIN)/python:
	$(PY) -m venv $(VENV)
	$(BIN)/pip install -q --upgrade pip

install: $(BIN)/python ## Install test/tooling deps (Playwright for e2e, psycopg for `make db`)
	$(BIN)/pip install -q playwright "psycopg[binary]"
	@echo "✅ deps installed (e2e uses your local Google Chrome)"

dev: ## Serve site/ locally, edit + refresh (http://localhost:8000, results browser-only)
	@echo "🦄 http://localhost:$(PORT)   herd board: http://localhost:$(PORT)/herd.html"
	$(PY) -m http.server -d site $(PORT)

build: ## Build the GitHub Pages bundle into dist/ (uses SUPABASE_URL/SUPABASE_ANON_KEY if set)
	$(PY) tools/build.py

preview: build ## Build + serve exactly what GitHub Pages will serve (http://localhost:8080)
	$(PY) -m http.server -d dist 8080

test: simulate e2e ## Run all tests

simulate: ## Check every pony is reachable (plays all answer combos)
	node --check site/js/app.js
	node tools/simulate.js

e2e: install ## Play the full quiz in headless Chrome (desktop + mobile), screenshots in .shots/
	@mkdir -p .shots
	$(BIN)/python tools/e2e.py

db: install ## Create/update the Supabase schema (needs SUPABASE_DB_URL, the Postgres connection string)
	@test -n "$(SUPABASE_DB_URL)" || (echo "Set SUPABASE_DB_URL (Supabase → Connect → Session pooler URI)"; exit 1)
	$(BIN)/python -c 'import os,psycopg; c=psycopg.connect(os.environ["SUPABASE_DB_URL"], autocommit=True); c.execute(open("supabase/schema.sql").read()); print("✅ schema applied")'

clean: ## Remove venv, build output and screenshots
	rm -rf $(VENV) dist .shots
