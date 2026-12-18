"""Integration tests. Run: python tests/test_api.py"""
import unittest, tempfile, pathlib, subprocess, sys, time, json, urllib.request, urllib.error, http.cookiejar, socket, os
from datetime import datetime, timedelta
ROOT=pathlib.Path(__file__).resolve().parents[1]

class CRMTest(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
    cls.tmp=tempfile.TemporaryDirectory()
    with socket.socket() as s:
        s.bind(("127.0.0.1",0)); cls.port=s.getsockname()[1]
    cls.base=f"http://127.0.0.1:{cls.port}"
    cls.server=subprocess.Popen([sys.executable,str(ROOT/"app.py"),"--demo","--port",str(cls.port),"--db",str(pathlib.Path(cls.tmp.name)/"test.db")],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,env={**os.environ,"CRM_WEBHOOK_SECRET":"test-secret-1234567890-abcd"})
    for _ in range(60):
        try:
            urllib.request.urlopen(cls.base+"/api/public-config",timeout=1).close();break
        except OSError: time.sleep(.1)
    cls.client=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    cls.csrf=""
 @classmethod
 def tearDownClass(cls):
    cls.server.terminate();cls.server.wait(timeout=5);cls.tmp.cleanup()
 def req(self,path,method="GET",data=None,code=200,client=None,headers=None):
    client=client or self.client
    req=urllib.request.Request(self.base+"/api/"+path,data=None if data is None else json.dumps(data).encode(),method=method,headers={"Content-Type":"application/json","X-CSRF-Token":self.csrf,**(headers or {})})
    try:
        with client.open(req,timeout=10) as res:
            self.assertEqual(res.status,code);return json.loads(res.read())
    except urllib.error.HTTPError as e:
        self.assertEqual(e.code,code,(path,e.read().decode()));return {}
 def test_end_to_end(self):
    self.req("state",code=401)
    self.req("login","POST",{"email":"owner@prevail.demo","password":"wrong"},401)
    self.req("login","POST",{"email":"owner@prevail.demo","password":"PrevailDemo!2026"})
    s=self.req("state");self.csrf=s["csrf"];self.assertEqual(s["user"]["role"],"Owner")
    for path in ["/","/styles.css","/app.js"]:
        with self.client.open(self.base+path) as r: self.assertEqual(r.status,200);self.assertTrue(r.read())
    date=(datetime.now().date()+timedelta(days=10))
    while date.weekday()>=5:date+=timedelta(days=1)
    day=date.isoformat()
    records={
     "leads":{"name":"Integration Test","email":"it@example.test","source":"Website","service":"Family law advice","status":"New enquiry","priority":"Normal"},
     "contacts":{"name":"Separate Contact","email":"separate@example.test","type":"Prospective client"},
     "calls":{"contact":"Integration Test","direction":"Outbound","status":"Answered","date":day,"duration":3},
     "conversations":{"contact":"Integration Test","channel":"Email","direction":"Outbound","subject":"Test","message":"Test content","status":"Logged","date":day},
     "intakes":{"contact":"Integration Test","service":"Family law advice","status":"Sent","sent_date":day},
     "appointments":{"contact":"Integration Test","service":"Family law advice","date":day,"time":"14:00","duration":30,"status":"Scheduled","fee":99},
     "tasks":{"title":"Callback","contact":"Integration Test","date":day,"priority":"High","status":"To do"},
     "payments":{"contact":"Integration Test","description":"Consultation","amount":99,"date":day,"status":"Paid","method":"Bank transfer"},
     "matters":{"title":"Demo matter","contact":"Integration Test","service":"Family law advice","status":"Open"}
    }
    ids={}
    for kind,data in records.items():
        ids[kind]=self.req("records/"+kind,"POST",data,201)["id"]
        self.assertTrue(any(x["id"]==ids[kind] for x in self.req("state")[kind]))
    s=self.req("state");self.assertTrue(any(c["email"]=="it@example.test" for c in s["contacts"]))
    self.req("records/leads/"+str(ids["leads"]),"PUT",{**records["leads"],"status":"Contacted"})
    self.req("records/appointments","POST",{**records["appointments"],"time":"14:15"},400)
    self.req("records/appointments","POST",{**records["appointments"],"time":"22:00"},400)
    self.req("records/tasks/"+str(ids["tasks"]),"PUT",{**records["tasks"],"status":"Completed"})
    self.req("records/leads","POST",records["leads"],403,headers={"X-CSRF-Token":"incorrect"})
    self.req("webhooks/lead","POST",records["leads"],401)
    self.req("webhooks/lead","POST",{**records["leads"],"name":"Webhook Example"},201,headers={"Authorization":"Bearer test-secret-1234567890-abcd"})
    self.req("users","POST",{"name":"Staff","email":"staff@example.test","role":"Staff","password":"TestStaff!2026"},201)
    staff=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    self.req("login","POST",{"email":"staff@example.test","password":"TestStaff!2026"},client=staff)
    ss=self.req("state",client=staff);self.assertNotIn("users",ss)
    self.req("settings","PUT",{"firm":"Unauthorized"},403,client=staff,headers={"X-CSRF-Token":ss["csrf"]})
    self.req("records/leads/"+str(ids["leads"]),"DELETE",code=403,client=staff,headers={"X-CSRF-Token":ss["csrf"]})
    for k,i in ids.items():self.req("records/"+k+"/"+str(i),"DELETE")
    self.assertGreater(len(self.req("state")["audit"]),10)
    self.req("logout","POST",{})
    self.req("state",code=401)
if __name__=="__main__":unittest.main(verbosity=2)
