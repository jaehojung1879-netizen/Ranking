"""Read only. Never print URLs, credentials, error bodies or raw rows."""
import json, os, re, statistics, sys
from urllib.error import HTTPError
from urllib.parse import urlencode, unquote
from urllib.request import build_opener, HTTPRedirectHandler
from xml.etree import ElementTree as ET

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None

def read(endpoint, **params):
    with build_opener(NoRedirect()).open(endpoint+'?'+urlencode(params), timeout=16) as r:
        return r.read()

def status(x):
    return str(x) if re.fullmatch('[0-9]{1,4}',str(x)) else 'unknown'

def dart(key):
    obj=json.loads(read('https://opendart.fss.or.kr/api/empSttus.json',
        crtfc_key=key,corp_code='00126380',bsns_year='2025',reprt_code='11011'))
    rows=obj.get('list',[])
    count=sum(bool(re.search('[0-9]',str(r.get('jan_salary_am')))) for r in rows if r.get('corp_code')=='00126380')
    for row in rows:
        values=[str(row.get(k,'')).replace(',','').strip() for k in ('sm','jan_salary_am','fyer_salary_totamt','rcept_no')]
        if all(re.fullmatch('[0-9]{1,17}',v) for v in values):
            print('CHECK STAFF', *values)
    return obj.get('status')=='000' and count>0, 'status='+status(obj.get('status'))+' salary_rows='+str(count)

def kosis(key):
    obj=json.loads(read('https://kosis.kr/openapi/statisticsList.do',
        apiKey=key,method='getList',vwCd='MT_ZTITLE',parentListId='A',format='json',jsonVD='Y'))
    if isinstance(obj,dict): return False,'error='+status(obj.get('err'))
    count=sum(bool(row.get('LIST_ID') or row.get('TBL_ID')) for row in obj)
    return count>0,'catalog_entries='+str(count)

def housing(key,code,detail=False):
    prices=[]
    total=None
    count=0
    for page in range(1,21):
        svc='RTMSDataSvcAptTrade'+('Dev' if detail else '')
        raw=read('https://apis.data.go.kr/1613000/'+svc+'/get'+svc,
            serviceKey=key,LAWD_CD=code,DEAL_YMD='202509',numOfRows=1000,pageNo=page)
        root=ET.fromstring(raw)
        rc=root.findtext('.//resultCode') or root.findtext('.//returnReasonCode')
        if rc not in ('000','00','0'): return False,'error='+status(rc)
        n=int(root.findtext('.//totalCount'))
        if total is not None and total!=n: return False,'changed-total'
        total=n
        rows=root.findall('.//item')
        if not rows or int(root.findtext('.//pageNo'))!=page: return False,'empty-or-incomplete'
        for r in rows:
            if r.findtext('sggCd','').strip()!=code or int(r.findtext('dealYear'))!=2025 or int(r.findtext('dealMonth'))!=9:
                return False,'wrong-scope'
            if any(r.findtext(k,'').strip() for k in ['cdealDay','cdealType']): continue
            if 84<=float(r.findtext('excluUseAr'))<85:
                prices.append(int(r.findtext('dealAmount').replace(',','')))
        count+=len(rows)
        if count>=total: break
    if count!=total: return False,'page-limit'
    return True, 'rows=%d valid84=%d median_manwon=%s'%(total,len(prices),statistics.median(prices) if len(prices)>=10 else 'suppressed')

def run(name,fn,label):
    key=unquote(os.getenv(name,'').strip())
    ok=False
    try:
        ok,msg=fn(key) if key else (False,'missing-secret')
    except HTTPError as e:
        msg='HTTP '+status(e.code)
        body=e.read(4096).decode('utf8','ignore').upper()
        for reason in ('SERVICE_ACCESS_DENIED','SERVICE_KEY_IS_NOT_REGISTERED','UNREGISTERED_IP','LIMITED_NUMBER','FORBIDDEN','NOT REGISTERED','ACCESS DENIED'):
            if reason in body:
                msg+=' '+reason
                break
    except Exception as e: msg=type(e).__name__
    print('CHECK',label,'PASS' if ok else 'FAIL',msg,flush=True)
    return ok

if __name__=='__main__':
    checks=[run('DART',dart,'DART'),run('KOSIS',kosis,'KOSIS')]
    detail=True
    for code in ['11740','11710','11680']:
        ok=run("DATA_GO",lambda key:housing(key,code,detail),"DETAIL-"+code)
        if not ok:
            import time
            time.sleep(3)
            ok=run("DATA_GO",lambda key:housing(key,code,True),"RETRY-"+code)
            if not ok: ok=run("DATA_GO",lambda key:housing(key,code),"APT-"+code)
        checks.append(ok)
    sys.exit(0 if all(checks) else 1)
