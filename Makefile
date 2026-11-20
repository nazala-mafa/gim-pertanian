PORT ?= 8000

.PHONY: run install clean

run: node_modules
	@echo "Buka http://localhost:$(PORT)"
	python3 -m http.server $(PORT)

install node_modules: package.json
	npm install

clean:
	rm -rf node_modules
