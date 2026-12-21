#!/usr/bin/env python3
"""Genera sql/02_datos.sql a partir de los archivos data/fichas/*.json y js/config.js.

Uso: python3 herramientas/fichas_a_sql.py
El SQL resultante se puede importar tantas veces como se quiera: actualiza lo que ya existe.
"""
import json, os, re

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FICHAS = os.path.join(RAIZ, 'data', 'fichas')
SALIDA = os.path.join(RAIZ, 'sql', '02_datos.sql')

def q(v):
    """Valor SQL escapado para MariaDB."""
    if v is None:
        return 'NULL'
    if isinstance(v, (int, float)):
        return str(v)
    s = str(v).replace('\\', '\\\\').replace("'", "''").replace('\n', '\\n').replace('\r', '')
    return f"'{s}'"

# ---- Grupos, leídos de js/config.js ----
cfg = open(os.path.join(RAIZ, 'js', 'config.js'), encoding='utf-8').read()
grupos = re.findall(r"section: '(\w+)', slug: '([\w-]+)', name: '([^']+)', approx: (\d+),\s*blurb: '([^']*)'", cfg)

idx = json.load(open(os.path.join(FICHAS, 'index.json'), encoding='utf-8'))
fichas = [json.load(open(os.path.join(FICHAS, i['archivo'] + '.json'), encoding='utf-8')) | {'slug': i['archivo']} for i in idx]
lotes = []
for f in fichas:
    if f['lote'] not in lotes:
        lotes.append(f['lote'])

out = ['-- Arca de Noé · datos: grupos, lotes y fichas propias',
       f'-- Generado por herramientas/fichas_a_sql.py · {len(fichas)} fichas',
       'USE arca;', 'SET NAMES utf8mb4;', 'START TRANSACTION;', '']

out.append('-- Grupos de la portada')
for pos, (sec, slug, nombre, aprox, blurb) in enumerate(grupos):
    out.append(f"INSERT INTO grupos (slug, nombre, seccion, especies_aprox, descripcion, posicion) VALUES "
               f"({q(slug)}, {q(nombre)}, {q(sec)}, {aprox}, {q(blurb)}, {pos}) "
               f"ON DUPLICATE KEY UPDATE nombre=VALUES(nombre), seccion=VALUES(seccion), especies_aprox=VALUES(especies_aprox), "
               f"descripcion=VALUES(descripcion), posicion=VALUES(posicion);")

out.append('\n-- Lotes')
for l in lotes:
    out.append(f"INSERT IGNORE INTO lotes (nombre) VALUES ({q(l)});")

out.append('\n-- Fichas propias (se actualizan si ya existen)')
for f in fichas:
    cols = dict(slug=f['slug'], nombre_cientifico=f['cientifico'], nombre=f['nombre'], grupo=f.get('grupo'),
                orden=f.get('orden'), descripcion=f['descripcion'], habitat=f.get('habitat'), dieta=f.get('dieta'),
                medidas=f.get('medidas'), aviso=f.get('aviso'),
                estado='revisada' if f.get('estado') == 'revisado' else 'borrador',
                fecha_revision=f.get('revisado'))
    names = ', '.join(cols) + ', lote_id'
    vals = ', '.join(q(v) for v in cols.values()) + f", (SELECT id FROM lotes WHERE nombre = {q(f['lote'])})"
    upd = ', '.join(f'{c}=VALUES({c})' for c in cols if c != 'slug') + ', lote_id=VALUES(lote_id)'
    out.append(f"INSERT INTO fichas ({names}) VALUES ({vals}) ON DUPLICATE KEY UPDATE {upd};")
    out.append(f"SET @f = (SELECT id FROM fichas WHERE slug = {q(f['slug'])});")
    out.append("DELETE FROM curiosidades WHERE ficha_id = @f;")
    for i, c in enumerate(f.get('curiosidades', [])):
        out.append(f"INSERT INTO curiosidades (ficha_id, posicion, texto) VALUES (@f, {i}, {q(c)});")
    out.append("DELETE FROM sinonimos WHERE ficha_id = @f;")
    for s in f.get('sinonimos', []) or []:
        out.append(f"INSERT INTO sinonimos (nombre, ficha_id) VALUES ({q(s)}, @f);")
    out.append('')

out.append('COMMIT;')
open(SALIDA, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print(f'{SALIDA}: {len(grupos)} grupos, {len(lotes)} lotes, {len(fichas)} fichas')
