import React from "react";

function getOriginFill(parentalOrigin) {
  return parentalOrigin === "maternal" ? "#e85d7f" : "#5b8def";
}

function getOutlineColor() {
  return "#2f3b52";
}

function getExchangedFill(parentalOrigin) {
  return parentalOrigin === "maternal" ? "#5b8def" : "#e85d7f";
}

function resolveChromatidData(chromosome, index) {
  if (Array.isArray(chromosome?.sisterChromatids) && chromosome.sisterChromatids[index]) {
    return chromosome.sisterChromatids[index];
  }

  if (Array.isArray(chromosome?.chromatids) && chromosome.chromatids[index]) {
    return {
      parentalOrigin:
        chromosome.chromatids[index]?.parentalOrigin ??
        chromosome?.parentalOrigin ??
        "paternal",
      exchangedArm:
        chromosome.chromatids[index]?.exchangedArm ??
        (chromosome.chromatids[index]?.recombinant ? "lower" : null),
    };
  }

  return {
    parentalOrigin: chromosome?.parentalOrigin ?? "paternal",
    exchangedArm: chromosome?.exchangedArm ?? (chromosome?.recombinant ? "lower" : null),
  };
}

function drawArmBase({
  cx,
  y,
  armHeight,
  armWidth,
  capRadius,
  fill,
  stroke,
}) {
  const x = cx - armWidth / 2;
  return (
    <rect
      x={x}
      y={y}
      width={armWidth}
      height={armHeight}
      rx={capRadius}
      fill={fill}
      stroke={stroke}
      strokeWidth="1.2"
    />
  );
}

function drawExchangedSegment({
  cx,
  y,
  armHeight,
  armWidth,
  capRadius,
  exchangedFill,
  armType,
}) {
  const x = cx - armWidth / 2;
  const exchangedSegmentHeight = Math.max(armHeight * 0.45, 8);

  if (armType === "upper") {
    return (
      <rect
        x={x}
        y={y}
        width={armWidth}
        height={exchangedSegmentHeight}
        rx={Math.min(capRadius, 2.5)}
        fill={exchangedFill}
        stroke="none"
      />
    );
  }

  return (
    <rect
      x={x}
      y={y + armHeight - exchangedSegmentHeight}
      width={armWidth}
      height={exchangedSegmentHeight}
      rx={Math.min(capRadius, 2.5)}
      fill={exchangedFill}
      stroke="none"
    />
  );
}

function drawChromatid({
  cx,
  y,
  resolvedHeight,
  chromatidWidth,
  centromereRadius,
  capRadius,
  chromatid,
  stroke,
  selected = false,
  interactive = false,
  interactionPaddingX = 12,
  onClick,
}) {
  const fill = getOriginFill(chromatid.parentalOrigin);
  const exchangedFill = getExchangedFill(chromatid.parentalOrigin);

  const upperArmHeight = resolvedHeight * 0.34;
  const lowerArmHeight = resolvedHeight * 0.34;
  const armCentromereOverlap = Math.max(0.8, chromatidWidth * 0.08);

  const upperY = y - upperArmHeight - centromereRadius + armCentromereOverlap;
  const lowerY = y + centromereRadius - armCentromereOverlap;

  const totalHeight = upperArmHeight + lowerArmHeight + centromereRadius * 2;
  const hitWidth = chromatidWidth + interactionPaddingX;

  return (
    <g>
      {drawArmBase({
        cx,
        y: upperY,
        armHeight: upperArmHeight,
        armWidth: chromatidWidth,
        capRadius,
        fill,
        stroke,
      })}
      {chromatid.exchangedArm === "upper"
        ? drawExchangedSegment({
            cx,
            y: upperY,
            armHeight: upperArmHeight,
            armWidth: chromatidWidth,
            capRadius,
            exchangedFill,
            armType: "upper",
          })
        : null}

      {drawArmBase({
        cx,
        y: lowerY,
        armHeight: lowerArmHeight,
        armWidth: chromatidWidth,
        capRadius,
        fill,
        stroke,
      })}
      {chromatid.exchangedArm === "lower"
        ? drawExchangedSegment({
            cx,
            y: lowerY,
            armHeight: lowerArmHeight,
            armWidth: chromatidWidth,
            capRadius,
            exchangedFill,
            armType: "lower",
          })
        : null}

      {selected ? (
        <rect
          x={cx - hitWidth / 2}
          y={y - totalHeight / 2}
          width={hitWidth}
          height={totalHeight}
          rx="10"
          fill="none"
          stroke="#2bb673"
          strokeWidth="3"
          pointerEvents="none"
        />
      ) : null}

      {interactive ? (
        <rect
          x={cx - hitWidth / 2}
          y={y - totalHeight / 2}
          width={hitWidth}
          height={totalHeight}
          rx="10"
          fill="transparent"
          style={{ cursor: "pointer" }}
          onClick={onClick}
        />
      ) : null}
    </g>
  );
}

export default function ChromosomeGlyph({
  chromosome,
  x = 0,
  y = 0,
  height,
  chromatidWidth = 10,
  chromatidGap = 4,
  chromatidSpacingMode = "compact", // compact | separated
  chromatidInteractionPadding = 12,
  rotation = 0,
  selectedChromatidIndices = [],
  interactiveChromatids = false,
  onChromatidClick,
  showLabel = true,
}) {
  if (!chromosome) return null;

  const resolvedHeight = height ?? chromosome.displayHeight ?? 120;
  const stroke = getOutlineColor();
  const isReplicated = chromosome.replicated !== false;

  const centromereRadius = Math.max(5.2, Math.min(8.2, resolvedHeight * 0.06));
  const capRadius = Math.max(2.2, chromatidWidth * 0.42);

  const label = String(chromosome.homologGroup ?? "");
  const labelFontSize = Math.max(11, Math.min(18, resolvedHeight * 0.19));
  const labelOffsetY = resolvedHeight * 0.58;

  const pairedOffset =
    chromatidSpacingMode === "separated"
      ? chromatidWidth + chromatidGap
      : (chromatidWidth + chromatidGap) / 2;

  const leftChromatid = resolveChromatidData(chromosome, 0);
  const rightChromatid = resolveChromatidData(chromosome, 1);

  const selectedSet = new Set(selectedChromatidIndices);

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
      {showLabel && label ? (
        <text
          x={0}
          y={-labelOffsetY}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={labelFontSize}
          fontWeight="800"
          fill={stroke}
          stroke="#ffffff"
          strokeWidth="2.2"
          paintOrder="stroke fill"
          style={{ userSelect: "none", pointerEvents: "none" }}
        >
          {label}
        </text>
      ) : null}

      {isReplicated ? (
        <>
          {drawChromatid({
            cx: -pairedOffset / 2,
            y: 0,
            resolvedHeight,
            chromatidWidth,
            centromereRadius,
            capRadius,
            chromatid: leftChromatid,
            stroke,
            selected: selectedSet.has(0),
            interactive: interactiveChromatids,
            interactionPaddingX: chromatidInteractionPadding,
            onClick: () => onChromatidClick?.(0),
          })}
          {drawChromatid({
            cx: pairedOffset / 2,
            y: 0,
            resolvedHeight,
            chromatidWidth,
            centromereRadius,
            capRadius,
            chromatid: rightChromatid,
            stroke,
            selected: selectedSet.has(1),
            interactive: interactiveChromatids,
            interactionPaddingX: chromatidInteractionPadding,
            onClick: () => onChromatidClick?.(1),
          })}
        </>
      ) : (
        drawChromatid({
          cx: 0,
          y: 0,
          resolvedHeight,
          chromatidWidth,
          centromereRadius,
          capRadius,
          chromatid: leftChromatid,
          stroke,
          selected: selectedSet.has(0),
          interactive: interactiveChromatids,
          interactionPaddingX: chromatidInteractionPadding,
          onClick: () => onChromatidClick?.(0),
        })
      )}

      <circle
        cx={0}
        cy={0}
        r={centromereRadius}
        fill="#ffffff"
        stroke={stroke}
        strokeWidth="1.4"
      />
    </g>
  );
}
