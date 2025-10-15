CREATE TABLE IF NOT EXISTS opson.trades_norm
(
    ts            DateTime64(3),
    minute        DateTime,
    signature     String,
    program       LowCardinality(String),
    pool          String,
    wallet        String,
    base          LowCardinality(String),
    quote         LowCardinality(String),
    side          LowCardinality(String),
    base_qty      Float64,
    quote_qty     Float64,
    px            Float64,
    slot          UInt64
)
ENGINE = MergeTree
ORDER BY (minute, base, quote)
PARTITION BY toDate(minute)
TTL minute + INTERVAL 30 DAY DELETE;

CREATE MATERIALIZED VIEW IF NOT EXISTS opson.mv_trades_norm
TO opson.trades_norm
AS
SELECT
    ts,
    toStartOfMinute(ts) AS minute,
    signature,
    program,
    pool,
    wallet,
    if(price > 0, token_out, token_in) AS base,
    if(price > 0, token_in, token_out) AS quote,
    if(price > 0, 'BUY', 'SELL') AS side,
    if(price > 0, amount_out, amount_in) AS base_qty,
    if(price > 0, amount_in, amount_out) AS quote_qty,
    abs(price) AS px,
    slot
FROM opson.trades_raw
WHERE price != 0;