CREATE TABLE IF NOT EXISTS opson.trades_raw
(
    ts          DateTime64(3) CODEC(Delta, ZSTD),
    signature   String CODEC(ZSTD),
    program     LowCardinality(String) CODEC(ZSTD),
    pool        String CODEC(ZSTD),
    wallet      String CODEC(ZSTD),
    token_in    LowCardinality(String) CODEC(ZSTD),
    token_out   LowCardinality(String) CODEC(ZSTD),
    amount_in   Float64 CODEC(ZSTD),
    amount_out  Float64 CODEC(ZSTD),
    price       Float64 CODEC(ZSTD),
    slot        UInt64,
    raw         String CODEC(ZSTD)
)
ENGINE = MergeTree
ORDER BY (ts, program, pool)
PARTITION BY toDate(ts)
TTL toDate(ts) + INTERVAL 15 DAY DELETE
SETTINGS index_granularity = 8192;

CREATE TABLE IF NOT EXISTS opson.kafka_trades_raw
(
    value String
)
ENGINE = Kafka
SETTINGS
    kafka_broker_list = 'broker:29092',
    kafka_topic_list = 'trades_raw',
    kafka_group_name = 'ch_trades_raw_consumer',
    kafka_format = 'JSONEachRow',
    kafka_num_consumers = 1;

CREATE MATERIALIZED VIEW IF NOT EXISTS opson.mv_trades_raw
TO opson.trades_raw
AS
SELECT
    parseDateTime64BestEffort(JSON_VALUE(value, '$.ts')) AS ts,
    JSON_VALUE(value, '$.signature') AS signature,
    JSON_VALUE(value, '$.program') AS program,
    JSON_VALUE(value, '$.pool') AS pool,
    JSON_VALUE(value, '$.wallet') AS wallet,
    JSON_VALUE(value, '$.token_in') AS token_in,
    JSON_VALUE(value, '$.token_out') AS token_out,
    toFloat64OrZero(JSON_VALUE(value, '$.amount_in')) AS amount_in,
    toFloat64OrZero(JSON_VALUE(value, '$.amount_out')) AS amount_out,
    toFloat64OrZero(JSON_VALUE(value, '$.price')) AS price,
    toUInt64OrZero(JSON_VALUE(value, '$.slot')) AS slot,
    value AS raw
FROM opson.kafka_trades_raw;