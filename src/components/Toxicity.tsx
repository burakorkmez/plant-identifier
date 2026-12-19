import { Alert, Linking, Text, View } from 'react-native';
import colors from '@/colors.json';
import type { Match } from '@/types';
import { Icon, Notice, Tap } from './controls';

const groups = { people: 'People', dogs: 'Dogs', cats: 'Cats' };

function open(url: string) {
  Linking.openURL(url).catch(() =>
    Alert.alert(
      url.startsWith('tel:') ? 'Calls aren’t available on this device.' : 'Couldn’t open the source.',
      url.replace('tel:', ''),
    ),
  );
}

export function Toxicity({ match }: { match: Match }) {
  const { listing } = match;
  if (!listing) {
    return (
      <Notice>We couldn’t verify a toxicity record for this plant. That doesn’t mean it’s safe.</Notice>
    );
  }
  const checked = new Date(listing.checked).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return (
    <View>
      <View className="rounded-[20px] overflow-hidden gap-[2px]">
        {listing.scope === 'genus' && (
          <Notice>{`These warnings cover the genus ${match.scientific.split(' ')[0]}. Individual species may differ.`}</Notice>
        )}
        {(Object.keys(groups) as (keyof typeof groups)[]).map((group) => {
          const flagged = listing.groups.includes(group);
          const tint = flagged ? colors.alert : colors.amber;
          return (
            <View
              key={group}
              className="flex-row items-center gap-3 py-3 px-4"
              style={{ backgroundColor: flagged ? colors.blush : colors.honey }}
            >
              <Icon name={group} size={20} color={tint} />
              <Text className="font-bold text-[16px] min-w-16" style={{ color: tint }}>
                {groups[group]}
              </Text>
              <Text className="font-medium text-[15px] flex-1 text-right" style={{ color: tint }}>
                {flagged
                  ? group === 'people'
                    ? 'Listed as poisonous'
                    : 'Listed as a concern'
                  : 'No record'}
              </Text>
            </View>
          );
        })}
      </View>
      <Tap
        onPress={() => open(listing.url)}
        accessibilityRole="link"
        accessibilityLabel={`NC State Extension source for ${match.common}. Retrieved ${checked}`}
      >
        <View className="flex-row items-center flex-wrap gap-2 justify-between min-h-[48px] py-2">
          <View className="flex-row items-center gap-1">
            <Text maxFontSizeMultiplier={2} className="font-strong text-[14px] text-ink underline">
              NC State Extension
            </Text>
            <Icon name="external" size={13} />
          </View>
          <Text className="font-body text-[13px] text-moss">Retrieved {checked}</Text>
        </View>
      </Tap>
    </View>
  );
}

const helplines = [
  {
    name: 'Poison Help',
    number: '1-800-222-1222',
    tel: '+18002221222',
    note: 'Free and confidential, 24/7. Call 911 if someone is unconscious or has trouble breathing.',
  },
  {
    name: 'ASPCA Animal Poison Control',
    number: '888-426-4435',
    tel: '+18884264435',
    note: '24/7. A consultation fee may apply.',
  },
];

export function SafetyNote() {
  return (
    <View>
      <Notice>
        A photo can’t prove a plant is safe. Don’t eat it, or let children or pets near it, because of this
        result.
      </Notice>
      <Text
        maxFontSizeMultiplier={1.6}
        className="font-display text-[22px] text-ink tracking-[-0.5px] mt-6 mb-2"
        accessibilityRole="header"
      >
        Poison help (US)
      </Text>
      {helplines.map(({ name, number, tel, note }) => (
        <View key={tel} className="py-3">
          <Text maxFontSizeMultiplier={2} className="font-bold text-[17px] text-ink">
            {name}
          </Text>
          <Tap onPress={() => open('tel:' + tel)} accessibilityLabel={`Call ${name}, ${number}`}>
            <View className="flex-row items-center gap-2 min-h-12">
              <Icon name="phone" color={colors.ink} size={17} />
              <Text maxFontSizeMultiplier={2} className="font-strong text-[19px] text-ink underline">
                {number}
              </Text>
            </View>
          </Tap>
          <Text className="font-body text-[15px] text-moss leading-[21px]">{note}</Text>
        </View>
      ))}
    </View>
  );
}
