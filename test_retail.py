import unittest
from build import build, generate


class RetailTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.db = build()

    def test_calendar(self):
        self.assertEqual(self.db.execute('SELECT count(*) FROM sales').fetchone()[0], 731*48)
        self.assertEqual(self.db.execute('SELECT count(*) FROM monthly').fetchone()[0], 24*48)

    def test_reconciliation(self):
        raw = list(generate())
        for year in ['2024', '2025']:
            lines = [r for r in raw if r[0].startswith(year)]
            revenue = sum(q*p for *_, q,p,c in lines)
            cost = sum(q*c for *_, q,p,c in lines)
            result = self.db.execute(
                'SELECT sum(revenue),sum(profit) FROM performance WHERE year=?',
                (year,)).fetchone()
            self.assertEqual(result, (revenue, revenue-cost))

    def test_segments(self):
        rows = self.db.execute('SELECT * FROM segments ORDER BY revenue DESC,item').fetchall()
        self.assertEqual(len(set(r[0] for r in rows)), 12)
        total = sum(r[2] for r in rows)
        prior = 0
        for item, _, rev, abc, xyz in rows:
            self.assertEqual(abc, 'A' if prior < .8*total else 'B' if prior < .95*total else 'C')
            prior += rev
            import statistics
            q = [r[0] for r in self.db.execute(
                "SELECT sum(units) FROM monthly WHERE item=? AND month LIKE '2025-%' GROUP BY month",
                (item,))]
            cv = statistics.pstdev(q)/statistics.mean(q)
            self.assertEqual(xyz, 'X' if cv <= .1 else 'Y' if cv <= .25 else 'Z')
