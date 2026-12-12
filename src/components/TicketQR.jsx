/**
 * Render the QR matrix as an SVG with a white quiet zone. The legacy QR prefix keeps existing ticket identifiers compatible.
 */
import React from "react";
import { ticketMatrix } from "../utils/ticketQr.js";
export default function TicketQR({ id }) {
  const matrix = ticketMatrix("BOOKMYSEAT:" + id);
  const path = matrix
    .flatMap((row, y) =>
      row.map((on, x) =>
        on ? "M" + (x + 4) + " " + (y + 4) + "h1v1h-1z" : "",
      ),
    )
    .join("");
  return (
    <svg
      className="ticket-qr"
      role="img"
      aria-label={"Ticket QR code " + id}
      viewBox="0 0 37 37"
      shapeRendering="crispEdges"
    >
      <rect width="37" height="37" fill="white" />
      <path d={path} fill="black" />
    </svg>
  );
}
