import { CameraView, useCameraPermissions } from 'expo-camera';
import { isDevice } from 'expo-device';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router, useIsFocused, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Modal, StyleSheet, Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import colors from '@/colors.json';
import { Button, CircleButton, goBack, Icon, Tap } from '@/components/controls';
import { CameraDock, Viewfinder } from '@/components/ScannerControls';
import { LibraryScanner } from '@/components/LibraryScanner';
import type { Failure, Photo } from '@/types';
import { identifyPhotos, errors } from '@/utils/identify';
import { discardDraft, preparePhoto } from '@/utils/photos';
import { useScans } from '@/utils/scans';

const hints = [
  'Start with one leaf',
  'Add a flower or fruit if there is one',
  'Now the whole plant',
  'Tap a photo to remove it',
];

export default function Scanner() {
  const { top } = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { scans, save } = useScans();
  const previous = scans.find((item) => item.id === id);
  const [photos, setPhotos] = useState<Photo[]>(previous?.photos ?? []);
  const [busy, setBusy] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [failure, setFailure] = useState<Failure>();
  const [flash, setFlash] = useState(false);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const camera = useRef<CameraView>(null);
  const focused = useIsFocused();
  const reduce = useReducedMotion();
  const [permission, request, refresh] = useCameraPermissions();
  const active = useRef<AbortController | null>(null);
  const denied = permission?.status === 'denied';
  const library = !isDevice || denied || unavailable;

  useEffect(
    () => () => {
      active.current?.abort();
      active.current = null;
    },
    [],
  );

  useEffect(() => {
    if (focused && isDevice && permission?.status === 'undetermined') request();
    if (!focused) setReady(false);
  }, [focused, permission, request]);

  useEffect(() => {
    if (!isDevice) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  function add(incoming: Photo[]) {
    setPhotos((current) => [...current, ...incoming].slice(0, 3));
  }

  async function choose() {
    if (busy || photos.length >= 3) return;
    setBusy(true);
    try {
      const selection = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: photos.length < 2,
        selectionLimit: 3 - photos.length,
        orderedSelection: true,
        quality: 1,
      });
      if (!selection.canceled) {
        const picked = [];
        for (const asset of selection.assets.slice(0, 3 - photos.length)) {
          picked.push(await preparePhoto(asset));
        }
        add(picked);
      }
    } catch {
      Alert.alert('Couldn’t open the photo', 'Please choose another photo.');
    } finally {
      setBusy(false);
    }
  }

  async function capture() {
    if (busy || photos.length >= 3) return;
    if (!reduce) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!camera.current || !ready) return;
    setBusy(true);
    try {
      const picture = await camera.current.takePictureAsync({ quality: 1 });
      add([await preparePhoto(picture)]);
    } catch {
      Alert.alert('Couldn’t take a photo', 'Try again or choose one from Photos.');
    } finally {
      setBusy(false);
    }
  }

  function closeScanner() {
    photos.filter((photo) => !previous?.photos.includes(photo)).forEach(discardDraft);
    setPhotos([]);
    setFlash(false);
    goBack();
  }

  function cancel() {
    active.current?.abort();
    active.current = null;
    setComparing(false);
    setFailure(undefined);
  }

  async function identify() {
    if (busy || !photos.length || active.current) return;
    setFailure(undefined);
    setComparing(true);
    const controller = new AbortController();
    active.current = controller;
    const timeout = setTimeout(() => controller.abort(), 35_000);
    try {
      const result = await identifyPhotos(photos, previous?.id ?? '', controller.signal);
      if (active.current !== controller) return;
      if (controller.signal.aborted) return setFailure('offline');
      if (typeof result === 'string') return setFailure(result);
      const now = Date.now();
      const scan = {
        id: previous?.id ?? String(now),
        createdAt: previous?.createdAt ?? now,
        photos,
        ...result,
      };
      save(scan);
      const route = { pathname: '/results/[id]', params: { id: scan.id } } as const;
      if (previous) router.dismissTo(route);
      else {
        setPhotos([]);
        router.push(route);
      }
    } catch {
      if (active.current === controller) setFailure('offline');
    } finally {
      clearTimeout(timeout);
      if (active.current === controller) {
        active.current = null;
        setComparing(false);
      }
    }
  }

  if (id && !previous)
    return (
      <View className="flex-1 bg-cream justify-center items-center gap-5">
        <Text className="text-ink font-body text-[18px]">This scan is no longer available.</Text>
        <Button icon="back" label="Go back" onPress={goBack} />
      </View>
    );

  const controls = {
    scanId: previous?.id ?? '',
    photos,
    busy,
    choose,
    identify,
    remove: (i: number) => {
      if (!previous?.photos.includes(photos[i])) discardDraft(photos[i]);
      setPhotos((current) => current.filter((_, j) => j !== i));
    },
  };
  return (
    <View className="flex-1 bg-pine">
      {focused && <StatusBar style="light" />}
      {library ? (
        <LibraryScanner
          {...controls}
          denied={isDevice && denied}
          hint={hints[photos.length]}
          close={closeScanner}
        />
      ) : (
        <>
          <View className="flex-1 overflow-hidden">
            {permission?.granted && focused ? (
              <CameraView
                ref={camera}
                style={StyleSheet.absoluteFill}
                facing="back"
                flash={flash ? 'on' : 'off'}
                onCameraReady={() => setReady(true)}
                onMountError={() => setUnavailable(true)}
              />
            ) : (
              <ActivityIndicator style={StyleSheet.absoluteFill} color={colors.cream} />
            )}
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#04160D24' }]} />
            <View className="flex-row justify-between items-center px-5" style={{ paddingTop: top + 8 }}>
              <CircleButton icon="close" label="Close scanner" tone="dark" onPress={closeScanner} />
              <View className="rounded-full px-4 py-[9px] bg-black/40 shrink mx-2">
                <Text
                  maxFontSizeMultiplier={1.4}
                  className="text-paper text-[15px] text-center font-strong"
                >
                  Plant scanner
                </Text>
              </View>
              <CircleButton
                icon={flash ? 'flash' : 'noFlash'}
                label={flash ? 'Turn flash off' : 'Turn flash on'}
                tone="dark"
                onPress={() => setFlash(!flash)}
              />
            </View>
            <Viewfinder />
            <View className="mx-6 mb-7 px-4 py-3 rounded-[26px] self-center flex-row items-center gap-2 bg-black/55">
              <Icon name="leaf" color={colors.paper} size={19} />
              <Text
                maxFontSizeMultiplier={1.45}
                className="shrink text-center font-strong text-[16px] text-paper"
                accessibilityLiveRegion="polite"
              >
                {hints[photos.length]}
              </Text>
            </View>
          </View>
          <CameraDock {...controls} ready={ready} capture={capture} />
        </>
      )}
      {(comparing || failure) && (
        <Modal transparent statusBarTranslucent onRequestClose={cancel}>
          <View className="flex-1 bg-pine/95 justify-center px-7 gap-5">
            {comparing && <ActivityIndicator color={colors.paper} size="large" />}
            <Text
              maxFontSizeMultiplier={1.6}
              className="text-paper text-center font-display text-[23px]"
              accessibilityLiveRegion="polite"
            >
              {failure ? errors[failure] : 'Comparing your photos…'}
            </Text>
            {failure && ['offline', 'busy', 'service_unavailable'].includes(failure) && (
              <Button label="Try again" icon="retry" onPress={identify} light />
            )}
            <Tap
              accessibilityLabel={failure ? 'Back to photos' : 'Cancel'}
              onPress={cancel}
              contentStyle={{ padding: 16 }}
            >
              <Text maxFontSizeMultiplier={1.75} className="text-paper text-center font-bold text-[17px]">
                {failure ? 'Back to photos' : 'Cancel'}
              </Text>
            </Tap>
          </View>
        </Modal>
      )}
    </View>
  );
}
