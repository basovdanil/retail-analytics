# Импорт в Power BI Desktop

Выберите «Получить данные» → «Текст/CSV» и откройте [monthly.csv](docs/monthly.csv). В Power Query выберите UTF-8 и запятую. Назовите запрос monthly. Оставьте month текстовым полем формата YYYY-MM, units, revenue и profit задайте тип «Целое число». Добавьте пользовательский столбец Date с формулой

```powerquery
#date(Number.FromText(Text.Start([month],4)), Number.FromText(Text.End([month],2)), 1)
```

Выберите тип «Дата» и примените изменения. Создайте календарь как вычисляемую таблицу, отметьте её как таблицу дат и свяжите Calendar[Date] с monthly[Date] отношением один ко многим.

```dax
Calendar = CALENDAR(DATE(2024,1,1), DATE(2025,12,31))
```

Создайте каждую меру отдельно.

```dax
Revenue = SUM(monthly[revenue])
Gross Profit = SUM(monthly[profit])
Margin = DIVIDE([Gross Profit], [Revenue])
Revenue PY = CALCULATE([Revenue], SAMEPERIODLASTYEAR('Calendar'[Date]))
Profit PY = CALCULATE([Gross Profit], SAMEPERIODLASTYEAR('Calendar'[Date]))
Revenue YoY = DIVIDE([Revenue] - [Revenue PY], [Revenue PY])
Profit YoY = DIVIDE([Gross Profit] - [Profit PY], [Profit PY])
```

Для Margin и обеих мер YoY задайте проценты. Отфильтруйте 2025 год через Calendar. Добавьте срезы store и category, карточки Revenue, Gross Profit и Margin, столбчатую диаграмму Gross Profit и Profit PY по месяцам календаря и матрицу store → category → item с мерами YoY.

Контрольные значения без фильтра магазина за 2025 год — 73 752 512 ₽ выручки и 30 755 942 ₽ валовой прибыли. В срезе «Север» и «Кулинария» Gross Profit = 895 539 ₽, Profit PY = 1 752 970 ₽.
