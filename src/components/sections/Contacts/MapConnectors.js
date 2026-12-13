"use client";

import { useLayoutEffect, useRef, useState } from "react";
import ConnectorLine from "@/components/sections/Contacts/ConnectorLine";

function hasMarker(marker) {
  return (
    marker &&
    Number.isFinite(Number(marker.x)) &&
    Number.isFinite(Number(marker.y)) &&
    Number(marker.x) >= 0 &&
    Number(marker.x) <= 100 &&
    Number(marker.y) >= 0 &&
    Number(marker.y) <= 100
  );
}

function firstAddressLine(address) {
  if (!address) return null;
  const range = document.createRange();
  range.selectNodeContents(address);
  const rects = Array.from(range.getClientRects()).filter(
    (item) => item.width > 0,
  );
  const rect = rects[0];
  return rect
    ? {
        left: rect.left,
        right: rect.right,
        width: rect.width,
        top: rect.top,
        height: rect.height,
      }
    : null;
}

function addressConnector(overlay, address, marker, side) {
  if (!overlay || !address || !hasMarker(marker)) return null;
  const overlayRect = overlay.getBoundingClientRect();
  if (!overlayRect.width || !overlayRect.height) return null;
  const firstLine =
    firstAddressLine(address) ?? address.getBoundingClientRect();
  const pinX = overlayRect.left + (overlayRect.width * Number(marker.x)) / 100;
  const pinY = overlayRect.top + (overlayRect.height * Number(marker.y)) / 100;
  const startY = firstLine.top + firstLine.height / 2;
  const ADDRESS_GAP = 12;
  // The first/third branches start at the right edge, the second at the left edge.
  const startX =
    side === "right"
      ? firstLine.left - ADDRESS_GAP
      : firstLine.right + ADDRESS_GAP;
  const round = (value) => Math.round(value * 10) / 10;

  return {
    pinX: round(pinX - overlayRect.left),
    pinY: round(pinY - overlayRect.top),
    startX: round(startLineX(startX, overlayRect)),
    startY: round(startY - overlayRect.top),
    width: Math.round(overlayRect.width),
    height: Math.round(overlayRect.height),
    side,
  };
}

function startLineX(value, overlayRect) {
  return value - overlayRect.left;
}

export default function MapConnectors({ branches, embedded = false }) {
  const branchBySlug = Object.fromEntries(
    branches.map((branch) => [branch.slug, branch]),
  );
  const hasThreeBranchLayout = ["maya", "dorozhnaya", "borodinskaya"].every(
    (slug) => branchBySlug[slug],
  );
  const isSingleAddress = branches.length === 1;
  const left = hasThreeBranchLayout ? branchBySlug.dorozhnaya : branches[0];
  const right = hasThreeBranchLayout
    ? branchBySlug.maya
    : isSingleAddress
      ? null
      : branches[1];
  const third = hasThreeBranchLayout
    ? branchBySlug.borodinskaya
    : branches.length === 3
      ? branches[2]
      : null;

  const overlayRef = useRef(null);
  const [connectors, setConnectors] = useState({
    left: null,
    right: null,
    bottom: null,
  });
  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return undefined;
    const root = overlay.parentElement;

    const measure = () => {
      const next = {
        left: hasMarker(left?.marker)
          ? addressConnector(
              overlay,
              root?.querySelector('[data-branch-address-line="left"]'),
              left.marker,
              "left",
            )
          : null,
        right: hasMarker(right?.marker)
          ? addressConnector(
              overlay,
              root?.querySelector('[data-branch-address-line="right"]'),
              right.marker,
              "right",
            )
          : null,
        bottom: hasMarker(third?.marker)
          ? addressConnector(
              overlay,
              root?.querySelector('[data-branch-address-line="bottom"]'),
              third.marker,
              "bottom",
            )
          : null,
      };
      setConnectors((previous) =>
        previous.left?.pinX === next.left?.pinX &&
        previous.left?.pinY === next.left?.pinY &&
        previous.left?.startX === next.left?.startX &&
        previous.left?.startY === next.left?.startY &&
        previous.right?.pinX === next.right?.pinX &&
        previous.right?.pinY === next.right?.pinY &&
        previous.right?.startX === next.right?.startX &&
        previous.right?.startY === next.right?.startY &&
        previous.bottom?.pinX === next.bottom?.pinX &&
        previous.bottom?.pinY === next.bottom?.pinY &&
        previous.bottom?.startX === next.bottom?.startX &&
        previous.bottom?.startY === next.bottom?.startY
          ? previous
          : next,
      );
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(overlay);
    if (root) {
      observer.observe(root);
      root.addEventListener("scrollreveal:complete", measure);
    }

    ["left", "right", "bottom", "center-2"].forEach((side) => {
      const card = root?.querySelector(`[data-branch-card="${side}"]`);
      if (card) observer.observe(card);
    });

    let cancelled = false;
    document.fonts?.ready?.then(() => {
      if (!cancelled) measure();
    });

    const mq = window.matchMedia("(min-width: 80rem)");
    mq.addEventListener("change", measure);
    window.addEventListener("resize", measure);

    return () => {
      cancelled = true;
      observer.disconnect();
      root?.removeEventListener("scrollreveal:complete", measure);
      mq.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
    };
  }, [branches, hasThreeBranchLayout, left, right, third]);

  if (!branches.some((branch) => hasMarker(branch.marker))) return null;

  return (
    <div
      ref={overlayRef}
      className="pointer-events-none absolute inset-0 z-2 hidden lg:block"
      aria-hidden
    >
      {hasMarker(left?.marker) && (
        <ConnectorLine
          side="left"
          marker={left.marker}
          embedded={embedded}
          connector={connectors.left}
        />
      )}
      {hasMarker(right?.marker) && (
        <ConnectorLine
          side="right"
          marker={right.marker}
          embedded={embedded}
          connector={connectors.right}
        />
      )}
      {hasThreeBranchLayout && hasMarker(third?.marker) && (
        <ConnectorLine
          side="bottom"
          marker={third.marker}
          embedded={embedded}
          connector={connectors.bottom}
        />
      )}

      {branches.map((branch, index) =>
        hasMarker(branch.marker) ? (
          <span
            key={branch.id ?? branch.slug ?? index}
            className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-light"
            style={{
              left: `${branch.marker.x}%`,
              top: `${branch.marker.y}%`,
            }}
          />
        ) : null,
      )}
    </div>
  );
}
