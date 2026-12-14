import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { MATH_FONT_FAMILY } from "@/theme/fonts";
import type { MathNode } from "./math-ast";

export type MathRenderSize = "display" | "inline" | "compact" | "script";

const FONT_SIZE_BY_TIER: Record<MathRenderSize, number> = {
  display: 18,
  inline: 16.5,
  compact: 13.5,
  script: 11,
};

const LINE_HEIGHT_BY_TIER: Record<MathRenderSize, number> = {
  display: 24,
  inline: 22,
  compact: 17,
  script: 14,
};

function nextChildSize(size: MathRenderSize): MathRenderSize {
  if (size === "display") return "inline";
  if (size === "inline") return "compact";
  return "script";
}

function scriptChildSize(size: MathRenderSize): MathRenderSize {
  if (size === "display") return "compact";
  return "script";
}

interface MathNodesViewProps {
  nodes: MathNode[];
  color: string;
  size?: MathRenderSize;
}

function renderSingleNode(
  node: MathNode,
  color: string,
  size: MathRenderSize,
  key: string,
) {
  const fontSize = FONT_SIZE_BY_TIER[size];
  const lineHeight = LINE_HEIGHT_BY_TIER[size];
  const isDisplay = size === "display";

  switch (node.type) {
    case "text":
      return (
        <Text
          key={key}
          style={[
            styles.mathText,
            { color, fontSize, lineHeight },
          ]}
        >
          {node.value}
        </Text>
      );

    case "frac": {
      const childSize = nextChildSize(size);
      return (
        <View key={key} style={styles.fracBox}>
          <View style={styles.fracPart}>
            <MathNodesView nodes={node.num} color={color} size={childSize} />
          </View>
          <View style={[styles.fracBar, { backgroundColor: color }]} />
          <View style={styles.fracPart}>
            <MathNodesView nodes={node.den} color={color} size={childSize} />
          </View>
        </View>
      );
    }

    case "lim": {
      const subSize = scriptChildSize(size);
      const hasSub = Boolean(node.sub && node.sub.length > 0);
      // Symmetric top padding equals the net vertical extent of the subscript below `lim`
      // so `lim` stays horizontally aligned with adjacent text (`y = -2`) inside alignItems:"center" rows.
      const subNetHeight = Math.max(0, LINE_HEIGHT_BY_TIER[subSize] - 2);
      return (
        <View
          key={key}
          style={[
            styles.stackedOpBox,
            hasSub ? { paddingTop: subNetHeight } : null,
          ]}
        >
          <Text style={[styles.mathText, { color, fontSize, lineHeight }]}>
            lim
          </Text>
          {hasSub ? (
            <View style={styles.limSub}>
              <MathNodesView nodes={node.sub!} color={color} size={subSize} />
            </View>
          ) : null}
        </View>
      );
    }

    case "bigop": {
      const boundSize = scriptChildSize(size);
      const opFontSize = isDisplay ? 26 : size === "inline" ? 21 : 17;
      const hasSup = Boolean(node.sup && node.sup.length > 0);
      const hasSub = Boolean(node.sub && node.sub.length > 0);
      const boundNetHeight = Math.max(0, LINE_HEIGHT_BY_TIER[boundSize] - 3);
      return (
        <View
          key={key}
          style={[
            styles.stackedOpBox,
            hasSub && !hasSup ? { paddingTop: boundNetHeight } : null,
            hasSup && !hasSub ? { paddingBottom: boundNetHeight } : null,
          ]}
        >
          {hasSup ? (
            <View style={styles.bigopSup}>
              <MathNodesView nodes={node.sup!} color={color} size={boundSize} />
            </View>
          ) : null}
          <Text
            style={[
              styles.mathText,
              { color, fontSize: opFontSize, lineHeight: opFontSize + 2 },
            ]}
          >
            {node.symbol}
          </Text>
          {hasSub ? (
            <View style={styles.bigopSub}>
              <MathNodesView nodes={node.sub!} color={color} size={boundSize} />
            </View>
          ) : null}
        </View>
      );
    }

    case "integral": {
      const boundSize = scriptChildSize(size);
      const intFontSize = isDisplay ? 28 : size === "inline" ? 23 : 18;
      const hasBounds = Boolean(
        (node.sup && node.sup.length > 0) || (node.sub && node.sub.length > 0),
      );
      return (
        <View key={key} style={styles.integralRow}>
          <Text
            style={[
              styles.mathText,
              { color, fontSize: intFontSize, lineHeight: intFontSize + 4 },
            ]}
          >
            {node.symbol}
          </Text>
          {hasBounds ? (
            <View style={[styles.integralBounds, { minHeight: intFontSize + 2 }]}>
              <View style={styles.integralBoundTop}>
                {node.sup && node.sup.length > 0 ? (
                  <MathNodesView nodes={node.sup} color={color} size={boundSize} />
                ) : null}
              </View>
              <View style={styles.integralBoundBottom}>
                {node.sub && node.sub.length > 0 ? (
                  <MathNodesView nodes={node.sub} color={color} size={boundSize} />
                ) : null}
              </View>
            </View>
          ) : null}
        </View>
      );
    }

    case "sqrt": {
      const bodySize = size === "script" ? "script" : size;
      const svgHeight = isDisplay ? 24 : size === "inline" ? 20 : 16;
      return (
        <View key={key} style={styles.sqrtRow}>
          {node.degree && node.degree.length > 0 ? (
            <View style={styles.sqrtDegree}>
              <MathNodesView nodes={node.degree} color={color} size="script" />
            </View>
          ) : null}
          <Svg
            width={11}
            height={svgHeight}
            viewBox="0 0 11 22"
            style={styles.sqrtSvg}
          >
            <Path
              d="M 1 13 L 3.4 12 L 6.2 20.5 L 10.6 1"
              fill="none"
              stroke={color}
              strokeWidth={1.35}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
          <View style={[styles.sqrtBody, { borderTopColor: color }]}>
            <MathNodesView nodes={node.body} color={color} size={bodySize} />
          </View>
        </View>
      );
    }

    case "binom": {
      const childSize = nextChildSize(size);
      const parenFontSize = isDisplay ? 30 : 24;
      return (
        <View key={key} style={styles.binomRow}>
          <Text
            style={[
              styles.mathText,
              { color, fontSize: parenFontSize, lineHeight: parenFontSize + 4 },
            ]}
          >
            (
          </Text>
          <View style={styles.binomStack}>
            <MathNodesView nodes={node.top} color={color} size={childSize} />
            <MathNodesView nodes={node.bottom} color={color} size={childSize} />
          </View>
          <Text
            style={[
              styles.mathText,
              { color, fontSize: parenFontSize, lineHeight: parenFontSize + 4 },
            ]}
          >
            )
          </Text>
        </View>
      );
    }

    case "overline":
      return (
        <View key={key} style={[styles.overlineBox, { borderTopColor: color }]}>
          <MathNodesView nodes={node.body} color={color} size={size} />
        </View>
      );

    case "script": {
      const sSize = scriptChildSize(size);
      const hasSup = Boolean(node.sup && node.sup.length > 0);
      const hasSub = Boolean(node.sub && node.sub.length > 0);
      return (
        <View key={key} style={styles.scriptRow}>
          {node.base.length > 0 ? (
            <MathNodesView nodes={node.base} color={color} size={size} />
          ) : null}
          <View
            style={[
              styles.scriptCol,
              hasSup && !hasSub ? styles.scriptSupOnly : null,
              !hasSup && hasSub ? styles.scriptSubOnly : null,
            ]}
          >
            {hasSup ? (
              <MathNodesView nodes={node.sup!} color={color} size={sSize} />
            ) : null}
            {hasSub ? (
              <MathNodesView nodes={node.sub!} color={color} size={sSize} />
            ) : null}
          </View>
        </View>
      );
    }

    case "cases": {
      const rowSize = nextChildSize(size);
      const braceHeight = Math.max(36, node.rows.length * 24);
      return (
        <View key={key} style={styles.casesRow}>
          <Svg width={12} height={braceHeight} viewBox="0 0 12 60" preserveAspectRatio="none">
            <Path
              d="M 10 2 C 5 2, 5 6, 5 12 L 5 24 C 5 28, 3 30, 1 30 C 3 30, 5 32, 5 36 L 5 48 C 5 54, 5 58, 10 58"
              fill="none"
              stroke={color}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          </Svg>
          <View style={styles.casesBody}>
            {node.rows.map((row, rIdx) => (
              <View key={`${key}-case-${rIdx}`} style={styles.caseLine}>
                <MathNodesView nodes={row.expr} color={color} size={rowSize} />
                {row.cond && row.cond.length > 0 ? (
                  <>
                    <Text style={[styles.mathText, { color, fontSize: FONT_SIZE_BY_TIER[rowSize] }]}>
                      {",  "}
                    </Text>
                    <MathNodesView nodes={row.cond} color={color} size={rowSize} />
                  </>
                ) : null}
              </View>
            ))}
          </View>
        </View>
      );
    }
  }
}

export function MathNodesView({ nodes, color, size = "inline" }: MathNodesViewProps) {
  return (
    <View style={styles.inlineRow}>
      {nodes.map((node, idx) => renderSingleNode(node, color, size, `mn-${idx}`))}
    </View>
  );
}

/**
 * Splits a top-level MathNode array into wrappable inline chunks so long multi-step equations
 * (e.g. f'(x) = frac1 = frac2 = frac3 < 0) wrap gracefully across lines inside flexWrap paragraphs.
 */
export function renderWrappableMathNodes(
  nodes: MathNode[],
  color: string,
  size: MathRenderSize,
  keyPrefix: string,
) {
  const elements: ReturnType<typeof renderSingleNode>[] = [];
  const fontSize = FONT_SIZE_BY_TIER[size];
  const lineHeight = LINE_HEIGHT_BY_TIER[size];

  nodes.forEach((node, idx) => {
    if (node.type === "text") {
      // Split text runs on spaces so long chains wrap cleanly at operators (=, ⇒, +, -)
      const pieces = node.value.split(/( +)/).filter((p) => p.length > 0);
      pieces.forEach((piece, pIdx) => {
        elements.push(
          <Text
            key={`${keyPrefix}-t-${idx}-${pIdx}`}
            style={[styles.mathText, { color, fontSize, lineHeight }]}
          >
            {piece}
          </Text>,
        );
      });
    } else {
      elements.push(renderSingleNode(node, color, size, `${keyPrefix}-n-${idx}`));
    }
  });

  return elements;
}

const styles = StyleSheet.create({
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "nowrap",
  },
  mathText: {
    fontFamily: MATH_FONT_FAMILY,
    fontWeight: "400",
  },
  fracBox: {
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 3,
    paddingVertical: 1,
  },
  fracPart: {
    paddingHorizontal: 3,
    alignItems: "center",
  },
  fracBar: {
    height: 1.25,
    minWidth: 16,
    alignSelf: "stretch",
    marginVertical: 2,
  },
  stackedOpBox: {
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 3,
  },
  limSub: {
    marginTop: -2,
  },
  bigopSup: {
    marginBottom: -3,
  },
  bigopSub: {
    marginTop: -3,
  },
  integralRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 2,
  },
  integralBounds: {
    justifyContent: "space-between",
    marginLeft: 1,
  },
  integralBoundTop: {
    alignItems: "flex-start",
  },
  integralBoundBottom: {
    alignItems: "flex-start",
  },
  sqrtRow: {
    flexDirection: "row",
    alignItems: "stretch",
    marginHorizontal: 2,
  },
  sqrtDegree: {
    alignSelf: "flex-start",
    marginRight: -3,
    marginTop: -2,
  },
  sqrtSvg: {
    marginRight: -1,
    alignSelf: "stretch",
  },
  sqrtBody: {
    borderTopWidth: 1.25,
    paddingTop: 1,
    paddingHorizontal: 3,
    justifyContent: "center",
  },
  binomRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 2,
  },
  binomStack: {
    alignItems: "center",
    paddingHorizontal: 2,
    gap: 1,
  },
  overlineBox: {
    borderTopWidth: 1.2,
    paddingTop: 1,
    paddingHorizontal: 1,
  },
  scriptRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  scriptCol: {
    justifyContent: "space-between",
    marginLeft: 1,
  },
  scriptSupOnly: {
    marginBottom: 7,
  },
  scriptSubOnly: {
    marginTop: 7,
  },
  casesRow: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 3,
  },
  casesBody: {
    marginLeft: 4,
    gap: 4,
  },
  caseLine: {
    flexDirection: "row",
    alignItems: "center",
  },
});

