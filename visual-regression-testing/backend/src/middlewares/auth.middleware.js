import db from "../config/db.js";

export async function requireApiKey(req, res, next) {
  try {
    const authHeader = req.headers["authorization"];
    const apiKeyHeader = req.headers["x-api-key"];
    
    let token = apiKeyHeader;
    if (!token && authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }

    if (!token) {
      return res.status(401).json({ error: "Unauthorized: API key missing" });
    }

    const project = await db.project.findUnique({
      where: { apiKey: token },
    });

    if (!project) {
      return res.status(401).json({ error: "Unauthorized: Invalid API key" });
    }

    req.project = project;
    next();
  } catch (error) {
    next(error);
  }
}
