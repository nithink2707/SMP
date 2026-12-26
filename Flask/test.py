# import requests
# import json
# test

# url = 'https://pro-api.coinmarketcap.com/v1/cryptocurrency/quotes/latest'
# parameters = {
#   'symbol': 'ETH,SOL,BTC',
#   'convert': 'USD'
# }

# res = requests.get(url, params=parameters,headers={'X-CMC_PRO_API_KEY': "18cc6530935245e48a2327569ff067f9"})
# data = res.json()
# for i in data['data']:
#     print(f' {i} : {round(data['data'][i]['quote']['USD']['price'],1)}')

# import json

# f= open('balance.json','w')

# json.dump({'bal':1},f)

# f.close()

# f = open('balance.json','r')

# read = json.load(f)
# print(read['bal'])
# import requests

# response = requests.get(f'https://api.dexscreener.com/tokens/v1/solana/7GPGqsfVK1gG88GuVEetrsVyDiikABTsj9B9aHEHpump',headers={"Accept":"*/*"})
# data = list(response.json())
# print(data[0]["fdv"])
# import requests
# webhook_id = "f5039e65-ba80-40d1-8b1d-b19c80f985e1"
# response = requests.get(
#     f"https://mainnet.helius-rpc.com/v0/webhooks/{webhook_id}",
#     params={"api-key": "2f1a22fb-4934-4a1e-9731-4a629530e5db"},
#     timeout=10,
# )
# response.raise_for_status()
# webhookwallets = response.json().get("accountAddresses")
# print(response.json())
# print(webhookwallets)

import requests
response =  requests.get("https://api.jup.ag/_datapi/v1/assets/search?query=9cRCn9rGT8V2imeM2BaKs13yhMEais3ruM3rPvTGpump&limit=3")
res = response.json()
print(res[0]['audit']['botHoldersPercentage'])




