#!/usr/bin/env python3
"""Prevail CRM — dependency-free Python/SQLite application."""
import argparse, csv, hashlib, hmac, io, json, os, re, secrets, sqlite3, sys, time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from urllib.parse import urlparse, parse_qs
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
import smtplib, ssl
from email.message import EmailMessage

ROOT = Path(__file__).resolve().parent
try: SYDNEY = ZoneInfo("Australia/Sydney")
except ZoneInfoNotFoundError:
    # Windows may lack the IANA tz database. Compute the current Sydney UTC offset.
    utc=datetime.now(timezone.utc)
    def transition(y,m):
        x=datetime(y,m,1,tzinfo=timezone.utc)
        return x+timedelta(days=(6-x.weekday())%7)-timedelta(hours=8)
    summer=utc<transition(utc.year,4) or utc>=transition(utc.year,10)
    SYDNEY=timezone(timedelta(hours=11 if summer else 10),"Australia/Sydney")
now = lambda: datetime.now(SYDNEY).isoformat(timespec="seconds")
today = lambda: datetime.now(SYDNEY).date().isoformat()
STAGES = ["New enquiry","Contacted","Intake sent","Intake completed","Consultation booked","Retained","Closed"]
SCHEMA = {
 "leads": {"name":"required","email":"email","phone":"text","source":"required","service":"required","status":STAGES,"priority":["Normal","High","Urgent"],"assigned":"text","next_followup":"date","notes":"text"},
 "contacts":{"name":"required","email":"email","phone":"text","type":["Prospective client","Client","Referral partner","Other"],"service":"text","notes":"text"},
 "calls":{"contact":"required","phone":"text","direction":["Outbound","Inbound"],"status":["Answered","No answer","Voicemail","Missed","Failed"],"date":"date","time":"text","duration":"number","next_followup":"date","notes":"text"},
 "conversations":{"contact":"required","channel":["Email","SMS","WhatsApp","Other"],"direction":["Outbound","Inbound"],"subject":"text","message":"required","date":"date","status":["Logged","Draft","Sent","Received"],"recipient":"email"},
 "intakes":{"contact":"required","service":"required","status":["Not sent","Sent","Completed","Needs review"],"sent_date":"date","completed_date":"date","notes":"text"},
 "appointments":{"contact":"required","service":"required","date":"date_required","time":"required","duration":"positive","status":["Scheduled","Confirmed","Completed","Cancelled","No show"],"fee":"number","location":"text","notes":"text"},
 "tasks":{"title":"required","contact":"text","date":"date_required","priority":["Normal","High","Urgent"],"status":["To do","In progress","Completed"],"assigned":"text","notes":"text"},
 "payments":{"contact":"required","description":"required","amount":"number_required","date":"date_required","status":["Pending","Paid","Refunded","Waived"],"method":["Bank transfer","Card","Cash","Other"],"reference":"text","notes":"text"},
 "matters":{"title":"required","contact":"required","reference":"text","service":"required","status":["Open","On hold","Closed"],"assigned":"text","date":"date","notes":"text"},
}
DEFAULTS={"leads":{"status":"New enquiry","priority":"Normal"},"contacts":{"type":"Prospective client"},"calls":{"direction":"Outbound","status":"No answer","duration":0},"conversations":{"channel":"Email","direction":"Outbound","status":"Logged"},"intakes":{"status":"Not sent"},"appointments":{"duration":30,"fee":99,"status":"Scheduled"},"tasks":{"priority":"Normal","status":"To do"},"payments":{"status":"Pending","amount":99,"method":"Bank transfer"},"matters":{"status":"Open"}}
CFG = {"firm":"Prevail Family Law","consultation_fee":99,"consultation_duration":30,"office_start":"08:30","office_end":"17:30","intake_url":"","booking_url":"","business_email":"","business_phone":"","timezone":"Australia/Sydney"}
DB = None
DEMO = False
SECURE = False
LOGIN_ATTEMPTS = {}

def connect():
    c=sqlite3.connect(DB, timeout=10)
    c.row_factory=sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON")
    return c

def password_hash(p, salt=None):
    salt=salt or secrets.token_hex(16)
    return salt+":"+hashlib.pbkdf2_hmac("sha256", p.encode(), bytes.fromhex(salt), 310000).hex()
def check_password(p,h):
    return hmac.compare_digest(password_hash(p,h.split(":")[0]),h)
def initialize():
    DB.parent.mkdir(parents=True,exist_ok=True)
    with connect() as c:
        c.executescript("""PRAGMA journal_mode=WAL;
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE COLLATE NOCASE NOT NULL,name TEXT NOT NULL,role TEXT NOT NULL,hash TEXT NOT NULL,active INTEGER NOT NULL DEFAULT 1);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,user_id INTEGER NOT NULL,csrf TEXT NOT NULL,expires INTEGER NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id));
        CREATE TABLE IF NOT EXISTS records(id INTEGER PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL,created TEXT NOT NULL,updated TEXT NOT NULL);
        CREATE INDEX IF NOT EXISTS kind_idx ON records(kind);
        CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,detail TEXT NOT NULL,created TEXT NOT NULL);
        """)
        for k,v in CFG.items(): c.execute("INSERT OR IGNORE INTO settings VALUES(?,?)",(k,json.dumps(v)))
        if not c.execute("SELECT 1 FROM users LIMIT 1").fetchone():
            email = "owner@prevail.demo" if DEMO else os.getenv("CRM_ADMIN_EMAIL")
            passwd = "PrevailDemo!2026" if DEMO else os.getenv("CRM_ADMIN_PASSWORD")
            if not email or not passwd or len(passwd)<12:
                raise SystemExit("First run: set CRM_ADMIN_EMAIL and CRM_ADMIN_PASSWORD (at least 12 characters), or run python app.py --demo.")
            if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+",email): raise SystemExit("Invalid admin email")
            c.execute("INSERT INTO users(email,name,role,hash) VALUES(?,?,?,?)",(email,"Melissa Gok" if DEMO else os.getenv("CRM_ADMIN_NAME","Administrator"),"Owner",password_hash(passwd)))
            if DEMO: seed(c)
    try: DB.chmod(0o600)
    except OSError: pass

def settings(c): return {r["key"]:json.loads(r["value"]) for r in c.execute("SELECT * FROM settings")}
def audit(c,user,action,detail): c.execute("INSERT INTO audit(actor,action,detail,created) VALUES(?,?,?,?)",(user,action,detail,now()))
def getrows(c,kind):
    return [dict(json.loads(r["data"]),id=r["id"],created=r["created"],updated=r["updated"]) for r in c.execute("SELECT * FROM records WHERE kind=? ORDER BY id DESC",(kind,))]
def insert(c,kind,data):
    cur=c.execute("INSERT INTO records(kind,data,created,updated) VALUES(?,?,?,?)",(kind,json.dumps(data,ensure_ascii=False),now(),now()))
    return cur.lastrowid
def capture_contact(c,lead):
    email=lead.get("email","").casefold()
    phone=re.sub(r"[^0-9]","",lead.get("phone",""))
    for r in getrows(c,"contacts"):
        if email and r.get("email","").casefold()==email or phone and re.sub(r"[^0-9]","",r.get("phone",""))==phone:
            return
    insert(c,"contacts",{"name":lead["name"],"email":lead.get("email",""),"phone":lead.get("phone",""),"type":"Prospective client","service":lead["service"],"notes":""})

def seed(c):
    names=["Alex Morgan","Jordan Lee","Taylor Bennett","Casey Wilson","Riley Chen","Sam Patel","Avery Brooks","Jamie Reed"]
    services=["Divorce & separation","Parenting & children","Property settlement","Spousal maintenance","Parenting & children","Divorce & separation","Property settlement","Family law advice"]
    sources=["Google Ads","Website","Referral","Facebook","Google Ads","Website","Referral","Organic search"]
    stages=[0,1,2,3,4,0,5,1]
    for i,n in enumerate(names):
        email=n.lower().replace(" ",".")+"@example.test"
        row={"name":n,"email":email,"phone":"","source":sources[i],"service":services[i],"status":STAGES[stages[i]],"priority":"High" if i in [0,2] else "Normal","assigned":"Melissa Gok","next_followup":(datetime.now(SYDNEY).date()+timedelta(days=i%4)).isoformat(),"notes":"Fictional demonstration record. Replace with authorised data only."}
        insert(c,"leads",row)
        insert(c,"contacts",{"name":n,"email":email,"phone":"","type":"Client" if i==6 else "Prospective client","service":services[i],"notes":"Demo contact."})
    for i in [2,3,4]:
        insert(c,"intakes",{"contact":names[i],"service":services[i],"status":"Sent" if i==2 else "Completed","sent_date":today(),"completed_date":"" if i==2 else today(),"notes":"Example intake tracking."})
    for i in [0,1,2]:
        insert(c,"calls",{"contact":names[i],"phone":"","direction":"Outbound","status":["Voicemail","Answered","No answer"][i],"date":today(),"time":["09:00","10:15","11:00"][i],"duration":[1,4,0][i],"next_followup":today(),"notes":"Demo call log."})
    for i in [1,2]:
        insert(c,"conversations",{"contact":names[i],"channel":"Email","direction":"Outbound","subject":"Intake form follow-up","message":"Example follow-up recorded for demo purposes.","date":today(),"status":"Logged","recipient":""})
    for i in [0,2,3]:
        insert(c,"tasks",{"title":["Follow up new enquiry","Review appointment availability","Confirm intake received","Review completed intake"][i],"contact":names[i],"date":(datetime.now(SYDNEY).date()+timedelta(days=i//2)).isoformat(),"status":"To do","priority":"High" if i==0 else "Normal","assigned":"Melissa Gok","notes":""})
    nextday=datetime.now(SYDNEY).date()+timedelta(days=1)
    while nextday.weekday()>=5: nextday+=timedelta(days=1)
    insert(c,"appointments",{"contact":names[4],"service":services[4],"date":nextday.isoformat(),"time":"10:00","duration":30,"status":"Confirmed","fee":99,"location":"Online","notes":"Demo appointment."})
    insert(c,"payments",{"contact":names[4],"description":"Initial consultation","amount":99,"date":today(),"status":"Paid","method":"Bank transfer","reference":"DEMO-001","notes":""})
    insert(c,"matters",{"title":"Example property settlement","contact":names[6],"reference":"DEMO-0001","service":services[6],"status":"Open","assigned":"Melissa Gok","date":today(),"notes":"Fictional demo matter."})

def clean(kind,p):
    if not isinstance(p,dict): raise ValueError("Expected an object.")
    out={}
    for key,rule in SCHEMA[kind].items():
        v=p.get(key,DEFAULTS.get(kind,{}).get(key,""))
        if isinstance(rule,list):
            if v not in rule: raise ValueError("Invalid "+key.replace("_"," "))
            out[key]=v; continue
        if rule in ("number","number_required","positive"):
            if v in ("",None) and rule=="number_required": raise ValueError(key+" is required")
            try: value=float(v or 0)
            except (ValueError,TypeError): raise ValueError("Invalid "+key)
            if not 0<=value<=10000000 or rule=="positive" and value<=0: raise ValueError("Invalid "+key)
            out[key]=value; continue
        if not isinstance(v,str): raise ValueError("Invalid "+key)
        v=v.strip()
        if len(v)>15000: raise ValueError(key+" is too long")
        if rule in ("required","date_required") and not v: raise ValueError(key.replace("_"," ").title()+" is required")
        if rule=="email" and v and not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+",v): raise ValueError("Invalid email address")
        if rule.startswith("date") and v:
            try: datetime.strptime(v,"%Y-%m-%d")
            except ValueError: raise ValueError("Invalid date")
        out[key]=v
    return out

def validate_record(c,kind,p,rid=None):
    if kind=="conversations":
        if p["status"]=="Sent": raise ValueError("Use the explicit SMTP send action, or log a historical message as Logged.")
    if kind=="appointments" and p["status"] not in ["Cancelled","No show","Completed"]:
        try: start=datetime.strptime(p["date"]+" "+p["time"],"%Y-%m-%d %H:%M")
        except ValueError: raise ValueError("Invalid appointment time")
        end=start+timedelta(minutes=p["duration"])
        cfg=settings(c)
        if start.weekday()>=5: raise ValueError("Consultations are scheduled Monday to Friday.")
        if start.strftime("%H:%M")<cfg["office_start"] or end.strftime("%H:%M")>cfg["office_end"] or start.date()!=end.date():
            raise ValueError("Appointment must be within business hours.")
        for a in getrows(c,"appointments"):
            if a["id"]==rid or a["date"]!=p["date"] or a["status"] in ["Cancelled","No show","Completed"]: continue
            astart=datetime.strptime(a["date"]+" "+a["time"],"%Y-%m-%d %H:%M")
            if start<astart+timedelta(minutes=a["duration"]) and end>astart: raise ValueError("This time overlaps with an existing consultation.")

def send_email(p):
    host=os.getenv("CRM_SMTP_HOST"); sender=os.getenv("CRM_SMTP_FROM")
    if not host or not sender: raise ValueError("SMTP is not configured on the server.")
    if not p["recipient"]: raise ValueError("A recipient email is required.")
    msg=EmailMessage(); msg["From"]=sender; msg["To"]=p["recipient"]; msg["Subject"]=p["subject"] or "Prevail Family Law"; msg.set_content(p["message"])
    port=int(os.getenv("CRM_SMTP_PORT","465")); context=ssl.create_default_context()
    if port==465: client=smtplib.SMTP_SSL(host,port,timeout=20,context=context)
    else:
        client=smtplib.SMTP(host,port,timeout=20); client.ehlo(); client.starttls(context=context); client.ehlo()
    with client:
        if os.getenv("CRM_SMTP_USER"): client.login(os.environ["CRM_SMTP_USER"],os.getenv("CRM_SMTP_PASSWORD",""))
        client.send_message(msg)

class Handler(BaseHTTPRequestHandler):
    server_version="PrevailCRM/1.0"
    def log_message(self,fmt,*args):
        # Avoid logging request URLs or sensitive client information.
        sys.stderr.write("%s %s\n"%(self.command, str(args[1]) if len(args)>1 else ""))
    def respond(self,data,status=200,headers=None):
        body=json.dumps(data,ensure_ascii=False).encode()
        self.send_response(status); self.base_headers("application/json; charset=utf-8")
        if headers:
            for k,v in headers.items(): self.send_header(k,v)
        self.send_header("Content-Length",str(len(body))); self.end_headers(); self.wfile.write(body)
    def base_headers(self,content):
        self.send_header("Content-Type",content); self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff"); self.send_header("X-Frame-Options","DENY")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
    def body(self):
        n=int(self.headers.get("Content-Length",0))
        if n>1000000: raise ValueError("Request too large")
        return json.loads(self.rfile.read(n) or b"{}")
    def session(self,c):
        cookie=SimpleCookie(); cookie.load(self.headers.get("Cookie",""))
        token=cookie.get("prevail_session")
        if not token: return None
        return c.execute("SELECT u.id,u.email,u.name,u.role,s.csrf,s.token FROM sessions s JOIN users u ON s.user_id=u.id WHERE s.token=? AND s.expires>? AND u.active=1",(hashlib.sha256(token.value.encode()).hexdigest(),int(time.time()))).fetchone()
    def cookie(self,token,maxage):
        return f"prevail_session={token}; Path=/; HttpOnly; SameSite=Strict; Max-Age={maxage}"+("; Secure" if SECURE else "")
    def do_GET(self): self.route("GET")
    def do_POST(self): self.route("POST")
    def do_PUT(self): self.route("PUT")
    def do_DELETE(self): self.route("DELETE")
    def route(self,method):
      try:
        path=urlparse(self.path).path
        if method=="GET" and path in ["/","/app.js","/styles.css"]:
            f=ROOT/"static"/({"/":"index.html","/app.js":"app.js","/styles.css":"styles.css"}[path]); content=f.read_bytes()
            self.send_response(200); self.base_headers({"html":"text/html; charset=utf-8","js":"text/javascript; charset=utf-8","css":"text/css; charset=utf-8"}[f.suffix[1:]])
            self.send_header("Content-Length",str(len(content))); self.end_headers(); self.wfile.write(content); return
        if not path.startswith("/api/"): return self.respond({"error":"Not found"},404)
        with connect() as c:
            if path=="/api/login" and method=="POST":
                p=self.body(); email=str(p.get("email",""))[:300].lower(); password=str(p.get("password",""))[:1024]
                key=self.client_address[0]; t=time.time(); recent=[x for x in LOGIN_ATTEMPTS.get(key,[]) if t-x<300]
                if len(recent)>=8: return self.respond({"error":"Too many attempts. Try again in five minutes."},429)
                LOGIN_ATTEMPTS[key]=recent+[t]
                u=c.execute("SELECT * FROM users WHERE email=? AND active=1",(email,)).fetchone()
                if not u or not check_password(password,u["hash"]): return self.respond({"error":"Incorrect email or password."},401)
                LOGIN_ATTEMPTS.pop(key,None); token=secrets.token_urlsafe(32); csrf=secrets.token_urlsafe(32)
                c.execute("DELETE FROM sessions WHERE expires<=?",(int(time.time()),))
                c.execute("INSERT INTO sessions VALUES(?,?,?,?)",(hashlib.sha256(token.encode()).hexdigest(),u["id"],csrf,int(time.time())+43200))
                audit(c,u["email"],"Login","Successful sign-in"); c.commit()
                return self.respond({"ok":True},headers={"Set-Cookie":self.cookie(token,43200)})
            if path=="/api/public-config" and method=="GET": return self.respond({"demo":DEMO})
            if path=="/api/webhooks/lead" and method=="POST":
                secret=os.getenv("CRM_WEBHOOK_SECRET","")
                if len(secret)<24 or not hmac.compare_digest(self.headers.get("Authorization",""),"Bearer "+secret): return self.respond({"error":"Unauthorized"},401)
                p=clean("leads",self.body()); rid=insert(c,"leads",p); capture_contact(c,p); audit(c,"integration","Created lead",f"leads #{rid}"); c.commit()
                return self.respond({"id":rid},201)
            u=self.session(c)
            if not u: return self.respond({"error":"Please sign in."},401)
            if method!="GET" and not hmac.compare_digest(self.headers.get("X-CSRF-Token",""),u["csrf"]): return self.respond({"error":"Invalid session token"},403)
            if path=="/api/logout" and method=="POST":
                c.execute("DELETE FROM sessions WHERE token=?",(u["token"],)); c.commit()
                return self.respond({"ok":True},headers={"Set-Cookie":self.cookie("",0)})
            if path=="/api/state" and method=="GET":
                result={k:getrows(c,k) for k in SCHEMA}
                result.update(user={k:u[k] for k in ["id","name","email","role"]},csrf=u["csrf"],settings=settings(c),smtp=bool(os.getenv("CRM_SMTP_HOST") and os.getenv("CRM_SMTP_FROM")),webhook=bool(len(os.getenv("CRM_WEBHOOK_SECRET",""))>=24),demo=DEMO)
                if u["role"]=="Owner":
                    result["users"]=[dict(r) for r in c.execute("SELECT id,name,email,role,active FROM users ORDER BY id")]
                    result["audit"]=[dict(r) for r in c.execute("SELECT * FROM audit ORDER BY id DESC LIMIT 100")]
                return self.respond(result)
            if path=="/api/settings" and method=="PUT":
                if u["role"]!="Owner": return self.respond({"error":"Owner access required"},403)
                p=self.body()
                for k,v in p.items():
                    if k not in CFG or k=="timezone": continue
                    if k in ["consultation_fee","consultation_duration"]:
                        v=float(v)
                        if not 0<=v<=100000 or k=="consultation_duration" and not 1<=v<=480: raise ValueError("Invalid setting")
                    elif not isinstance(v,str) or len(v)>2000: raise ValueError("Invalid setting")
                    if k.endswith("_url") and v and urlparse(v).scheme!="https": raise ValueError("Please use an HTTPS URL.")
                    if k in ["office_start","office_end"]: datetime.strptime(v,"%H:%M")
                    c.execute("INSERT OR REPLACE INTO settings VALUES(?,?)",(k,json.dumps(v)))
                cfg=settings(c)
                if cfg["office_start"]>=cfg["office_end"]: raise ValueError("Opening time must be before closing time")
                audit(c,u["email"],"Updated settings","Firm configuration"); c.commit(); return self.respond({"ok":True})
            if path=="/api/users" and method=="POST":
                if u["role"]!="Owner": return self.respond({"error":"Owner access required"},403)
                p=self.body()
                if not p.get("name") or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+",p.get("email","")) or p.get("role") not in ["Owner","Solicitor","Staff"] or len(p.get("password",""))<12: raise ValueError("Enter a valid email, role and password of at least 12 characters.")
                c.execute("INSERT INTO users(email,name,role,hash) VALUES(?,?,?,?)",(p["email"],p["name"],p["role"],password_hash(p["password"])))
                audit(c,u["email"],"Created user",p["email"]); c.commit(); return self.respond({"ok":True},201)
            if path.startswith("/api/users/") and method=="PUT":
                if u["role"]!="Owner": return self.respond({"error":"Owner access required"},403)
                rid=int(path.split("/")[-1]); p=self.body()
                if rid==u["id"]: raise ValueError("You cannot disable your own account.")
                c.execute("UPDATE users SET active=? WHERE id=?",(int(bool(p.get("active"))),rid)); c.execute("DELETE FROM sessions WHERE user_id=?",(rid,)); audit(c,u["email"],"Updated user",f"User #{rid}"); c.commit(); return self.respond({"ok":True})
            if path=="/api/password" and method=="POST":
                p=self.body(); current=c.execute("SELECT hash FROM users WHERE id=?",(u["id"],)).fetchone()
                if not check_password(p.get("current",""),current["hash"]) or len(p.get("password",""))<12: raise ValueError("Current password must match and new password must be at least 12 characters.")
                c.execute("UPDATE users SET hash=? WHERE id=?",(password_hash(p["password"]),u["id"])); c.execute("DELETE FROM sessions WHERE user_id=? AND token<>?",(u["id"],u["token"])); audit(c,u["email"],"Changed password","Account security"); c.commit(); return self.respond({"ok":True})
            if path=="/api/send-email" and method=="POST":
                if DEMO: raise ValueError("Email sending is disabled in demo mode.")
                p=clean("conversations",self.body()); p.update(channel="Email",direction="Outbound",status="Sent",date=today())
                send_email(p); rid=insert(c,"conversations",p); audit(c,u["email"],"Sent email",f"conversations #{rid}"); c.commit(); return self.respond({"id":rid},201)
            parts=path.split("/")
            if len(parts) in [4,5] and parts[2]=="records" and parts[3] in SCHEMA:
                kind=parts[3]; rid=int(parts[4]) if len(parts)==5 else None
                if method=="POST" and rid is None:
                    p=clean(kind,self.body()); c.execute("BEGIN IMMEDIATE"); validate_record(c,kind,p); rid=insert(c,kind,p)
                    if kind=="leads": capture_contact(c,p)
                    audit(c,u["email"],"Created",f"{kind} #{rid}"); c.commit(); return self.respond({"id":rid},201)
                if method=="PUT" and rid:
                    p=clean(kind,self.body()); c.execute("BEGIN IMMEDIATE")
                    existing=c.execute("SELECT data FROM records WHERE kind=? AND id=?",(kind,rid)).fetchone()
                    if not existing: return self.respond({"error":"Record not found"},404)
                    if kind=="conversations" and json.loads(existing["data"]).get("status")=="Sent": raise ValueError("Sent email history cannot be edited.")
                    validate_record(c,kind,p,rid); c.execute("UPDATE records SET data=?,updated=? WHERE kind=? AND id=?",(json.dumps(p,ensure_ascii=False),now(),kind,rid)); audit(c,u["email"],"Updated",f"{kind} #{rid}"); c.commit(); return self.respond({"id":rid})
                if method=="DELETE" and rid:
                    if u["role"]!="Owner": return self.respond({"error":"Only owners can delete records."},403)
                    c.execute("DELETE FROM records WHERE kind=? AND id=?",(kind,rid)); audit(c,u["email"],"Deleted",f"{kind} #{rid}"); c.commit(); return self.respond({"ok":True})
            return self.respond({"error":"Not found"},404)
      except (ValueError,TypeError,KeyError,OverflowError,json.JSONDecodeError) as e:
        return self.respond({"error":str(e)[:300] or "Invalid input"},400)
      except sqlite3.IntegrityError: return self.respond({"error":"A record or account with these details already exists."},409)
      except (smtplib.SMTPException,OSError) as e:
        return self.respond({"error":"The operation could not be completed. Check your server or SMTP configuration."},502)
      except Exception as e:
        sys.stderr.write("Internal error: "+type(e).__name__+"\n"); return self.respond({"error":"Unexpected server error."},500)

if __name__=="__main__":
    parser=argparse.ArgumentParser(); parser.add_argument("--demo",action="store_true"); parser.add_argument("--host",default="127.0.0.1"); parser.add_argument("--port",type=int,default=8080); parser.add_argument("--db"); args=parser.parse_args()
    DEMO=args.demo; SECURE=os.getenv("CRM_SECURE_COOKIE")=="1"
    DB=Path(args.db or (ROOT/"data"/("demo.sqlite3" if DEMO else "crm.sqlite3"))).resolve()
    if DEMO and args.host not in ("127.0.0.1","localhost","::1"): raise SystemExit("Demo server must stay on loopback.")
    initialize(); print(f"Prevail CRM running at http://{args.host}:{args.port}",flush=True)
    if DEMO: print("Demo login: owner@prevail.demo / PrevailDemo!2026",flush=True)
    ThreadingHTTPServer((args.host,args.port),Handler).serve_forever()
