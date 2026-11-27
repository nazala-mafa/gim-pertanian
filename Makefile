PORT ?= 8000
DIST ?= dist
THREE := node_modules/three/build

.PHONY: run build preview install clean

run: node_modules
	@echo "Buka http://localhost:$(PORT)"
	python3 -m http.server $(PORT)

# Hasil build: folder static siap deploy (tanpa node_modules).
# Three.js disalin ke vendor/ dan import map diarahkan ke sana.
build: node_modules
	rm -rf $(DIST)
	mkdir -p $(DIST)/vendor/three
	cp -r index.html style.css src $(DIST)/
	cp $(THREE)/three.module.js $(THREE)/three.core.js $(DIST)/vendor/three/
	sed -i 's#\./node_modules/three/build/three.module.js#./vendor/three/three.module.js#' $(DIST)/index.html
	@grep -q './vendor/three/three.module.js' $(DIST)/index.html || { echo "Gagal mengganti import map"; exit 1; }
	@echo "Build selesai: $(DIST)/"

preview: build
	@echo "Buka http://localhost:$(PORT)"
	python3 -m http.server $(PORT) -d $(DIST)

install node_modules: package.json
	npm install

clean:
	rm -rf node_modules $(DIST)
