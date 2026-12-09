import type { Request, Response } from "express";
import type { ListHostBookingsQueryDto} from "../dtos/booking.dto.js";
import {
    createBookingOptimistically, 
    listHostBookings as listHostBookingsService,
} from "../services/booking.service.js";
import { sendSuccess } from "../utils/apiRes.js";

export async function create(req: Request, res: Response) {
    const result = await createBookingOptimistically(req.userId, req.body);
    sendSuccess(res, result, 201, "Booking created successfully");
}

export async function list(req: Request, res: Response) {
    const result = await listHostBookingsService(req.userId, req.query as ListHostBookingsQueryDto);
    sendSuccess(res, result);
}
