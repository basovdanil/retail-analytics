-- One row per month, store and SKU. Monetary values in whole RUB.
CREATE VIEW monthly AS
SELECT substr(day,1,7) AS month, store, category, item,
       sum(units) AS units, sum(units*price) AS revenue,
       sum(units*(price-cost)) AS profit
FROM sales GROUP BY 1,2,3,4;

CREATE VIEW performance AS
SELECT substr(month,1,4) AS year, store, sum(revenue) AS revenue,
       sum(profit) AS profit, round(100.0*sum(profit)/sum(revenue),2) AS margin
FROM monthly GROUP BY 1,2 ORDER BY 1,2;

-- Chain-wide monthly unit demand, 2025 only.
CREATE VIEW segments AS
WITH demand AS (
    SELECT item, category, month, sum(units) AS q, sum(revenue) AS rev
    FROM monthly WHERE month LIKE '2025-%' GROUP BY 1,2,3
), stats AS (
    SELECT item, category, sum(rev) AS revenue,
           avg(q*q)/(avg(q)*avg(q))-1 AS cv2
    FROM demand GROUP BY 1,2
), ranked AS (
    SELECT *, 1.0*(sum(revenue) OVER (ORDER BY revenue DESC,item ROWS UNBOUNDED PRECEDING)
          -revenue)/sum(revenue) OVER () AS prior_share
    FROM stats
)
SELECT item, category, revenue,
       CASE WHEN prior_share<0.8 THEN 'A' WHEN prior_share<0.95 THEN 'B' ELSE 'C' END AS abc,
       CASE WHEN cv2<=0.01 THEN 'X' WHEN cv2<=0.0625 THEN 'Y' ELSE 'Z' END AS xyz
FROM ranked;
