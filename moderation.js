const VETTLY_BASE_URL = process.env.VETTLY_API_URL || "https://api.vettly.dev";
const REQUEST_TIMEOUT_MS = 8000;

class ModerationError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = "ModerationError";
    this.status = status;
    this.code = code;
  }
}

function getPolicyId() {
  return process.env.VETTLY_POLICY_ID || "Chat Moderation";
}

async function checkText(content) {
  const apiKey = process.env.VETTLY_API_KEY;

  if (!apiKey) {
    throw new ModerationError(
      "Content moderation is not configured.",
      503,
      "MODERATION_NOT_CONFIGURED"
    );
  }

  let response;

  try {
    response = await fetch(`${VETTLY_BASE_URL}/v1/check`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        content,
        policyId: getPolicyId(),
        contentType: "text"
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
  } catch (error) {
    const cause = error.cause || {};
    const detail =
      error.name === "TimeoutError"
        ? `timed out after ${REQUEST_TIMEOUT_MS}ms`
        : [cause.code, cause.hostname, cause.message]
            .filter(Boolean)
            .join(" ") || error.message;

    console.error(`Vettly request failed (${VETTLY_BASE_URL}): ${detail}`);
    throw new ModerationError(
      "Unable to reach the moderation service.",
      502,
      "MODERATION_UNREACHABLE"
    );
  }

  if (!response.ok) {
    let providerError = {};

    try {
      providerError = await response.json();
    } catch {
    }

    console.error(
      `Vettly error ${response.status}:`,
      providerError.code || "",
      providerError.error || ""
    );

    if (response.status === 429) {
      throw new ModerationError(
        "Moderation service is busy. Please try again shortly.",
        503,
        providerError.code || "RATE_LIMIT_EXCEEDED"
      );
    }

    throw new ModerationError(
      "Content moderation failed.",
      502,
      providerError.code || "MODERATION_ERROR"
    );
  }

  const result = await response.json();

  return {
    decisionId: result.decisionId || result.id || null,
    action: result.action,
    flagged: Boolean(result.flagged),
    categories: Array.isArray(result.categories) ? result.categories : []
  };
}

function moderate(getText) {
  return async (req, res, next) => {
    const text = getText(req.body || {});

    if (typeof text !== "string" || !text.trim()) {
      return next();
    }

    try {
      const result = await checkText(text.trim());

      if (result.action === "block") {
        return res.status(422).json({
          message:
            "This content violates the community guidelines and cannot be posted.",
          code: "CONTENT_BLOCKED",
          decisionId: result.decisionId,
          categories: result.categories
            .filter((item) => item.triggered)
            .map((item) => item.category)
        });
      }

      req.moderation = {
        decisionId: result.decisionId,
        action: result.action
      };

      next();
    } catch (error) {
      if (error instanceof ModerationError) {
        return res.status(error.status).json({
          message: error.message,
          code: error.code
        });
      }

      console.error("Unexpected moderation error:", error);
      res.status(500).json({ message: "Content moderation failed." });
    }
  };
}

module.exports = { checkText, moderate, ModerationError };