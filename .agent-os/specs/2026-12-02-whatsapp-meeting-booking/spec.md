# Spec: WhatsApp Auto-Reply and Meeting Booking

> Created: 2026-12-02 · Status: Approved · Order: 26 · Roadmap: Stage 8 - WhatsApp subagent (requires spec 25)

## Overview

A prospect who sends the contact form continues on WhatsApp with a prefilled message. About one minute later, the WhatsApp agent automatically replies with the owner-approved invitation and a "Agendar reunión" button. The button opens a public page with the owner's free times (weekly hours set in Angelux minus everything busy in the owner's Google Calendar). Booking creates a Google Calendar event with a Meet link and invites the client (DEC-032).

## User Stories

- As a prospect, after sending the form I tap "Seguir por WhatsApp", send the prefilled message, and within about a minute get an invitation with a link to book a meeting.
- As a prospect, I pick a free 30-minute slot, enter my name and email, and receive the Google Calendar invite with the Meet link; the same link lets me reschedule or cancel.
- As the owner, I set my weekly hours and rules in Angelux, block time just by adding events in Google Calendar, edit the invitation text, and see upcoming meetings in `/business/reuniones`.

## Scope

1. **Form → WhatsApp** - after a successful form submission, a "Seguir por WhatsApp" button opens WhatsApp with a prefilled message carrying the inquiry's reference code; the WhatsApp channel in the contact section goes live.
2. **Automatic reply** - an inbound message matching the prefilled message gets the approved invitation 60 s later, once per conversation, with a booking button.
3. **Google Calendar connection and availability** - OAuth connection from Settings, weekly hours and booking rules, free/busy from Google.
4. **Public booking page** - `/agendar/{token}` (es) and `/en/book/{token}`: free slots, book, reschedule, cancel; Google event with Meet and the invite; WhatsApp confirmation while the window is open.
5. **Meetings in Angelux Business** - `/business/reuniones` (upcoming, cancel) and the agent's `get_booking_link` tool for drafted replies.

## Out of Scope

- Free-text AI replies sent without the owner's click (DEC-032 keeps them as drafts)
- Reminders and messages outside the 24-hour window (they need Meta-approved templates); Google push notifications (sync is on read); several hosts, meeting types, or payments; other organizations (Stage 9)

## Expected Deliverable

1. n2a (Meta test number, test Google account): form → "Seguir por WhatsApp" → the prefilled message gets the invitation with the button between 60 and 75 s later; a second matching message gets nothing; a non-matching message gets nothing automatic.
2. n2a: the booking page shows only free slots (an event added in the test Google Calendar removes its slot after at most 60 s); booking creates the Google event with a Meet link and the invite; the slot then disappears; a second booking of the same slot → `409 slot_taken`; reschedule and cancel update Google; desktop and mobile widths, keyboard, axe in es/en, light/dark.
3. Gates pass; evals for `get_booking_link` pass (security 100%); automation `ui/booking.spec.ts`, `api/booking.spec.ts`, and `api/whatsapp-autoreply.spec.ts` pass on local and n2a.
