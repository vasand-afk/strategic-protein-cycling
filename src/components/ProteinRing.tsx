import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { Colors } from '../theme';

interface Props {
  current: number;
  floor: number;   // minimum (protein floor)
  ceiling: number; // maximum (protein ceiling)
  target: number;  // midpoint target
  color: string;
  size?: number;
}

function degreesToPoint(deg: number, radius: number, cx: number, cy: number) {
  const rad = (deg - 90) * (Math.PI / 180);
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

function proteinToDeg(protein: number, ceiling: number) {
  return Math.min((protein / ceiling) * 360, 360);
}

export function ProteinRing({ current, floor, ceiling, target, color, size = 190 }: Props) {
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const cx = size / 2;
  const cy = size / 2;

  // How much of the circle each value occupies (ceiling = full circle)
  const currentPct = Math.min(current / ceiling, 1.1);
  const floorPct = floor / ceiling;
  const targetPct = target / ceiling;
  const strokeDashoffset = circumference * (1 - Math.min(currentPct, 1));

  const belowFloor = current < floor;
  const aboveCeiling = current > ceiling;
  const inRange = !belowFloor && !aboveCeiling;

  const progressColor = aboveCeiling ? '#EF476F' : belowFloor ? Colors.carbs : color;

  // Marker positions for floor and ceiling
  const floorDeg = floorPct * 360;
  const ceilDeg = 360; // ceiling = full ring = top
  const targetDeg = targetPct * 360;

  const floorPt = degreesToPoint(floorDeg, radius, cx, cy);
  const targetPt = degreesToPoint(targetDeg, radius, cx, cy);

  const statusText = aboveCeiling ? 'Above ceiling' : belowFloor ? 'Below floor' : '✓ In range';
  const statusColor = aboveCeiling ? '#EF476F' : belowFloor ? Colors.carbs : color;

  const pct = Math.round((current / target) * 100);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        {/* Track */}
        <Circle cx={cx} cy={cy} r={radius} stroke="#E5E7EB" strokeWidth={strokeWidth} fill="none" />
        {/* Progress arc */}
        <Circle
          cx={cx} cy={cy} r={radius}
          stroke={progressColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {/* Floor marker (small white dot with color outline) */}
        <Circle cx={floorPt.x} cy={floorPt.y} r={5} fill="#FFFFFF" stroke={Colors.carbs} strokeWidth={2} />
        {/* Target marker */}
        <Circle cx={targetPt.x} cy={targetPt.y} r={4} fill={color} />
      </Svg>

      <View style={styles.center}>
        <Text style={[styles.value, { color: progressColor }]}>{Math.round(current)}g</Text>
        <Text style={styles.label}>of {target}g target</Text>
        <Text style={[styles.range, { color: Colors.textSecondary }]}>{floor}–{ceiling}g</Text>
        <Text style={[styles.status, { color: statusColor }]}>{statusText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', alignItems: 'center' },
  center: { alignItems: 'center' },
  value: { fontSize: 30, fontWeight: '800' },
  label: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  range: { fontSize: 11, marginTop: 3 },
  status: { fontSize: 12, fontWeight: '700', marginTop: 5 },
});
