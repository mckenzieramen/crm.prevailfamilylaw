/* D1 schema and helper queries. All SQL inputs use bound parameters. */
const t=(alias,key)=>`json_extract(${alias}.data,'$.${key}')`;
const minutes=(alias)=>`(CAST(substr(${t(alias,"time")},1,2) AS INTEGER)*60 + CAST(substr(${t(alias,"time")},4,2) AS INTEGER))`;
const active=(alias)=>`${alias}.kind='appointments' AND ${t(alias,"status")} IN ('Scheduled','Confirmed')`;
const clash=(op)=>`CREATE TRIGGER IF NOT EXISTS appointment_overlap_${op.toLowerCase()} BEFORE ${op} ON records
WHEN ${active("NEW")} AND EXISTS (
 SELECT 1 FROM records AS oldrow WHERE ${active("oldrow")} ${op==="UPDATE"?"AND oldrow.id <> NEW.id":""}
 AND ${t("oldrow","date")} = ${t("NEW","date")}
 AND ${minutes("NEW")} < ${minutes("oldrow")} + CAST(${t("oldrow","duration")} AS INTEGER)
 AND ${minutes("oldrow")} < ${minutes("NEW")} + CAST(${t("NEW","duration")} AS INTEGER)
)
BEGIN SELECT RAISE(ABORT,'appointment_overlap'); END`;
export const DDL=[
 "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('Owner','Solicitor','Staff')), hash TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1)",
 "CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY,user_id INTEGER NOT NULL,csrf TEXT NOT NULL,expires INTEGER NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE)",
 "CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires)",
 "CREATE TABLE IF NOT EXISTS firebase_identities (user_id INTEGER NOT NULL UNIQUE,uid TEXT NOT NULL UNIQUE,email TEXT NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE)",
 "CREATE TABLE IF NOT EXISTS firebase_sessions (token TEXT PRIMARY KEY,user_id INTEGER NOT NULL,csrf TEXT NOT NULL,expires INTEGER NOT NULL,FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE)",
 "CREATE INDEX IF NOT EXISTS firebase_sessions_expiry ON firebase_sessions(expires)",
 "CREATE TABLE IF NOT EXISTS records (id INTEGER PRIMARY KEY,kind TEXT NOT NULL,data TEXT NOT NULL CHECK(json_valid(data)),created TEXT NOT NULL,updated TEXT NOT NULL)",
 "CREATE INDEX IF NOT EXISTS kind_idx ON records(kind,id)",
 "CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY,value TEXT NOT NULL CHECK(json_valid(value)))",
 "CREATE TABLE IF NOT EXISTS audit (id INTEGER PRIMARY KEY,actor TEXT NOT NULL,action TEXT NOT NULL,detail TEXT NOT NULL,created TEXT NOT NULL)",
 "CREATE TABLE IF NOT EXISTS login_attempts (ip_hash TEXT PRIMARY KEY,window_start INTEGER NOT NULL,attempts INTEGER NOT NULL)",
 clash("INSERT"),clash("UPDATE")
];
let initialized=false;
export async function ensure(db){
 if(initialized)return;
 await db.batch(DDL.map(sql=>db.prepare(sql)));
 initialized=true;
}
export const statement=(db,sql,...params)=>db.prepare(sql).bind(...params);
export async function first(db,sql,...params){return statement(db,sql,...params).first()}
export async function rows(db,sql,...params){return (await statement(db,sql,...params).all()).results||[]}
export async function run(db,sql,...params){return statement(db,sql,...params).run()}
