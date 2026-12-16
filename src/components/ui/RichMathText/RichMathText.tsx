import { useMemo, type ReactNode } from "react";
import { ScrollView, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";
import { MathNodesView, renderWrappableMathNodes } from "./MathNodeView";
import { parseRichMathBlocks, type InlineSegment, type MathInlinePart } from "./math-parser";
import { styles } from "./RichMathText.styles";

export interface RichMathTextProps {
  content: string;
  textStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  color?: string;
}

function renderMathParts(parts: MathInlinePart[], mathColor: string, keyPrefix: string) {
  return parts.map((part, pIdx) => {
    if (part.kind === "sup") {
      return (
        <Text key={`${keyPrefix}-sup-${pIdx}`} style={[styles.mathSup, { color: mathColor }]}>
          {part.value}
        </Text>
      );
    }
    if (part.kind === "sub") {
      return (
        <Text key={`${keyPrefix}-sub-${pIdx}`} style={[styles.mathSub, { color: mathColor }]}>
          {part.value}
        </Text>
      );
    }
    return (
      <Text key={`${keyPrefix}-txt-${pIdx}`} style={styles.mathPartText}>
        {part.value}
      </Text>
    );
  });
}

function renderFlowParagraph(
  segments: InlineSegment[],
  baseTextColor: string,
  primaryDark: string,
  primaryTintSurface: string,
  textStyle: StyleProp<TextStyle>,
  blockIdx: number,
) {
  const items: ReactNode[] = [];

  segments.forEach((seg, sIdx) => {
    if (seg.type === "inline_math") {
      if (seg.has2DStructure) {
        items.push(
          ...renderWrappableMathNodes(seg.nodes, primaryDark, "inline", `fm-${blockIdx}-${sIdx}`),
        );
      } else {
        items.push(
          <Text
            key={`fms-${blockIdx}-${sIdx}`}
            style={[styles.inlineMath, { color: primaryDark }]}
          >
            {seg.parts.length > 0
              ? renderMathParts(seg.parts, primaryDark, `fmp-${blockIdx}-${sIdx}`)
              : seg.formatted}
          </Text>,
        );
      }
      return;
    }

    if (seg.type === "inline_code") {
      items.push(
        <Text
          key={`fc-${blockIdx}-${sIdx}`}
          style={[
            styles.inlineCode,
            { color: primaryDark, backgroundColor: primaryTintSurface },
          ]}
        >
          {` ${seg.value} `}
        </Text>,
      );
      return;
    }

    if (seg.type === "bold") {
      const words = seg.value.split(/(\s+)/).filter((w) => w.length > 0);
      words.forEach((word, wIdx) => {
        if (/^\s+$/.test(word)) {
          items.push(
            <Text key={`fbs-${blockIdx}-${sIdx}-${wIdx}`} style={[styles.paragraph, textStyle]}>
              {" "}
            </Text>,
          );
        } else {
          items.push(
            <Text
              key={`fb-${blockIdx}-${sIdx}-${wIdx}`}
              style={[styles.paragraph, styles.bold, { color: baseTextColor }, textStyle]}
            >
              {word}
            </Text>,
          );
        }
      });
      return;
    }

    // Split plain text into word tokens preserving trailing spaces so lines wrap cleanly around 2D fractions/limits
    const tokens = seg.value.match(/\S+\s*|\s+/g) ?? [seg.value];
    tokens.forEach((token, tIdx) => {
      if (token.includes("\n")) {
        items.push(<View key={`fbr-${blockIdx}-${sIdx}-${tIdx}`} style={styles.flowLineBreak} />);
        const afterBreak = token.replace(/\n+/g, "");
        if (afterBreak) {
          items.push(
            <Text
              key={`fta-${blockIdx}-${sIdx}-${tIdx}`}
              style={[styles.paragraph, { color: baseTextColor }, textStyle]}
            >
              {afterBreak}
            </Text>,
          );
        }
        return;
      }
      items.push(
        <Text
          key={`ft-${blockIdx}-${sIdx}-${tIdx}`}
          style={[styles.paragraph, { color: baseTextColor }, textStyle]}
        >
          {token}
        </Text>,
      );
    });
  });

  return (
    <View key={`fp-${blockIdx}`} style={styles.flowParagraph}>
      {items}
    </View>
  );
}

export function RichMathText({ content, textStyle, containerStyle, color }: RichMathTextProps) {
  const { colors } = useAppTheme();
  const blocks = useMemo(() => parseRichMathBlocks(content), [content]);
  const baseTextColor = color ?? colors.textPrimary;

  if (blocks.length === 0) return null;

  return (
    <View style={[styles.container, containerStyle]}>
      {blocks.map((block, idx) => {
        if (block.type === "code") {
          return (
            <ScrollView
              key={`code-${idx}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={[
                styles.codeBlock,
                { backgroundColor: colors.canvas, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.codeText, { color: colors.textPrimary }]}>
                {block.content}
              </Text>
            </ScrollView>
          );
        }

        if (block.type === "math_block") {
          return (
            <ScrollView
              key={`math-${idx}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.mathBlockScrollContent}
              style={[
                styles.mathBlock,
                { backgroundColor: colors.primaryTintSurface, borderColor: colors.border },
              ]}
            >
              {block.nodes.length > 0 ? (
                <MathNodesView nodes={block.nodes} color={colors.primaryDark} size="display" />
              ) : (
                <Text style={[styles.mathBlockText, { color: colors.primaryDark }]}>
                  {block.formatted}
                </Text>
              )}
            </ScrollView>
          );
        }

        if (block.type === "table") {
          return (
            <ScrollView
              key={`table-${idx}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={[styles.tableScroll, { borderColor: colors.border }]}
            >
              <View>
                <View style={[styles.tableRow, { backgroundColor: colors.primaryTintSurface }]}>
                  {block.headers.map((header, cIdx) => (
                    <View
                      key={`th-${cIdx}`}
                      style={[styles.tableCell, { borderColor: colors.border }]}
                    >
                      <Text style={[styles.tableHeaderText, { color: colors.textPrimary }]}>
                        {header}
                      </Text>
                    </View>
                  ))}
                </View>
                {block.rows.map((row, rIdx) => (
                  <View
                    key={`tr-${rIdx}`}
                    style={[styles.tableRow, { backgroundColor: colors.surface }]}
                  >
                    {row.map((cell, cIdx) => (
                      <View
                        key={`td-${rIdx}-${cIdx}`}
                        style={[styles.tableCell, { borderColor: colors.border }]}
                      >
                        <Text style={[styles.tableCellText, { color: colors.textSecondary }]}>
                          {cell}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
              </View>
            </ScrollView>
          );
        }

        if (block.has2DMath) {
          return renderFlowParagraph(
            block.segments,
            baseTextColor,
            colors.primaryDark,
            colors.primaryTintSurface,
            textStyle,
            idx,
          );
        }

        return (
          <Text
            key={`p-${idx}`}
            style={[styles.paragraph, { color: baseTextColor }, textStyle]}
          >
            {block.segments.map((seg, sIdx) => {
              if (seg.type === "bold") {
                return (
                  <Text key={sIdx} style={styles.bold}>
                    {seg.value}
                  </Text>
                );
              }
              if (seg.type === "inline_code") {
                return (
                  <Text
                    key={sIdx}
                    style={[
                      styles.inlineCode,
                      {
                        color: colors.primaryDark,
                        backgroundColor: colors.primaryTintSurface,
                      },
                    ]}
                  >
                    {` ${seg.value} `}
                  </Text>
                );
              }
              if (seg.type === "inline_math") {
                return (
                  <Text
                    key={sIdx}
                    style={[styles.inlineMath, { color: colors.primaryDark }]}
                  >
                    {seg.parts.length > 0
                      ? renderMathParts(seg.parts, colors.primaryDark, `im-${idx}-${sIdx}`)
                      : seg.formatted}
                  </Text>
                );
              }
              return <Text key={sIdx}>{seg.value}</Text>;
            })}
          </Text>
        );
      })}
    </View>
  );
}
