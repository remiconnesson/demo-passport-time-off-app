"use client";

import { CalendarDays, Check, Loader2, Plus } from "lucide-react";
import { useMemo, useState } from "react";

type LeaveType = "vacation" | "sick" | "personal" | "parental";

type RequestStatus = "pending" | "approved";

type TimeOffRequest = {
  id: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  note: string;
  status: RequestStatus;
};

const leaveTypes: { value: LeaveType; label: string }[] = [
  { value: "vacation", label: "Vacation" },
  { value: "sick", label: "Sick" },
  { value: "personal", label: "Personal" },
  { value: "parental", label: "Parental" },
];

const leaveTypeLabels: Record<LeaveType, string> = {
  vacation: "Vacation",
  sick: "Sick",
  personal: "Personal",
  parental: "Parental",
};

const initialRequests: TimeOffRequest[] = [
  {
    id: "req-2041",
    type: "vacation",
    startDate: "2026-07-20",
    endDate: "2026-07-24",
    days: 5,
    note: "Summer break with family.",
    status: "approved",
  },
  {
    id: "req-2038",
    type: "personal",
    startDate: "2026-06-12",
    endDate: "2026-06-12",
    days: 1,
    note: "Apartment move.",
    status: "approved",
  },
];

function countBusinessDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  if (end < start) return 0;

  let days = 0;
  const cursor = new Date(start);
  while (cursor <= end) {
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) days += 1;
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

function formatRange(startDate: string, endDate: string): string {
  const format = (value: string) =>
    new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(`${value}T00:00:00`));

  if (startDate === endDate) return format(startDate);
  return `${format(startDate)} – ${format(endDate)}`;
}

export function TimeOffRequestForm({
  requesterName,
}: {
  requesterName: string;
}) {
  const [type, setType] = useState<LeaveType>("vacation");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [requests, setRequests] = useState<TimeOffRequest[]>(initialRequests);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const requestedDays = useMemo(
    () => (startDate && endDate ? countBusinessDays(startDate, endDate) : 0),
    [startDate, endDate],
  );

  const canSubmit = requestedDays > 0 && !submitting;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;

    setSubmitting(true);
    setConfirmation(null);

    // Simulated request submission for this demo app.
    await new Promise((resolve) => setTimeout(resolve, 700));

    const newRequest: TimeOffRequest = {
      id: `req-${Math.floor(Math.random() * 9000 + 1000)}`,
      type,
      startDate,
      endDate,
      days: requestedDays,
      note: note.trim(),
      status: "pending",
    };

    setRequests((current) => [newRequest, ...current]);
    setConfirmation(
      `Request for ${requestedDays} ${requestedDays === 1 ? "day" : "days"} of ${leaveTypeLabels[type].toLowerCase()} leave submitted.`,
    );
    setStartDate("");
    setEndDate("");
    setNote("");
    setSubmitting(false);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="border border-black bg-white">
        <div className="border-b border-black p-6 md:p-8">
          <p className="text-xs font-semibold uppercase text-[#5f5f5f]">
            New request
          </p>
          <h2 className="mt-2 text-2xl font-semibold">Request time off</h2>
          <p className="mt-2 max-w-[60ch] text-sm leading-6 text-[#5f5f5f]">
            {requesterName.split(" ")[0]}, choose your dates and leave type.
            Your manager is notified as soon as you submit.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8">
          <fieldset>
            <legend className="text-xs font-semibold uppercase text-[#5f5f5f]">
              Leave type
            </legend>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {leaveTypes.map((option) => {
                const selected = type === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setType(option.value)}
                    aria-pressed={selected}
                    className={`min-h-11 border px-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                      selected
                        ? "border-black bg-[#171717] text-white"
                        : "border-black/30 bg-white text-[#171717] hover:border-black"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <label
                htmlFor="start-date"
                className="text-xs font-semibold uppercase text-[#5f5f5f]"
              >
                Start date
              </label>
              <input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="mt-3 min-h-11 w-full border border-black/30 bg-white px-3 text-sm focus:border-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                required
              />
            </div>
            <div>
              <label
                htmlFor="end-date"
                className="text-xs font-semibold uppercase text-[#5f5f5f]"
              >
                End date
              </label>
              <input
                id="end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(event) => setEndDate(event.target.value)}
                className="mt-3 min-h-11 w-full border border-black/30 bg-white px-3 text-sm focus:border-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                required
              />
            </div>
          </div>

          <div className="mt-8">
            <label
              htmlFor="note"
              className="text-xs font-semibold uppercase text-[#5f5f5f]"
            >
              Note{" "}
              <span className="font-normal lowercase text-[#8a8a8a]">
                (optional)
              </span>
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              rows={3}
              placeholder="Add context for your manager…"
              className="mt-3 w-full resize-none border border-black/30 bg-white p-3 text-sm leading-6 focus:border-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            />
          </div>

          <div className="mt-8 flex flex-col gap-4 border-t border-black/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#5f5f5f]">
              {requestedDays > 0 ? (
                <>
                  <span className="font-mono font-semibold text-[#171717]">
                    {requestedDays}
                  </span>{" "}
                  working {requestedDays === 1 ? "day" : "days"} requested
                </>
              ) : (
                "Select dates to calculate working days"
              )}
            </p>
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex min-h-11 items-center justify-center gap-2 border border-black bg-black px-5 text-sm font-medium text-white transition-colors hover:bg-[#343434] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="size-4" aria-hidden="true" />
              )}
              {submitting ? "Submitting…" : "Submit request"}
            </button>
          </div>

          {confirmation ? (
            <p
              role="status"
              className="mt-6 flex items-center gap-2 border border-[#1a7f37] bg-[#e7f5ec] px-4 py-3 text-sm font-medium text-[#166534]"
            >
              <Check className="size-4 shrink-0" aria-hidden="true" />
              {confirmation}
            </p>
          ) : null}
        </form>
      </section>

      <aside className="border border-black bg-white">
        <div className="flex items-center gap-2 border-b border-black p-6 md:p-8">
          <CalendarDays className="size-4" aria-hidden="true" />
          <h2 className="text-sm font-semibold uppercase">Recent requests</h2>
        </div>
        <ul>
          {requests.map((request) => (
            <li
              key={request.id}
              className="border-b border-black/15 p-6 last:border-b-0 md:px-8"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">
                  {leaveTypeLabels[request.type]}
                </p>
                <StatusBadge status={request.status} />
              </div>
              <p className="mt-2 text-sm text-[#5f5f5f]">
                {formatRange(request.startDate, request.endDate)}
              </p>
              <p className="mt-1 font-mono text-xs text-[#8a8a8a]">
                {request.days} {request.days === 1 ? "day" : "days"}
              </p>
              {request.note ? (
                <p className="mt-3 text-sm leading-6 text-[#5f5f5f]">
                  {request.note}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

function StatusBadge({ status }: { status: RequestStatus }) {
  const approved = status === "approved";
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2 py-1 text-xs font-medium ${
        approved
          ? "border-[#1a7f37] bg-[#e7f5ec] text-[#166534]"
          : "border-[#b8860b]/40 bg-[#fdf6e3] text-[#8a6d0b]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 ${approved ? "bg-[#1a7f37]" : "bg-[#b8860b]"}`}
      />
      {approved ? "Approved" : "Pending"}
    </span>
  );
}
