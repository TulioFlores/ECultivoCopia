const fs = require('fs');

const convert = (svgPath, outPath, componentName) => {
  const svg = fs.readFileSync(svgPath, 'utf8');
  const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
  const styles = {};
  for (const m of svg.matchAll(/\.(\w+)\s*\{\s*fill:\s*(#[0-9a-fA-F]+)\s*\}/g)) {
    styles[m[1]] = m[2];
  }
  const paths = [];
  for (const m of svg.matchAll(/<path[^>]*class="(\w+)"[^>]*d="([^"]+)"/g)) {
    paths.push({ fill: styles[m[1]], d: m[2] });
  }
  const pathElements = paths
    .map((p) => `    <Path fill="${p.fill}" d="${p.d}" />`)
    .join('\n');

  const out = `import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface Props {
  width?: number;
  height?: number;
}

export default function ${componentName}({ width = 48, height = 48 }: Props) {
  return (
    <Svg width={width} height={height} viewBox="${viewBox}">
${pathElements}
    </Svg>
  );
}
`;
  fs.writeFileSync(outPath, out);
  console.log(`OK ${componentName}: ${paths.length} paths, styles:`, styles);
};

convert(
  '../ecultivo-web/public/logo_ecultivo.svg',
  'components/brand/Logo.tsx',
  'Logo'
);
convert(
  '../ecultivo-web/public/abeja.svg',
  'components/brand/Bee.tsx',
  'Bee'
);
