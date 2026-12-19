import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import colors from '@/colors.json';
import { Button, Icon, Sprig, Tap } from '@/components/controls';
import { ConfidenceLabel, confidenceText, openResult, PlantPhoto } from '@/components/ScanPreview';
import { scanDate } from '@/utils/date';
import { useScans } from '@/utils/scans';

export default function History() {
  const { scans, confirmDelete } = useScans();
  const { top, bottom } = useSafeAreaInsets();
  const [editing, setEditing] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const columns = fontScale > 1.25 || width < 350 ? 1 : 2;
  const cellWidth = (width - 40 - (columns - 1) * 16) / columns;

  return (
    <View className="flex-1 bg-cream" style={{ paddingTop: top + 8 }}>
      <View className="flex-row items-center gap-2 mx-5 mb-5">
        <Text
          maxFontSizeMultiplier={1.25}
          className="flex-1 font-display text-[32px] tracking-[-1px] text-ink"
          accessibilityRole="header"
        >
          Scan history
        </Text>
        {scans.length ? (
          <Tap
            onPress={() => setEditing(!editing)}
            hitSlop={8}
            contentStyle={{
              minWidth: 44,
              minHeight: 44,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text maxFontSizeMultiplier={1.4} className="font-strong text-forest text-[17px]">
              {editing ? 'Done' : 'Edit'}
            </Text>
          </Tap>
        ) : (
          <View className="w-11" />
        )}
      </View>
      <FlatList
        key={columns}
        data={scans}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        numColumns={columns}
        columnWrapperStyle={columns === 2 ? { gap: 16 } : undefined}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: bottom + 20, flexGrow: 1 }}
        renderItem={({ item: scan }) => {
          const match = scan.matches[0];
          const date = scanDate(scan.createdAt, true);
          const name = match?.common ?? 'Awaiting identification';
          return (
            <Tap
              style={{ width: cellWidth, marginBottom: 24 }}
              accessibilityLabel={`${editing ? 'Delete' : 'View'} ${name}, ${match ? confidenceText[match.confidence] + ', ' : ''} ${date}`}
              onPress={() =>
                editing
                  ? confirmDelete(scan, () => {
                      if (scans.length === 1) setEditing(false);
                    })
                  : openResult(scan.id)
              }
            >
              <View className="overflow-hidden rounded-[20px] bg-linen" style={{ aspectRatio: 1.07 }}>
                <PlantPhoto photo={scan.photos[0]} scanId={scan.id} label={name} />
                {editing ? (
                  <View className="absolute inset-0 items-center justify-center bg-black/20">
                    <View className="p-3 rounded-full bg-paper">
                      <Icon name="trash" color={colors.alert} />
                    </View>
                  </View>
                ) : null}
              </View>
              <View className="mt-[10px] px-[2px]">
                <Text
                  maxFontSizeMultiplier={2}
                  className="font-bold text-[19px] text-ink tracking-[-0.4px]"
                >
                  {name}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.9}
                  className="font-medium text-[14px] text-moss mt-[2px] mb-2"
                >
                  {date}
                </Text>
                {match && <ConfidenceLabel level={match.confidence} />}
              </View>
            </Tap>
          );
        }}
        ListEmptyComponent={
          <View className="items-center flex-1 justify-center gap-5 pb-16">
            <Sprig size={58} />
            <Text className="font-body text-[18px] text-moss text-center">
              Plants you scan will appear here.
            </Text>
            <Button icon="camera" label="Scan a plant" onPress={() => router.navigate('/scan')} />
          </View>
        }
        ListFooterComponent={
          scans.length ? (
            <View className="flex-row items-start justify-center gap-2 pt-2">
              <Icon name="lock" color={colors.moss} size={16} />
              <Text className="font-body shrink text-[14px] text-moss leading-5">
                History is saved on this phone. Deleting Folia also deletes your scans.
              </Text>
            </View>
          ) : undefined
        }
      />
    </View>
  );
}
