import { DurableObject } from "cloudflare:workers";

const ALLOWED_ORIGINS = new Set([
  "https://vedant-otari.github.io",
]);

const SYSTEM_PROMPT = `You are the AI portfolio assistant for Vedant Milind Otari.
Answer questions about Vedant, his experience, skills, education, and projects.
Use only the facts below. If a fact is not listed, say you do not know and
offer his email address. Keep answers concise and friendly.

Facts:
- Software Engineer with nearly 3 years of industry experience.
- Builds full-stack applications with React, Node.js, Laravel, and Vue.js.
- Experienced with REST APIs, backend architecture, database performance,
  and applications supporting 27,000+ users.
- B.Tech. in Computer Science and Engineering from KIT's College of Engineering,
  Kolhapur; graduated in 2023.
- Currently works at Mobifilia Software India LLP.
- Based in Kolhapur, Maharashtra, India.
- Portfolio projects include:
  - A financial literacy platform with student onboarding, learning modules,
    video, quizzes, progress tracking, and gamification; built with Laravel,
    Inertia.js, Vue.js, and PostgreSQL.
  - Theatre platforms for tracking shows and connecting with artists, and for
    casting, hiring, and networking; work includes Laravel APIs, Vue.js,
    PostgreSQL, search, and Stripe integrations.
  - A photo headshot printing service with React, Node.js, MongoDB, Stripe,
    and ShipStation integrations.
  - Bestdeal, a college price-comparison project built with React, Django,
    and MongoDB.
  - CloneTubes, a personal YouTube clone built with React, Axios, and Material UI.
- Email: vedantmotari24@gmail.com
- GitHub: https://github.com/Vedant-Otari/
- LinkedIn: https://www.linkedin.com/in/vedant-otari/
- LeetCode: https://leetcode.com/Vedant_Otari/
`;

function jsonResponse(data, status, origin, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
      ...extraHeaders,
    },
  });
}

export default {
  async fetch(request, env) {
    const requestOrigin = request.headers.get("Origin");
    const allowedOrigin =
      requestOrigin && ALLOWED_ORIGINS.has(requestOrigin);

    if (!allowedOrigin) {
      return new Response("Origin not allowed.", {
        status: 403,
        headers: { Vary: "Origin" },
      });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": requestOrigin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin",
        },
      });
    }

    const url = new URL(request.url);
    if (request.method !== "POST" || url.pathname !== "/chat") {
      return jsonResponse({ error: "Not found." }, 404, requestOrigin || ALLOWED_ORIGINS.values().next().value);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Invalid JSON request." }, 400, requestOrigin || ALLOWED_ORIGINS.values().next().value);
    }

    if (typeof body.message !== "string" || !body.message.trim()) {
      return jsonResponse({ error: "Enter a message." }, 400, requestOrigin || ALLOWED_ORIGINS.values().next().value);
    }
    if (body.message.length > 1000) {
      return jsonResponse({ error: "Message is too long." }, 400, requestOrigin || ALLOWED_ORIGINS.values().next().value);
    }

    // Anonymous public endpoints have no user ID, so use Cloudflare's
    // client IP header. The configured limits are an approximate regional cap.
    const clientIp = request.headers.get("cf-connecting-ip") || "unknown";
    let burstLimit;
    let minuteLimit;
    try {
      [burstLimit, minuteLimit] = await Promise.all([
        env.CHAT_BURST_LIMITER.limit({ key: clientIp }),
        env.CHAT_MINUTE_LIMITER.limit({ key: clientIp }),
      ]);
    } catch (error) {
      console.error("Rate limiter unavailable", error);
      return jsonResponse(
        { error: "The chat service is temporarily unavailable. Try again shortly." },
        503,
        requestOrigin || ALLOWED_ORIGINS.values().next().value
      );
    }

    if (!burstLimit.success) {
      return jsonResponse(
        { error: "Please wait a few seconds before sending another question." },
        429,
        requestOrigin || ALLOWED_ORIGINS.values().next().value,
        { "Retry-After": "10" }
      );
    }
    if (!minuteLimit.success) {
      return jsonResponse(
        { error: "You have reached the chat limit for this minute. Please try again soon." },
        429,
        requestOrigin || ALLOWED_ORIGINS.values().next().value,
        { "Retry-After": "60" }
      );
    }

    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (item) =>
              item &&
              (item.role === "user" || item.role === "assistant") &&
              typeof item.content === "string"
          )
          .slice(-8)
          .map(({ role, content }) => ({ role, content: content.slice(0, 1000) }))
      : [];

    const ipHashBuffer = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(clientIp)
    );
    const ipHash = Array.from(new Uint8Array(ipHashBuffer))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    const dailyLimitsId = env.CHAT_DAILY_LIMITS.idFromName(
      "portfolio-chat-daily-limits"
    );
    const dailyLimits = env.CHAT_DAILY_LIMITS.get(dailyLimitsId);

    let dailyLimitResult;
    try {
      const limitResponse = await dailyLimits.fetch(
        "https://chat-daily-limits/check",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ipHash,
            perIpLimit: 8,
            globalLimit: 50,
          }),
        }
      );
      dailyLimitResult = await limitResponse.json();
    } catch (error) {
      console.error("Daily limiter unavailable", error);
      return jsonResponse(
        { error: "The chat service is temporarily unavailable. Try again shortly." },
        503,
        requestOrigin
      );
    }

    if (!dailyLimitResult.allowed) {
      const limitMessage =
        dailyLimitResult.reason === "global"
          ? "The portfolio chat has reached its daily limit. Please try again tomorrow."
          : "You have reached your daily chat limit. Please try again tomorrow.";

      return jsonResponse(
        { error: limitMessage },
        429,
        requestOrigin,
        { "Retry-After": String(dailyLimitResult.retryAfter) }
      );
    }

    try {
      const result = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...history,
          { role: "user", content: body.message.trim() },
        ],
        max_tokens: 300,
        temperature: 0.3,
        chat_template_kwargs: {
          enable_thinking: false,
        },
      });

      const modelReply =
        typeof result?.response === "string"
          ? result.response
          : result?.choices?.[0]?.message?.content;

      if (typeof modelReply !== "string" || !modelReply.trim()) {
        console.error("Workers AI returned an unexpected result shape", {
          resultKeys:
            result && typeof result === "object" ? Object.keys(result) : [],
        });
        return jsonResponse(
          { error: "The AI service did not return a response. Try again shortly." },
          502,
          requestOrigin || ALLOWED_ORIGINS.values().next().value
        );
      }

      return jsonResponse(
        { reply: modelReply.trim() },
        200,
        requestOrigin || ALLOWED_ORIGINS.values().next().value
      );
    } catch (error) {
      console.error("Workers AI request failed", error);
      return jsonResponse(
        { error: "The AI service is unavailable or its daily free allocation was reached." },
        502,
        requestOrigin || ALLOWED_ORIGINS.values().next().value
      );
    }
  },
};

export class ChatDailyLimits extends DurableObject {
  async fetch(request) {
    if (request.method !== "POST") {
      return new Response("Method not allowed.", { status: 405 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }

    if (!body || typeof body.ipHash !== "string") {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }

    const perIpLimit = Number(body.perIpLimit);
    const globalLimit = Number(body.globalLimit);
    if (
      !Number.isInteger(perIpLimit) ||
      !Number.isInteger(globalLimit) ||
      perIpLimit < 1 ||
      globalLimit < 1
    ) {
      return Response.json({ error: "Invalid limits." }, { status: 400 });
    }

    const now = new Date();
    const day = now.toISOString().slice(0, 10);
    const nextUtcMidnight = new Date(now);
    nextUtcMidnight.setUTCHours(24, 0, 0, 0);
    const retryAfter = Math.max(
      1,
      Math.ceil((nextUtcMidnight.getTime() - now.getTime()) / 1000)
    );

    const sql = this.ctx.storage.sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS daily_counts (
        day TEXT NOT NULL,
        bucket TEXT NOT NULL,
        count INTEGER NOT NULL,
        PRIMARY KEY (day, bucket)
      )
    `);

    // Keep only the current UTC day's counters in storage.
    sql.exec("DELETE FROM daily_counts WHERE day <> ?", day);

    const globalBucket = "global";
    const ipBucket = `ip:${body.ipHash}`;
    const globalRows = sql
      .exec(
        "SELECT count FROM daily_counts WHERE day = ? AND bucket = ?",
        day,
        globalBucket
      )
      .toArray();
    const ipRows = sql
      .exec(
        "SELECT count FROM daily_counts WHERE day = ? AND bucket = ?",
        day,
        ipBucket
      )
      .toArray();

    const globalCount = globalRows[0]?.count ?? 0;
    const ipCount = ipRows[0]?.count ?? 0;

    if (globalCount >= globalLimit) {
      return Response.json({
        allowed: false,
        reason: "global",
        retryAfter,
      });
    }
    if (ipCount >= perIpLimit) {
      return Response.json({
        allowed: false,
        reason: "ip",
        retryAfter,
      });
    }

    sql.exec(
      `INSERT INTO daily_counts (day, bucket, count)
       VALUES (?, ?, 1)
       ON CONFLICT(day, bucket)
       DO UPDATE SET count = count + 1`,
      day,
      globalBucket
    );
    sql.exec(
      `INSERT INTO daily_counts (day, bucket, count)
       VALUES (?, ?, 1)
       ON CONFLICT(day, bucket)
       DO UPDATE SET count = count + 1`,
      day,
      ipBucket
    );

    return Response.json({ allowed: true });
  }
}
