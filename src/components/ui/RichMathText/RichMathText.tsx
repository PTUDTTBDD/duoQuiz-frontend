import { useMemo } from "react";
import { ScrollView, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";
import { parseRichMathBlocks } from "./math-parser";
import { styles } from "./RichMathText.styles";

export interface RichMathTextProps {
  content: string;
  textStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  color?: string;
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
            <View
              key={`math-${idx}`}
              style={[
                styles.mathBlock,
                { backgroundColor: colors.primaryTintSurface, borderColor: colors.border },
              ]}
            >
              {block.fraction ? (
                <View style={styles.fractionBox}>
                  <Text style={[styles.mathBlockText, { color: colors.primaryDark }]}>
                    {block.fraction.num}
                  </Text>
                  <View
                    style={[styles.fractionLine, { backgroundColor: colors.primaryDark }]}
                  />
                  <Text style={[styles.mathBlockText, { color: colors.primaryDark }]}>
                    {block.fraction.den}
                  </Text>
                </View>
              ) : (
                <Text style={[styles.mathBlockText, { color: colors.primaryDark }]}>
                  {block.formatted}
                </Text>
              )}
            </View>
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
                    {seg.formatted}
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

