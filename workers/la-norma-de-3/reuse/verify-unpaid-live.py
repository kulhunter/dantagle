#!/usr/bin/env python3
"""Staff-only one unpaid production intent; never submits to hosted Flow."""
import http.cookiejar, json, os, re, sys
from html.parser import HTMLParser
from urllib.error import HTTPError
from urllib.parse import urlencode, urlsplit
from urllib.request import build_opener, HTTPCookieProcessor, HTTPRedirectHandler, Request
ORIGIN="https://dantagle.cl"
BASE=ORIGIN+"/la-norma-de-3/pago/"
FLOW_HOSTS={"www.flow.cl","flow.cl","web.flow.cl","api.flow.cl"}
class NoRedirect(HTTPRedirectHandler):
 def redirect_request(self,*_a,**_k):return None
class Links(HTMLParser):
 def __init__(self):super().__init__();self.items=[]
 def handle_starttag(self,tag,attrs):
  v=dict(attrs)
  if tag=="a" and "href" in v:self.items.append(v["href"])
def trusted(url):
 u=urlsplit(url)
 return u.scheme=="https" and u.hostname in FLOW_HOSTS and not any((u.port,u.username,u.password,u.fragment)) and bool(u.path.strip("/"))
def check(value):
 if not value:raise ValueError
def call(opener,req):
 try:return opener.open(req,timeout=18)
 except HTTPError as e:return e
def main():
 check(os.environ.get("N3_STAFF_UNPAID_TEST_APPROVED")=="1")
 token=os.environ["N3_STAFF_RAW_TOKEN"]; email=os.environ["N3_STAFF_TEST_EMAIL"]
 check(re.fullmatch(r"[A-Za-z0-9_-]{43}",token) and re.fullmatch(r"[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+",email))
 plain=build_opener(NoRedirect())
 jar=http.cookiejar.CookieJar()
 staff=build_opener(NoRedirect(),HTTPCookieProcessor(jar))
 check(json.load(call(plain,BASE+"disponibilidad"))=={"available":False,"amount":7990,"currency":"CLP"})
 headers={"Origin":ORIGIN,"Content-Type":"application/x-www-form-urlencoded"}
 body=urlencode({"email":email}).encode("ascii")
 check(call(plain,Request(BASE+"validacion",data=body,headers=headers)).status==404)
 response=call(staff,Request(BASE+"validacion",data=body,headers={**headers,"Authorization":"Bearer "+token}))
 check(response.status==200 and any(c.secure and c.has_nonstandard_attr("HttpOnly") for c in jar))
 doc=Links(); doc.feed(response.read(256000).decode("utf-8"))
 hosted=[x for x in doc.items if trusted(x)]
 check(len(hosted)==1)
 # Only verified HTTPS Flow-owned hosts; no auth, cookies, referrer, POST or payment data.
 url=hosted[0]
 for _ in range(5):
  check(trusted(url))
  with call(plain,Request(url,headers={"Accept":"text/html"})) as pay:
   if pay.status==200:
    check(pay.headers.get_content_type()=="text/html")
    break
   check(pay.status in (301,302,303,307,308))
   from urllib.parse import urljoin
   url=urljoin(url,pay.headers["Location"])
 else:raise ValueError
 check(call(staff,BASE+"aula/").status==401)
 check(call(staff,Request(BASE+"aula/lecciones/01.mp4",headers={"Range":"bytes=0-15"})).status==401)
 check(call(staff,BASE+"descarga").status==401)
 r=call(staff,BASE+"estado")
 check(r.status==200 and "Esperando confirmación" in r.read(256000).decode("utf-8"))
 check(json.load(call(plain,BASE+"disponibilidad"))=={"available":False,"amount":7990,"currency":"CLP"})
 print("Unpaid production intent and Flow-hosted checkout confirmed; aula, video, ZIP and public sale stayed closed. No payment submitted.")
if __name__=="__main__":
 try:main()
 except Exception:
  print("Unpaid validation failed; do not retry blindly or enable the public sale.",file=sys.stderr);sys.exit(1)
