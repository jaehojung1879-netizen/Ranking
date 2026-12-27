"""Collect employee disclosures for review. No key or full request URL is logged."""
import json, os, re, sys
from urllib.parse import urlencode
from urllib.request import urlopen

def employees(code, year, key, fetch=urlopen):
    if not re.fullmatch(r'[0-9]{8}', code) or not re.fullmatch(r'20[0-9]{2}', year):
        raise ValueError('법인 고유번호 8자리 및 사업연도 4자리 필요')
    query = urlencode(dict(crtfc_key=key, corp_code=code, bsns_year=year, reprt_code='11011'))
    with fetch('https://opendart.fss.or.kr/api/empSttus.json?' + query, timeout=20) as res:
        data = json.load(res)
    if data.get('status') != '000' or not data.get('list'):
        raise ValueError('공시 조회 실패')
    fields = 'corp_code corp_name rcept_no fo_bbm sexdstn sm avrg_cnwk_sdytrn fyer_salary_totamt jan_salary_am'.split()
    rows = [{k: r.get(k) for k in fields} for r in data['list']]
    if any(r['corp_code'] != code for r in rows):
        raise ValueError('회사 불일치')
    return dict(year=year, report='11011', review_required=True, rows=rows)

if __name__ == '__main__':
    if len(sys.argv)<3 or not os.getenv('DART_API_KEY'):
        sys.exit('DART_API_KEY 환경변수 설정 후 python3 dart.py 연도 법인고유번호 ...')
    try:
        result = [employees(code, sys.argv[1], os.environ['DART_API_KEY']) for code in dict.fromkeys(sys.argv[2:])]
    except Exception:
        sys.exit('수집 중단. 인증, 네트워크, 법인번호와 공시 여부를 확인하세요.')
    print(json.dumps(result, ensure_ascii=False, indent=2))
