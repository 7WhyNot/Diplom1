import { approveBaseline, rejectResult } from "../services/review.service.js";

export async function handleApproveBaseline(req, res, next) {
  try {
    const result = await approveBaseline(req.params.resultId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function handleRejectResult(req, res, next) {
  try {
    const result = await rejectResult(req.params.resultId);
    res.json(result);
  } catch (error) {
    next(error);
  }
}
