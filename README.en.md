# Retail Analytics

[Interactive dashboard in Russian](https://basovdanil.github.io/retail-analytics/) · [Monthly data](docs/monthly.csv) · [SQL](analysis.sql) · [Русский](README.md)

Why did revenue grow while one store lost gross profit? This reproducible simulation covers four stores, 12 products and 731 days in 2024–2025. All data is synthetic.

Network revenue grew 7.3% to RUB 73.75m. Gross profit rose 3.8% to RUB 30.76m, bringing gross margin down from 43.08% to 41.70%.

Select **Север** (North), then **Кулинария** (prepared food). A simulated 20% markdown coincided with unit sales rising from 24,336 to 33,121. Category gross profit fell by RUB 857,431. Gains in other categories offset RUB 371,834 of the loss. At the new average unit contribution the category would need about 64,833 units to match prior gross profit.

Test smaller discounts against a control group of comparable stores. Track daily store gross profit, waste and stockouts. The generator explicitly models a promotion response, so these results cannot establish real-world price elasticity.

Run `python build.py` with Python 3.11 and open docs/index.html. Run `python -m unittest -v` and `node test_dashboard.js` to validate aggregates, product classes and dashboard logic. No packages required.

The [2025 product segments](docs/segments.csv) use cumulative revenue before each SKU (80% and 95% cutoffs) and the population coefficient of variation of monthly units (10% and 25% cutoffs). Seasonal beverages have high variability by design. Gross profit excludes operating expenses, returns and waste.
