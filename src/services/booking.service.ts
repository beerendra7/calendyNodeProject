import { prisma } from "../config/db.js";
import type {
  CreateBookingDto,
  ListHostBookingsQueryDto,
} from "../dtos/booking.dto.js";
import { notFound, badRequest } from "../utils/apiError.js";
import type { Slot } from "../../generated/prisma/client.js";
import { findSlotById } from "../repositories/slot.repository.js";
import { DateTime } from "luxon";
import { findHostBookings } from "../repositories/booking.repository.js";
import { startRegenerateHostSlotsWorkflow,startCreateGoogleCalendarEventWorkflow,startSendBookingConfirmationEmailWorkflow } from "../temporal/client.js";

function validateSlotForBooking(slot: Slot | null): Slot {
  if (!slot) {
    throw notFound("Slot not found");
  }

  if (slot.status !== "AVAILABLE") {
    throw badRequest("Slot is not available");
  }

  if (slot.startAt <= new Date()) {
    throw badRequest("Slot has already started");
  }

  return slot;
}

function formatBookingResponse(booking: {
  id: number;
  status: string;
  slot: { startAt: Date; endAt: Date };
}) {
  return {
    booking: {
      id: booking.id,
      status: booking.status,
      startAt: booking.slot.startAt.toISOString(),
      endAt: booking.slot.endAt.toISOString(),
    },
  };
}

async function triggerSlotRegen(hostId: number, slotStartAt: Date) {
    const date = slotStartAt.toISOString().split('T')[0];
    await startRegenerateHostSlotsWorkflow({
        hostId,
        from: date,
        to: date,
    });

    console.log(`[booking] Triggering slot regeneration for host ${hostId} on ${date}`);
}

async function postBookingActions(hostId: number, booking: {
    id: number;
    status: string;
    slot: { startAt: Date; endAt: Date };
}) {
    await triggerSlotRegen(hostId, booking.slot.startAt);
    await startSendBookingConfirmationEmailWorkflow(booking.id);
    await startCreateGoogleCalendarEventWorkflow(booking.id);

    return formatBookingResponse(booking)
}

export async function createBookingOptimistically(
  userId: number,
  dto: CreateBookingDto,
) {
  const booking = await prisma.$transaction(async (tx) => {
    const slot = validateSlotForBooking(await findSlotById(dto.slotId, tx));

    const updated = await tx.slot.updateMany({
      where: {
        id: dto.slotId,
        status: "AVAILABLE",
      },
      data: {
        status: "BOOKED",
      },
    });

    if (updated.count !== 1) {
      throw badRequest("Slot is not available");
    }

    return tx.booking.create({
      data: {
        slotId: dto.slotId,
        inviteeEmail: dto.inviteeEmail,
        inviteeName: dto.inviteeName,
        inviteeNotes: dto.inviteeNotes,
        hostId: userId,
        eventTypeId: slot.eventTypeId,
        status: "BOOKED",
      },
      include: {
        slot: true,
      },
    });
  });

  return postBookingActions(userId, booking);
}

function formatBookingListItem(booking: {
  id: number;
  status: string;
  inviteeEmail: string;
  inviteeName: string;
  inviteeNotes: string | null;
  slot: { startAt: Date; endAt: Date };
  eventType: { id: number; title: string; slug: string };
}) {
  return {
    id: booking.id,
    status: booking.status,
    inviteeEmail: booking.inviteeEmail,
    inviteeName: booking.inviteeName,
    inviteeNotes: booking.inviteeNotes,
    startAt: booking.slot.startAt.toISOString(),
    endAt: booking.slot.endAt.toISOString(),
    eventType: booking.eventType,
  };
}

export async function listHostBookings(
  hostId: number,
  query: ListHostBookingsQueryDto,
) {
  const from = query.from
    ? DateTime.fromISO(query.from, { zone: "utc" }).startOf("day").toJSDate()
    : undefined;

  const to = query.to
    ? DateTime.fromISO(query.to, { zone: "utc" }).endOf("day").toJSDate()
    : undefined;

  const bookings = await findHostBookings(hostId, {
    status: query.status,
    from,
    to,
  });

  return {
    bookings: bookings.map(formatBookingListItem),
  };
}
