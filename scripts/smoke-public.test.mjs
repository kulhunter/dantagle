import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { smoke, exitStatus, originOnly } from './smoke-public.mjs';

test('strict HTTPS rejects plain non-loopback or embedded secrets',()=>{
  assert.throws(()=>originOnly('http://example.test',true));
  assert.throws(()=>originOnly('http://localhost:8123'));
  assert.throws(()=>originOnly('https://user:pass@example.test'));
  assert.throws(()=>originOnly('https://example.test/?token=hidden'));
  assert.equal(originOnly('http://127.0.0.1:8123',true),'http://127.0.0.1:8123');
});

test('mock sandbox + production-like 404 preserve separate status and use GET only',async(t)=>{
  const seen=[];
  let profile='sandbox';
  const server=createServer((req,res)=>{
    seen.push([req.method,req.url]);
    const u=new URL(req.url,'http://127.0.0.1');
    if(u.pathname==='/sitemap.xml'){
      res.writeHead(200,{'content-type':'application/xml'});
      return res.end(['herramientas','cotizaciones','juego-imprimible','cobro-claro','album-fotos-qr-eventos'].map(key=>'<loc>https://dantagle.cl/'+key+'/</loc>').join(''));
    }
    if(u.pathname==='/api/checkout/v1/config'){
      if(profile==='missing'){res.writeHead(404,{'content-type':'text/html'});return res.end('Do not echo this entire response!');}
      res.writeHead(200,{'content-type':'application/json'});
      return res.end(JSON.stringify({product:u.searchParams.get('product'),mode:profile,enabled:true,currency:'CLP',amount:9900,secret:'do not echo me'}));
    }
    res.writeHead(200,{'content-type':'text/html; charset=utf-8'});
    res.end('<link href="https://dantagle.cl'+u.pathname+'" rel="canonical">');
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  t.after(async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));});
  const site='http://127.0.0.1:'+server.address().port;
  const options={site,allowLoopbackHttp:true,expectedMode:'sandbox'};
  let result=await smoke(options);
  assert.equal(result.siteReady,true);
  assert.equal(result.checkoutReady,true);
  assert.equal(exitStatus(result,true),0);
  assert.doesNotMatch(JSON.stringify(result),/do not echo/i);
  profile='production';
  result=await smoke(options);
  assert.equal(result.checkoutReady,false);
  assert.equal(result.checkoutChecks[0].reason,'checkout is in the wrong mode');
  profile='missing';
  result=await smoke(options);
  assert.equal(result.siteReady,true);
  assert.equal(result.checkoutChecks[0].status,404);
  assert.equal(exitStatus(result,false),0);
  assert.equal(exitStatus(result,true),2);
  assert.doesNotMatch(JSON.stringify(result),/echo this entire/i);
  assert.ok(seen.every(([method,url])=>method==='GET' && (!url.includes('/api/')||url.startsWith('/api/checkout/v1/config?product='))));
});
