import {cp, mkdir, rm} from "node:fs/promises";
await rm("dist",{recursive:true,force:true});
await mkdir("dist",{recursive:true});
await cp("static","dist",{recursive:true});
console.log("Cloudflare Pages assets ready in dist/");
