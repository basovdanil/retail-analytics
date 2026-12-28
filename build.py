"""Generate a reproducible retail dataset and publish monthly aggregates."""
import csv
import json
import random
import sqlite3
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STORES = [('Центр', 1.4), ('Север', 1), ('Парк', .85), ('Вокзал', 1.15)]
ITEMS = {
    'Кофе': [('Эспрессо', 120), ('Латте', 210), ('Фильтр', 160)],
    'Выпечка': [('Круассан', 150), ('Булочка', 80), ('Багет', 95)],
    'Напитки': [('Морс', 110), ('Вода', 65), ('Лимонад', 150)],
    'Кулинария': [('Салат', 240), ('Сэндвич', 210), ('Суп', 190)]
}


def generate():
    rng = random.Random(42)
    for i in range(731):
        day = date(2024, 1, 1) + timedelta(days=i)
        for store, traffic in STORES:
            for k, (category, products) in enumerate(ITEMS.items()):
                for j, (item, price) in enumerate(products):
                    demand = traffic * [35, 18, 8][j]
                    if day.weekday() >= 5:
                        demand *= 1.22
                    if category == 'Напитки' and day.month in (6, 7, 8):
                        demand *= 2.6
                    if day.month == 12:
                        demand *= 1.3
                    promo = day.year == 2025 and store == 'Север' and k == 3
                    if day.year == 2025:
                        demand *= 1.08
                    if promo:
                        demand *= 1.25
                    units = round(demand * rng.uniform(.65, 1.35))
                    cost = round(price * [.42, .53, .59, .68][k])
                    yield (day.isoformat(), store, category, item, units,
                           round(price * .8) if promo else price, cost)


def build():
    db = sqlite3.connect(':memory:')
    db.execute('''CREATE TABLE sales(
        day TEXT, store TEXT, category TEXT, item TEXT,
        units INTEGER CHECK(units>0), price INTEGER, cost INTEGER,
        PRIMARY KEY(day,store,item))''')
    db.executemany('INSERT INTO sales VALUES(?,?,?,?,?,?,?)', generate())
    db.executescript((ROOT / 'analysis.sql').read_text(encoding='utf8'))
    docs = ROOT / 'docs'
    docs.mkdir(exist_ok=True)
    for view in ('monthly', 'segments'):
        cursor = db.execute(f'SELECT * FROM {view} ORDER BY 1,2,3,4')
        rows = cursor.fetchall()
        with (docs / (view + '.csv')).open('w', encoding='utf-8-sig', newline='') as f:
            writer = csv.writer(f)
            writer.writerow([c[0] for c in cursor.description])
            writer.writerows(rows)
        if view == 'monthly':
            (docs / 'data.js').write_text('const data = ' + json.dumps(
                rows, ensure_ascii=False) + ';', encoding='utf8')
    return db


if __name__ == '__main__':
    db = build()
    for row in db.execute('SELECT * FROM performance'):
        print(row)
