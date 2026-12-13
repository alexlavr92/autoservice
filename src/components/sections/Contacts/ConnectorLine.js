export default function ConnectorLine({
  side,
  marker,
  embedded = false,
  width = 0,
  height = 0,
  connector = null,
}) {
  if (connector) {
    const { startX, startY, pinX, pinY, width: viewWidth, height: viewHeight, side: connectorSide } = connector;
    const round = (value) => Math.round(value * 10) / 10;
    let path;

    if (connectorSide === 'left') {
      const radius = 14;
      const turnX = pinX >= startX ? pinX - radius : pinX + radius;
      const curveY = pinY < startY ? startY - radius : startY + radius;
      path = `M ${round(startX)} ${round(startY)} H ${round(turnX)} Q ${round(pinX)} ${round(startY)} ${round(pinX)} ${round(curveY)} V ${round(pinY)}`;
    } else if (connectorSide === 'right') {
      const radius = 14;
      const turnX = pinX <= startX ? pinX + radius : pinX - radius;
      const curveY = pinY < startY ? startY - radius : startY + radius;
      path = `M ${round(startX)} ${round(startY)} H ${round(turnX)} Q ${round(pinX)} ${round(startY)} ${round(pinX)} ${round(curveY)} V ${round(pinY)}`;
    } else {
      const radius = 14;
      const horizontalTurnX = pinX > startX ? pinX - radius : pinX + radius;
      path = `M ${round(startX)} ${round(startY)} H ${round(horizontalTurnX)} Q ${round(pinX)} ${round(startY)} ${round(pinX)} ${round(startY - radius)} V ${round(pinY)}`;
    }

    return (
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full text-primary"
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <path
          d={path}
          stroke="currentColor"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }

  const LEFT = {
    path: embedded
      ? "M521 0V7.72727C521 13.2501 516.523 17.7273 511 17.7273H11C5.47716 17.7273 1 22.2044 1 27.7273V32.5"
      : "M365 0L365 199C365 204.523 360.523 209 355 209L19.1349 209C13.6121 209 9.13492 204.523 9.13492 199V145.135C9.13492 140.09 5.04508 136 0 136",
    viewBox: embedded ? "0 0 522 40" : "0 0 366 210",
    /** Anchor = right end of path (marker) */
    anchorX: 365 / 366,
    anchorY: 0,
  };

  const RIGHT = {
    path: embedded
      ? "M540 0V13.5C540 19.0228 535.523 23.5 530 23.5H11C5.47717 23.5 1 19.0228 1 13.5V0"
      : "M1.00034 48V28.66C1.00034 23.1372 5.47748 18.66 11.0003 18.66L379.859 18.66C384.735 18.66 388.688 14.7067 388.688 9.83C388.688 4.95334 392.642 1 397.518 1H416.5H444.5",
    viewBox: embedded ? "0 0 541 25" : "0 0 445 48",
    /** Anchor = left end of path (marker) */
    anchorX: embedded ? 1 / 541 : 1 / 445,
    anchorY: 0,
  };

  const BOTTOM = {
    path: "M107 0V134C107 139.523 102.523 144 97 144H0",
    viewBox: "0 0 108 145",
    anchorX: 107 / 108,
    anchorY: 0,
  };

  const cfg = side === "left" ? LEFT : side === "right" ? RIGHT : BOTTOM;
  const isLeft = side === "left";
  const isBottom = side === "bottom";

  if (isBottom) {
    return (
      <svg
        className="absolute h-auto text-primary"
        style={{
          left: `${marker.x}%`,
          top: `${marker.y}%`,
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate(-${cfg.anchorX * 100}%, 0%)`,
        }}
        viewBox={cfg.viewBox}
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden
      >
        <path
          d={cfg.path}
          stroke="currentColor"
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
          fill="none"
        />
      </svg>
    );
  }

  return (
    <svg
      className="absolute h-auto text-primary"
      style={{
        left: `${marker.x}%`,
        top: `${marker.y}%`,
        width: `${width}px`,
        transform: `translate(-${cfg.anchorX * 100}%, -${cfg.anchorY * 100}%)`,
      }}
      viewBox={cfg.viewBox}
      preserveAspectRatio={isLeft ? "xMaxYMin meet" : "xMinYMin meet"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <path
        d={cfg.path}
        stroke="currentColor"
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
        fill="none"
      />
    </svg>
  );
}
