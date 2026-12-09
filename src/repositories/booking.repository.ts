import {prisma} from "../config/db.js";
import type { CreateBookingData, ListHostBookingsFilters } from "../utils/interface.js";

import {getDbClient, type DbClient} from "./db-client.js";


export async function createBooking(data:CreateBookingData , db?: DbClient){
    const client = getDbClient(db);

    return client.booking.create({
        data : {
            ...data,
            status : "CONFIRMED"
        },
        include :{
            slot: true
        }
    })
}



export async function findHostBookings(hostId: number, filters: ListHostBookingsFilters = {}) {
    const slotStartAt: { gte?: Date; lte?: Date } = {};

    if (filters.from) {
        slotStartAt.gte = filters.from;
    }
    if (filters.to) {
        slotStartAt.lte = filters.to;
    }

    return prisma.booking.findMany({
        where: {
            hostId,
            ...(filters.status && { status: filters.status }),
            ...(Object.keys(slotStartAt).length > 0 && {
                slot: { startAt: slotStartAt },
            }),
        },
        include: {
            slot: true,
            eventType: {
                select: {
                    id: true,
                    title: true,
                    slug: true,
                },
            },
        },
        orderBy: {
            slot: { startAt: "asc" },
        },
    });
}


export async function findBookingById(bookingId: number) {
    return prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
            slot: true,
            eventType: true,
            host: true,
        },
    });
}


export async function updateBookingCalendarDetails(
    bookingId: number,
    data: { meetingLink: string; calendarEventId: string },
    db?: DbClient
) {
    const client = getDbClient(db);

    return client.booking.update({
        where: { id: bookingId },
        data,
    });
}