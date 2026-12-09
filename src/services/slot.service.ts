import { DateTime } from "luxon";
import { SLOT_GENERATION_DAYS } from "../config/env.js";
import {
  findActiveRulesByUser,
  findExceptionsByUserInRange,
} from "../repositories/availability.repository.js";
import { findActiveEventTypesByHost } from "../repositories/eventType.repository.js";
import {
  blockSlot,
  findBookedSlotsByHostInRange,
  findFutureSlotsByEventTypeInRange,
  upsertAvailableSlot,
} from "../repositories/slot.repository.js";
import { findOne as getUserById } from "../repositories/user.repositor.js";
import {
  applyExceptionsForDate,
  overlapsBooked,
  splitIntoSlots,
  windowsForWeekdayRule,
} from "./slot.generation.service.js";
import type {
  RegenerateHostSlotsInput,
  TimeWindow,
} from "../utils/interface.js";

export async function regenerateHostSlots(input: RegenerateHostSlotsInput) {
  const host = await getUserById(input.hostId);
  if (!host) return;

  const from = input.from
    ? DateTime.fromISO(input.from, { zone: "utc" }).startOf("day") // 2026-06-01 -> 2026-06-01T00:00:00:000Z
    : DateTime.now().startOf("day").toUTC(); // this should be in utc also

  const to = input.to
    ? DateTime.fromISO(input.to, { zone: "utc" }).endOf("day") // 2026-06-01 -> 2026-06-01T23:59:59:999Z
    : from.plus({ days: SLOT_GENERATION_DAYS }).endOf("day").toUTC();

  console.log(from, to, " F - T");

  const [rules, exceptions, eventTypes, bookedSlots] = await Promise.all([
    findActiveRulesByUser(input.hostId),
    findExceptionsByUserInRange(input.hostId, from.toJSDate(), to.toJSDate()),
    findActiveEventTypesByHost(input.hostId),
    findBookedSlotsByHostInRange(input.hostId, from.toJSDate(), to.toJSDate()),
  ]);

   console.log("availablity", rules)
      console.log("holiday", exceptions)
                console.log("services", eventTypes)
                         console.log("bookings", bookedSlots)




  // convert booked slots into time windows -> compatible with luxon
  const bookedWindows: TimeWindow[] = bookedSlots.map((slot) => {
    return {
      start: DateTime.fromJSDate(slot.startAt, { zone: "utc" }),
      end: DateTime.fromJSDate(slot.endAt, { zone: "utc" }),
    };
  });

  console.log(
   "booked Already" , bookedWindows
  )

  for (const eventType of eventTypes) {
    const generatedValidSlotKeys = new Set<string>();

    for (let cursor = from; cursor <= to; cursor = cursor.plus({ days: 1 })) {
      const dateKey = cursor.toISODate(); // 2026-06-01

      console.log(dateKey , "date key")

      const dayExceptions = exceptions.filter(
        (ex) =>
          DateTime.fromJSDate(ex.date, { zone: "utc" }).toISODate() === dateKey,
      );

      console.log(dayExceptions,"day exceptions")

      const dayExceptionsWithTimeZone = dayExceptions.map((ex) => ({
        type: ex.type,
        startTime: ex.startTime,
        endTime: ex.endTime,
        timeZone: ex.timezone,
      }));

            console.log(dayExceptionsWithTimeZone,"day exceptions with timezone")


      let windows: TimeWindow[] = [];

      // convert rules into time windows -> compatible with luxon
      for (const rule of rules) {
        windows.push(
          ...windowsForWeekdayRule(
            cursor,
            rule.weekday,
            rule.startTime,
            rule.endTime,
            rule.timezone,
          ),
        );
      }

      console.log(windows,"w1")

      // apply exceptions to the windows
      windows = applyExceptionsForDate(
        cursor,
        windows,
        dayExceptionsWithTimeZone,
      );

            console.log(windows,"w2")


      const slots = splitIntoSlots(
        windows, // windows on which exceptions are applied
        eventType.durationMinutes,
        eventType.bufferBeforeMinutes,
        eventType.bufferAfterMinutes,
      ).filter(
        (slot) =>
          slot.start > DateTime.utc() &&
          !overlapsBooked(
            slot,
            bookedWindows,
            eventType.bufferBeforeMinutes,
            eventType.bufferAfterMinutes,
          ),
      ); // slots filtered to exclude past slots and slots that overlap with booked slots
    
      console.log("slots",slots)

      for (const slot of slots) {
        const startAt = slot.start.toUTC().toJSDate();
        const endAt = slot.end.toUTC().toJSDate();

        const key = `${eventType.id}|${startAt.toISOString()}|${endAt.toISOString()}`;

        generatedValidSlotKeys.add(key);

        await upsertAvailableSlot(input.hostId, eventType.id, startAt, endAt);
      }
    }

    const futureSlots = await findFutureSlotsByEventTypeInRange(
      eventType.id,
      from.toJSDate(),
      to.toJSDate(),
    );

    console.log("future slots",futureSlots)

    for (const slot of futureSlots) {
      const key = `${eventType.id}|${slot.startAt.toISOString()}|${slot.endAt.toISOString()}`;
      if (!generatedValidSlotKeys.has(key)) {
        console.log("block slot",slot)
        // this slot is no longer valid
        await blockSlot(slot.id);
      }
    }
  }
}


