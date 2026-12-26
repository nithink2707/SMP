import asyncio
from flask import Flask, render_template, url_for, jsonify
from flask import request 
from flask_cors import CORS
import psycopg2
from psycopg2 import pool
import requests
import json
import os
import logging
import time
import threading
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from functools import partial
import aiohttp
from concurrent.futures import ThreadPoolExecutor
from apscheduler.schedulers.background import BackgroundScheduler

webhook_id = "f5039e65-ba80-40d1-8b1d-b19c80f985e1"
response = requests.get(
    f"https://mainnet.helius-rpc.com/v0/webhooks/{webhook_id}",
    params={"api-key": "2f1a22fb-4934-4a1e-9731-4a629530e5db"},
    timeout=10,
)
response.raise_for_status()
webhookwallets = response.json().get("accountAddresses")
print(webhookwallets)

DBURL = os.environ["DATABASE_URL"]
JUPITER_API_KEY = 'jup_57fbd7106d63f2dbb6ff92bb12b964142875cbc238698678fdf69631c968bbb9'
base = ['So11111111111111111111111111111111111111111','pumpCmXqMfrsAkQ5r49WcJnRayYRqmXz6ae8H7H9Dfn','So11111111111111111111111111111111111111112']
db_pool = psycopg2.pool.ThreadedConnectionPool(1,45,DBURL)
position_executor = ThreadPoolExecutor(max_workers=20)
POSITION_BATCH_SIZE = 100
JUPITER_REQUEST_INTERVAL = 1.0
JUPITER_MAX_REQUEST_ATTEMPTS = 5
JUPITER_MAX_BACKOFF_SECONDS = 30
_jupiter_request_lock = threading.Lock()
_next_jupiter_request_at = 0.0

def get_db():
    return db_pool.getconn()

def return_db(conn, discard=False):
    db_pool.putconn(conn, close=discard or bool(conn.closed))

def check_all_positions():
    """Submit all open positions for price checks."""
    attempts = 4
    for attempt in range(attempts):
        conn = get_db()
        discard = False
        retry = False
        try:
            with conn.cursor() as cursor:
                cursor.execute("SELECT CA, Name, Initial FROM port WHERE SellBal IS NULL")
                positions = cursor.fetchall()
        except (psycopg2.OperationalError, psycopg2.InterfaceError):
            discard = True
            if attempt + 1 == attempts:
                raise
            logging.getLogger(__name__).warning(
                "Database connection failed while loading positions; retrying (%d/%d)",
                attempt + 1,
                attempts,
                exc_info=True,
            )
            retry = True
        finally:
            return_db(conn, discard=discard)

        if retry:
            time.sleep(2 ** attempt)
            continue
        break

    for start in range(0, len(positions), POSITION_BATCH_SIZE):
        position_executor.submit(
            check_position, positions[start:start + POSITION_BATCH_SIZE]
        )
    
def close_all_positions():
    conn = get_db()
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT CA, Name, Initial FROM port WHERE SellBal IS NULL"
            )
            open = cursor.fetchall()

    finally:
        return_db(conn)

    for start in range(0, len(open), POSITION_BATCH_SIZE):
        position_executor.submit(
            close_position, open[start:start + POSITION_BATCH_SIZE]
        )

def close_position(positions):
    if not positions:
        return

    try:
        fdvs = retry([position[0] for position in positions])
        conn = get_db()
        discard = False
        try:
            with conn.cursor() as cursor:
                for ca, tick, initial_fdv in positions:
                    final_fdv = fdvs.get(ca)
                    if final_fdv is None:
                        continue

                    profit = 0.1 * (final_fdv - initial_fdv) / initial_fdv
                    cursor.execute(
                        """
                        UPDATE port
                        SET Final = %s, SellBal = COALESCE(SellBal, 0) + %s, pnl = %s
                        WHERE CA = %s AND SellBal IS NULL
                        """,
                        (
                            final_fdv,
                            profit + 0.1,
                            (final_fdv - initial_fdv) / initial_fdv,
                            ca,
                        ),
                    )
                    if cursor.rowcount:
                        cursor.execute(
                            "UPDATE bal SET Balance = Balance + %s",
                            (profit + 0.1,),
                        )
            conn.commit()
        except (psycopg2.OperationalError, psycopg2.InterfaceError):
            discard = True
            raise
        except Exception:
            try:
                conn.rollback()
            except (psycopg2.OperationalError, psycopg2.InterfaceError):
                discard = True
                raise
            raise
        finally:
            return_db(conn, discard=discard)
    except (requests.RequestException, ValueError) as error:
        print(f"Price check failed for position batch: {error}")

def _jupiter_search(query):
    global _next_jupiter_request_at

    if not JUPITER_API_KEY:
        raise RuntimeError("JUPITER_API_KEY environment variable is required")

    for attempt in range(1, JUPITER_MAX_REQUEST_ATTEMPTS + 1):
        with _jupiter_request_lock:
            delay = _next_jupiter_request_at - time.monotonic()
            if delay > 0:
                time.sleep(delay)
            _next_jupiter_request_at = time.monotonic() + JUPITER_REQUEST_INTERVAL

        try:
            response = requests.get(
                "https://api.jup.ag/tokens/v2/search",
                params={"query": query},
                headers={"x-api-key": JUPITER_API_KEY},
                timeout=10,
            )
        except (requests.ConnectionError, requests.Timeout):
            if attempt == JUPITER_MAX_REQUEST_ATTEMPTS:
                raise
            delay = min(2 ** (attempt - 1), JUPITER_MAX_BACKOFF_SECONDS)
            logging.getLogger(__name__).warning(
                "Jupiter request failed; retrying in %.1f seconds (attempt %d/%d)",
                delay,
                attempt,
                JUPITER_MAX_REQUEST_ATTEMPTS,
                exc_info=True,
            )
            time.sleep(delay)
            continue

        if response.status_code == 429 or 500 <= response.status_code < 600:
            if attempt == JUPITER_MAX_REQUEST_ATTEMPTS:
                response.raise_for_status()

            retry_after = response.headers.get("Retry-After")
            try:
                delay = max(0.0, float(retry_after))
            except (TypeError, ValueError):
                try:
                    retry_at = parsedate_to_datetime(retry_after)
                    if retry_at.tzinfo is None:
                        retry_at = retry_at.replace(tzinfo=timezone.utc)
                    delay = max(
                        0.0,
                        (retry_at - datetime.now(timezone.utc)).total_seconds(),
                    )
                except (TypeError, ValueError, OverflowError):
                    delay = min(2 ** (attempt - 1), JUPITER_MAX_BACKOFF_SECONDS)

            logging.getLogger(__name__).warning(
                "Jupiter returned HTTP %d; retrying in %.1f seconds (attempt %d/%d)",
                response.status_code,
                delay,
                attempt,
                JUPITER_MAX_REQUEST_ATTEMPTS,
            )
            time.sleep(delay)
            continue

        response.raise_for_status()
        return response.json()

    raise RuntimeError("Jupiter request retry loop exited unexpectedly")


def retry(mints, max_tries=4):
    pending = list(dict.fromkeys(mints))
    fdvs = {}
    for _ in range(max_tries):
        if not pending:
            break

        tokens = _jupiter_search(",".join(pending))
        if not isinstance(tokens, list):
            raise ValueError("Unexpected response from Jupiter token search")

        found = {}
        for token in tokens:
            mint = token.get("id")
            fdv = token.get("fdv")
            if mint in pending and fdv is not None:
                found[mint] = fdv

        fdvs.update(found)
        pending = [mint for mint in pending if mint not in found]

    return fdvs


def getprices(items):
    mints = [item["ca"] for item in items]
    fdvs = {}
    for start in range(0, len(mints), 15):
        fdvs.update(retry(mints[start:start + 15]))
    return [fdvs.get(mint) for mint in mints]

def getitems():
    sql = get_db()
    try:
        cursor = sql.cursor()
        cursor.execute("SELECT Name,Initial,CA FROM port WHERE final is NULL")
        rec = list(cursor.fetchall())
        cursor.close()
        l=[]
        for i in rec[-1:-11:-1]:
            l.append({"tick":i[0],"fdv":i[1],"ca":i[2]})
        return l
    finally:
        return_db(sql)

    

def getbal():
    sql = get_db()
    try:
        cursor = sql.cursor()
        cursor.execute("SELECT Balance FROM bal")
        rec = list(cursor.fetchall())
        cursor.close()
        bal = rec[0][0]
        return bal
    finally:
        return_db(sql)

    


def fetch():
    url = 'https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest'
    parameters = {
    'symbol': 'ETH,SOL,BTC',
    'convert': 'USD'
    }
    l = {}
    res = requests.get(url, params=parameters,headers={'X-CMC_PRO_API_KEY': "18cc6530935245e48a2327569ff067f9"})
    data = res.json()
    for i in data['data']:
        l[i.lower()] = round(data['data'][i]['quote']['USD']['price'],1)
    return l

def hfetch(curr):
    response = requests.get('https://data-api.coindesk.com/spot/v1/historical/days',
    params={"market":"kraken","instrument":f"{curr}-USD","limit":10,"aggregate":1,"fill":"true","apply_mapping":"true","response_format":"JSON","api_key":"3318b81f3e11391668abf4c54800baf9067c6c643921c68ae47628b18aa4e131"},
    headers={"Content-type":"application/json; charset=UTF-8"},
    timeout=(5, 15),
)
    response.raise_for_status()
    data = response.json()
    if not isinstance(data, dict) or not isinstance(data.get("Data"), list):
        raise ValueError("CoinDesk response did not contain historical data")
    return data

def historical_response(curr):
    try:
        return jsonify(hfetch(curr))
    except requests.RequestException as error:
        app.logger.warning(
            "CoinDesk historical request failed for %s (%s)",
            curr,
            type(error).__name__,
        )
        return jsonify({"error": "Historical market data is temporarily unavailable."}), 502
    except ValueError:
        app.logger.warning("CoinDesk returned an invalid historical response for %s", curr)
        return jsonify({"error": "Historical market data is temporarily unavailable."}), 502

def check_position(positions):
    if not positions:
        return

    try:
        fdvs = retry([position[0] for position in positions])
        conn = get_db()
        discard = False
        try:
            with conn.cursor() as cursor:
                for ca, tick, initial_fdv in positions:
                    final_fdv = fdvs.get(ca)
                    if final_fdv is None or final_fdv < 2 * initial_fdv:
                        continue

                    profit = 0.1 * (final_fdv - initial_fdv) / initial_fdv
                    cursor.execute(
                        """
                        UPDATE port
                        SET Final = %s, SellBal = COALESCE(SellBal, 0) + %s, pnl = %s
                        WHERE CA = %s AND SellBal IS NULL
                        """,
                        (
                            final_fdv,
                            profit + 0.1,
                            (final_fdv - initial_fdv) / initial_fdv,
                            ca,
                        ),
                    )
                    if cursor.rowcount:
                        cursor.execute(
                            "UPDATE bal SET Balance = Balance + %s",
                            (profit + 0.1,),
                        )
            conn.commit()
        except (psycopg2.OperationalError, psycopg2.InterfaceError):
            discard = True
            raise
        except Exception:
            try:
                conn.rollback()
            except (psycopg2.OperationalError, psycopg2.InterfaceError):
                discard = True
                raise
            raise
        finally:
            return_db(conn, discard=discard)
    except (requests.RequestException, ValueError) as error:
        print(f"Price check failed for position batch: {error}")
    
        

app = Flask(__name__)
CORS(app)

scheduler = BackgroundScheduler()
scheduler.add_job(
    func=check_all_positions,
    trigger="interval",
    minutes=4,
    max_instances=1,
    coalesce=True,
)
scheduler.add_job(
    func =close_all_positions,
    trigger="interval",
    hours=24,
    max_instances=1,
    coalesce=True
)
scheduler.start()

@app.route('/')
def main():
        return 'what youre probably looking for is https://frontend-muai.onrender.com/'

@app.post('/helius')
def helius():
    transactions = request.get_json(silent=True) or []
    processed = 0
    seen_addresses = set()
    print(transactions)
    for transaction in transactions:
        for transfer in transaction.get('tokenTransfers', []):
            ca = transfer.get('mint')
            if not ca or ca in base or ca in seen_addresses:
                continue
            print("checking",ca)
            seen_addresses.add(ca)

            try:
                data = _jupiter_search(ca)
            except (requests.RequestException, ValueError) as error:
                print(f'Unable to fetch token data for {ca}: {error}')
                continue

            if not data:
                continue
            print(f'data is {data}')
            token = data[0]
            tick = token.get('symbol')
            liquidity = token.get('liquidity')
            fdv = token.get('fdv')
            native_transfers = transaction.get('nativeTransfers', [])
            amount = native_transfers[0].get('amount', 0) / 1e9 if native_transfers else 0
            fee_payer = transaction.get('feePayer')
            response =  requests.get(f"https://api.jup.ag/_datapi/v1/assets/search?query={ca}&limit=3")
            res = response.json()
            pro = res[0]['audit']['botHoldersPercentage']
            print(pro)
            print(f'{tick} {fdv} {amount} {liquidity} {token.get('id')} {ca}')

            if not tick or fdv is None or fdv <= 30000 or amount <= 0.025 or pro < 40 or liquidity is None or liquidity < 3000 or (fee_payer not in webhookwallets):
                continue

            conn = get_db()
            discard = False
            try:
                with conn.cursor() as cursor:
                    cursor.execute('SELECT 1 FROM port WHERE CA = %s', (ca,))
                    if cursor.fetchone():
                        continue

                    cursor.execute(
                        """
                        INSERT INTO port (Name, Initial, CA, BuyBal, Followed)
                        VALUES (%s, %s, %s, %s, %s)
                        """,
                        (tick, fdv, ca, -0.1, fee_payer),
                    )
                    cursor.execute('UPDATE bal SET Balance = Balance - %s', (0.1,))
                conn.commit()
                processed += 1
            except (psycopg2.OperationalError, psycopg2.InterfaceError):
                discard = True
                raise
            except Exception:
                try:
                    conn.rollback()
                except (psycopg2.OperationalError, psycopg2.InterfaceError):
                    discard = True
                    raise
                raise
            finally:
                return_db(conn, discard=discard)

    return jsonify({'received': True, 'processed': processed})

    
                
        

@app.route('/bot')
async def bot():
    loop = asyncio.get_event_loop()
    balance, items, (btc,eth,sol) = await asyncio.gather(
        loop.run_in_executor(None,getbal),
        loop.run_in_executor(None,getitems),
        loop.run_in_executor(None,fetch))
    cur = await loop.run_in_executor(None,partial(getprices,items))
    fdvs = [i["fdv"] for i in items]
    inc = [
    None if current is None
    else round(((current - initial) / initial) * 100, 2)
    for current, initial in zip(cur, fdvs)
]
    return jsonify({"items":[items,balance,eth,sol,btc,cur,fdvs,inc]})

@app.route('/api')
def api():
    d = fetch()
    return jsonify(d)

@app.route('/api/historicalbtc')
def histb():
    return historical_response("BTC")

@app.route('/api/historicaleth')
def histe():
    return historical_response("ETH")

@app.route('/api/historicalsol')
def hists():
    return historical_response("SOL")



    
