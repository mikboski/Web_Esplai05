# Esplai 05 - Guia completa per generar documentació amb MkDocs

# Guia completa per generar documentació amb MkDocs

Generar HTML i PDF a partir de fitxers Markdown

## Index

1. [Crear un entorn virtual (virtualenv)](#crear-un-entorn-virtual-virtualenv)
2. [Instal·lar MkDocs, el tema Material, extensions i plugins](#installar-mkdocs-el-tema-material-extensions-i-plugins)
3. [Configurar mkdocs.yml](#configurar-mkdocsyml)
4. [Generar la documentació en HTML i PDF](#generar-la-documentacio-en-html-i-pdf)

---

## Crear un entorn virtual (virtualenv)

1. Crear l’entorn virtual

Dins la carpeta del projecte:
```bash
python -m venv venv
```

2. Activar l’entorn virtual

Windows (PowerShell / CMD):
```bash
venv\Scripts\activate
```

Linux / macOS:
```bash
source venv/bin/activate
```
A partir d’aquí totes les instal·lacions queden dins del venv.

---

## Instal·lar MkDocs, el tema Material, extensions i plugins

Amb el venv activat, instal·la tot el necessari:
```bash
pip install mkdocs mkdocs-material pymdown-extensions
```

### Estructura bàsica del projecte

Ha de tenir aquesta forma:
```
projecte/
│
├── mkdocs.yml
└── docs/
    ├── index.md
    └── qualsevol_altre_document.md
```
Tots els teus .md van dins de docs/.

---

## Configurar mkdocs.yml

Exemple recomanat:
```yaml
site_name: Esplai 05
site_description: Pàgina web de l'Esplai 05 de la Parròquia del Sant Esperit de Terrassa
site_author: Parròquia del Sant Esperit de Terrassa

use_directory_urls: false

theme:
  name: material
  language: ca
  palette:
    primary: white
    accent: blue
  favicon: assets/favicon.png
  logo: assets/logo esplai-01.png
  features:
    - navigation.section
    - content.code.copy
    - content.action.edit
    - navigation.top
    - search.suggest
    - search.highlight
    - search.share

markdown_extensions:
  - admonition
  - toc:
      permalink: true
  - footnotes
  - tables
  - def_list
  - pymdownx.superfences
  - pymdownx.highlight
  - pymdownx.details

plugins:
  - search:
      lang:
        - ca
        - es
      separator: '[\s\-]+'
  - offline
  - privacy

nav:
  - Inici: index.md
  # Afegeix més seccions aquí
```

---

## Generar la documentacio en HTML i PDF

### Veure la documentació en local

Això llança un servidor local amb auto‑reload:
```bash
mkdocs serve
```
Obre al navegador: http://127.0.0.1:8000

---

### Generar HTML estàtic

1. Generar HTML
```bash
mkdocs build
```
Això crea la carpeta: `site/` amb tots els fitxers HTML generats.

2. Sortir del venv

```python
deactivate
```
