CREATE TABLE IF NOT EXISTS opson.vwap_1m
(
    minute   DateTime,
    base     LowCardinality(String),
    quote    LowCardinality(String),
    vwap     Float64,
    volume_q Float64,
    trades   UInt64
)
ENGINE = ReplacingMergeTree
ORDER BY (minute, base, quote)
PARTITION BY toDate(minute)
TTL minute + INTERVAL 90 DAY DELETE;

CREATE MATERIALIZED VIEW IF NOT EXISTS opson.mv_vwap_1m
TO opson.vwap_1m
AS
SELECT
    toStartOfMinute(ts) AS minute,
    base,
    quote,
    sum(px * base_qty) / nullIf(sum(base_qty), 0) AS vwap,
    sum(quote_qty) AS volume_q,
    count() AS trades
FROM opson.trades_norm
GROUP BY minute, base, quote;