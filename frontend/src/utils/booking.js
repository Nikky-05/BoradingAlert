export function readBooking(booking, key) {
  const aliases = {
    bookingId: ["booking_id", "Booking_ID"],
    name: ["passenger_name", "Passenger_Name"],
    email: ["email", "Email"],
    mobile: ["mobile", "Mobile"],
    flightDate: ["flight_date", "Flight_Date"],
    flightTime: ["flight_time", "Flight_Time"],
    flightDatetime: ["flight_datetime", "flightDatetime"],
    airline: ["airline", "Airline"],
    pnr: ["pnr", "PNR"],
    source: ["source", "Source"],
    destination: ["destination", "Destination"],
    ticketStatus: ["ticket_status", "Ticket_Status"],
    boardingPassSent: ["boarding_pass_sent", "Boarding_Pass_Sent"],
    remarks: ["remarks", "Remarks"],
  };
  const keys = aliases[key] || [key];
  for (const alias of keys) {
    if (booking?.[alias] !== undefined && booking?.[alias] !== null) {
      return booking[alias];
    }
  }
  return "";
}

export function formatDateTime(value, fallbackDate = "", fallbackTime = "") {
  const source = value || [fallbackDate, fallbackTime].filter(Boolean).join(" ");
  if (!source) return "-";
  const parsed = new Date(source);
  if (Number.isNaN(parsed.getTime())) return source;
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

export function isBoardingSent(value) {
  return ["yes", "y", "true", "1", "sent"].includes(String(value || "").trim().toLowerCase());
}
