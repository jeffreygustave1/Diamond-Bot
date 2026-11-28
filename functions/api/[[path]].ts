interface Env {
  API_WORKER_URL: string;
}

export async function onRequest(context: {
  request: Request;
  env: Env;
}): Promise<Response> {
  const { request, env } = context;
  const configuredUrl = env.API_WORKER_URL;

  if (!configuredUrl) {
    return Response.json(
      { error: 'API_PROXY_NOT_CONFIGURED' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }

  let workerOrigin: URL;
  try {
    workerOrigin = new URL(configuredUrl);
  } catch {
    return Response.json(
      { error: 'API_PROXY_CONFIGURATION_INVALID' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }

  if (
    workerOrigin.protocol !== 'https:' ||
    workerOrigin.username ||
    workerOrigin.password ||
    workerOrigin.search ||
    workerOrigin.hash
  ) {
    return Response.json(
      { error: 'API_PROXY_CONFIGURATION_INVALID' },
      { status: 503, headers: { 'cache-control': 'no-store' } },
    );
  }

  const incomingUrl = new URL(request.url);
  workerOrigin.pathname = incomingUrl.pathname;
  workerOrigin.search = incomingUrl.search;

  // Keep the browser's Origin and Cookie headers intact for Better Auth.
  // Manual redirect handling lets the browser receive auth redirects itself.
  const upstreamRequest = new Request(workerOrigin.toString(), request);
  const upstreamResponse = await fetch(upstreamRequest, { redirect: 'manual' });

  // API responses, especially authentication and session responses, must not
  // be cached by the Pages edge.
  const headers = new Headers(upstreamResponse.headers);
  headers.set('cache-control', 'no-store');

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers,
  });
}
