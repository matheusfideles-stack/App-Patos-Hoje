import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { typeScale } from '../theme/typography';

/**
 * Renderizador leve do HTML produzido pelo editor do painel
 * (p, h2, h3, ul, ol, li, strong, em, blockquote, a como texto).
 * Mantém a leitura confortável sem dependências pesadas de WebView.
 */

interface Block {
  type: 'p' | 'h2' | 'h3' | 'li' | 'blockquote';
  segments: Segment[];
  ordered?: boolean;
  index?: number;
}

interface Segment {
  text: string;
  bold?: boolean;
  italic?: boolean;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function parseInline(html: string): Segment[] {
  const segments: Segment[] = [];
  const regex = /<(strong|b|em|i)>([\s\S]*?)<\/\1>|([^<]+)|<[^>]+>/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    if (match[1] && match[2] !== undefined) {
      const inner = match[2].replace(/<[^>]+>/g, '');
      segments.push({
        text: decodeEntities(inner),
        bold: match[1] === 'strong' || match[1] === 'b',
        italic: match[1] === 'em' || match[1] === 'i',
      });
    } else if (match[3]) {
      segments.push({ text: decodeEntities(match[3]) });
    }
  }
  return segments;
}

function parseBlocks(html: string): Block[] {
  const blocks: Block[] = [];
  const blockRegex = /<(p|h2|h3|blockquote)>([\s\S]*?)<\/\1>|<(ul|ol)>([\s\S]*?)<\/\3>/g;
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(html)) !== null) {
    if (match[1]) {
      const segments = parseInline(match[2]);
      if (segments.some((s) => s.text.trim())) {
        blocks.push({ type: match[1] as Block['type'], segments });
      }
    } else if (match[3]) {
      const ordered = match[3] === 'ol';
      const liRegex = /<li>([\s\S]*?)<\/li>/g;
      let li: RegExpExecArray | null;
      let index = 1;
      while ((li = liRegex.exec(match[4])) !== null) {
        blocks.push({ type: 'li', segments: parseInline(li[1]), ordered, index: index++ });
      }
    }
  }
  if (blocks.length === 0 && html.trim()) {
    // conteúdo sem tags — trata como parágrafos separados por linha
    for (const line of html.split(/\n+/)) {
      if (line.trim()) blocks.push({ type: 'p', segments: [{ text: decodeEntities(line.trim()) }] });
    }
  }
  return blocks;
}

export function HtmlContent({ html }: { html: string }) {
  const { colors, fontScale } = useTheme();
  const blocks = parseBlocks(html);
  const bodySize = typeScale.body * fontScale;

  return (
    <View>
      {blocks.map((block, i) => {
        const textNodes = block.segments.map((seg, j) => (
          <Text
            key={j}
            style={[
              seg.bold && styles.bold,
              seg.italic && styles.italic,
            ]}
          >
            {seg.text}
          </Text>
        ));

        if (block.type === 'h2' || block.type === 'h3') {
          return (
            <Text
              key={i}
              style={[
                styles.heading,
                {
                  color: colors.text,
                  fontSize: (block.type === 'h2' ? typeScale.title : typeScale.subtitle) * fontScale,
                },
              ]}
            >
              {textNodes}
            </Text>
          );
        }
        if (block.type === 'li') {
          return (
            <View key={i} style={styles.listItem}>
              <Text style={{ color: colors.primary, fontSize: bodySize, lineHeight: bodySize * 1.55 }}>
                {block.ordered ? `${block.index}.` : '•'}
              </Text>
              <Text style={[styles.listText, { color: colors.text, fontSize: bodySize, lineHeight: bodySize * 1.55 }]}>
                {textNodes}
              </Text>
            </View>
          );
        }
        if (block.type === 'blockquote') {
          return (
            <View key={i} style={[styles.quote, { borderLeftColor: colors.primary, backgroundColor: colors.surfaceAlt }]}>
              <Text style={{ color: colors.textSecondary, fontSize: bodySize, lineHeight: bodySize * 1.55, fontStyle: 'italic' }}>
                {textNodes}
              </Text>
            </View>
          );
        }
        return (
          <Text
            key={i}
            style={[styles.paragraph, { color: colors.text, fontSize: bodySize, lineHeight: bodySize * 1.6 }]}
          >
            {textNodes}
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  paragraph: { marginBottom: 14 },
  heading: { fontWeight: '700', marginTop: 10, marginBottom: 10 },
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  listItem: { flexDirection: 'row', gap: 8, marginBottom: 8, paddingLeft: 4 },
  listText: { flex: 1 },
  quote: { borderLeftWidth: 3, padding: 12, borderRadius: 8, marginBottom: 14 },
});
