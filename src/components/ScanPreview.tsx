import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import colors from '@/colors.json';
import { Icon, Tap } from './controls';
import type { Confidence, Photo, Scan } from '@/types';
import { scanDate } from '@/utils/date';
import { photoUri } from '@/utils/scans';

export function PlantPhoto({
  photo,
  scanId,
  label,
  contain = false,
}: {
  photo: Photo;
  scanId: string;
  label: string;
  contain?: boolean;
}) {
  const uri = 'uri' in photo ? photo.uri : photoUri(scanId, photo.file);
  return (
    <Image
      source={{ uri }}
      contentFit={contain ? 'contain' : 'cover'}
      style={StyleSheet.absoluteFill}
      accessible
      accessibilityLabel={label}
    />
  );
}

export const confidenceText = {
  likely: 'Likely match',
  possible: 'Possible match',
  unsure: 'We’re not sure',
};

export function ConfidenceLabel({ level }: { level: Confidence }) {
  const likely = level === 'likely';
  const color = likely ? colors.forest : colors.amber;
  return (
    <View
      className="self-start flex-row items-center rounded-full px-[9px] py-[4px] gap-[5px]"
      style={{ backgroundColor: likely ? colors.sage : colors.honey }}
    >
      <Icon name={level} size={14} color={color} />
      <Text maxFontSizeMultiplier={1.75} className="font-strong text-[13px] shrink" style={{ color }}>
        {confidenceText[level]}
      </Text>
    </View>
  );
}

export function openResult(id: string) {
  router.push({ pathname: '/results/[id]', params: { id } });
}

export function ScanRow({ scan }: { scan: Scan }) {
  const { width, fontScale } = useWindowDimensions();
  const wideText = fontScale > 1.15 || width < 365;
  const match = scan.matches[0];
  const date = scanDate(scan.createdAt);
  const name = match?.common ?? 'Awaiting identification';
  return (
    <Tap
      onPress={() => openResult(scan.id)}
      accessibilityLabel={`${name}, ${match ? match.scientific + ', ' + confidenceText[match.confidence] + ', ' : ''}${date}`}
    >
      <View className="flex-row gap-4 items-center py-[10px]">
        <View className="bg-linen rounded-[18px] overflow-hidden" style={{ width: 82, height: 82 }}>
          <PlantPhoto photo={scan.photos[0]} label={name} scanId={scan.id} />
        </View>
        <View className="flex-1 items-start">
          <Text
            maxFontSizeMultiplier={1.65}
            className="font-bold text-[20px] leading-[25px] tracking-[-0.45px] text-ink"
          >
            {name}
          </Text>
          <Text maxFontSizeMultiplier={1.8} className="font-latin text-[15px] text-moss mt-[1px]">
            {match?.scientific ?? 'Tap to review photos'}
          </Text>
          {match && (
            <View className="mt-2">
              <ConfidenceLabel level={match.confidence} />
            </View>
          )}
          {wideText && (
            <Text maxFontSizeMultiplier={1.8} className="text-moss font-medium mt-1 text-[13px]">
              {date}
            </Text>
          )}
        </View>
        <View className="flex-row items-center gap-[8px]">
          {!wideText && <Text className="font-medium text-[14px] text-moss">{date}</Text>}
          <Icon name="next" size={14} color={colors.moss} />
        </View>
      </View>
    </Tap>
  );
}
