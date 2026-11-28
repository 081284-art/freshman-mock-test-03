exports.handler = async (event) => {
  const url = (process.env.APPS_SCRIPT_URL || '').trim();
  const headers = {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'};
  if (event.httpMethod === 'GET') {
    return {statusCode: 200, headers, body: JSON.stringify({ok: Boolean(url), service: 'Freshman Mock Test 03', config: url ? 'configured' : 'missing', hint: url ? 'Ready for POST test requests' : 'Add APPS_SCRIPT_URL in Netlify Keys and secrets, then deploy the site again'})};
  }
  if (event.httpMethod !== 'POST') return {statusCode: 405, headers, body: JSON.stringify({ok:false,error:'Method not allowed'})};
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(url)) return {statusCode:503, headers, body:JSON.stringify({ok:false,error:'APPS_SCRIPT_URL is missing or is not a Google Apps Script /exec URL. Check Netlify Keys and secrets and redeploy.'})};
  try {
    const payload = JSON.parse(event.body || '{}');
    if(!['start','resume','advance','finishObjective','submitEssay'].includes(payload.action)) throw Error('Invalid action.');
    const result = await fetch(url, {method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload),redirect:'follow',signal:AbortSignal.timeout(25000)});
    const txt = await result.text();
    let response;
    try {response=JSON.parse(txt);} catch(_) {throw Error('Apps Script returned a non-JSON response. Set Deploy > Manage deployments > Web app > Who has access: Anyone, and use URL ending /exec.');}
    if(!result.ok) throw Error('Google Apps Script returned HTTP '+result.status);
    return {statusCode:200,headers,body:JSON.stringify(response)};
  }catch(error){return {statusCode:502,headers,body:JSON.stringify({ok:false,error:String(error.message||error)})};}
};
