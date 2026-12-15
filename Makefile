# `make` starts the live-reloading dev server at http://localhost:4321/CS4530-Fall-2026-starlight/
serve: node_modules
	npm run dev

build: node_modules
	npm run build

preview: build
	npm run preview

node_modules: package.json
	npm install
	@touch node_modules

.PHONY: serve build preview
