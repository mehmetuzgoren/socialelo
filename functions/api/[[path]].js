import { assessmentAPI, assessmentConfig } from "../../api/assessment.mjs";

export function onRequest({ request, env }) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "This API only accepts same-origin requests." }, { status: 403 });
  }
  return assessmentAPI(request, assessmentConfig(env));
}
